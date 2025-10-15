// Sistema de fallback mejorado para la base de datos
// Este archivo maneja casos donde Supabase no está disponible

// Verificar si estamos en modo de desarrollo
const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

// Configuración de fallback
const FALLBACK_CONFIG = {
    enabled: true,
    showNotifications: true,
    autoRetry: true,
    maxRetries: 3,
    retryDelay: 1000
};

// Clase para manejar errores de base de datos
class DatabaseErrorHandler {
    constructor() {
        this.retryCount = 0;
        this.isOnline = navigator.onLine;
        this.setupNetworkListeners();
    }

    // Configurar listeners de red
    setupNetworkListeners() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.showNotification('Conexión restaurada', 'success');
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.showNotification('Sin conexión a internet', 'warning');
        });
    }

    // Manejar errores de base de datos
    async handleError(error, operation, retryCallback = null) {
        console.error(`Error en ${operation}:`, error);

        if (FALLBACK_CONFIG.showNotifications) {
            this.showNotification(`Error en ${operation}: ${error.message}`, 'error');
        }

        // Si hay callback de reintento y estamos online
        if (retryCallback && FALLBACK_CONFIG.autoRetry && this.isOnline) {
            return this.retryOperation(operation, retryCallback);
        }

        throw error;
    }

    // Reintentar operación
    async retryOperation(operation, retryCallback) {
        if (this.retryCount >= FALLBACK_CONFIG.maxRetries) {
            this.retryCount = 0;
            throw new Error(`Máximo de reintentos alcanzado para ${operation}`);
        }

        this.retryCount++;
        
        // Esperar antes del reintento
        await new Promise(resolve => setTimeout(resolve, FALLBACK_CONFIG.retryDelay * this.retryCount));

        try {
            const result = await retryCallback();
            this.retryCount = 0; // Resetear contador en éxito
            return result;
        } catch (error) {
            return this.handleError(error, operation, retryCallback);
        }
    }

    // Mostrar notificación
    showNotification(message, type) {
        if (window.dentalApp && window.dentalApp.showNotification) {
            window.dentalApp.showNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }
}

// Instancia global del manejador de errores
const errorHandler = new DatabaseErrorHandler();

// Funciones de utilidad para el fallback
const FallbackUtils = {
    // Generar datos de ejemplo más realistas
    generateSampleData() {
        return {
            patients: [
                {
                    id: '1',
                    first_name: 'Juan',
                    last_name: 'Pérez',
                    email: 'juan.perez@email.com',
                    phone: '555-0123',
                    birth_date: '1985-03-15',
                    gender: 'M',
                    address: 'Calle Principal 123',
                    emergency_contact: 'María Pérez - 555-0124',
                    allergies: 'Penicilina',
                    insurance: 'Seguro Social',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                },
                {
                    id: '2',
                    first_name: 'María',
                    last_name: 'González',
                    email: 'maria.gonzalez@email.com',
                    phone: '555-0456',
                    birth_date: '1990-07-22',
                    gender: 'F',
                    address: 'Avenida Central 456',
                    emergency_contact: 'Carlos González - 555-0457',
                    allergies: 'Ninguna',
                    insurance: 'Privado',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                },
                {
                    id: '3',
                    first_name: 'Carlos',
                    last_name: 'Rodríguez',
                    email: 'carlos.rodriguez@email.com',
                    phone: '555-0789',
                    birth_date: '1978-11-08',
                    gender: 'M',
                    address: 'Plaza Mayor 789',
                    emergency_contact: 'Ana Rodríguez - 555-0790',
                    allergies: 'Latex',
                    insurance: 'Seguro Social',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }
            ],
            appointments: [
                {
                    id: '1',
                    patient_id: '1',
                    appointment_date: new Date().toISOString().split('T')[0],
                    appointment_time: '10:30',
                    appointment_type: 'Limpieza dental',
                    treatment: 'Limpieza dental',
                    patient_name: 'Juan Pérez',
                    status: 'scheduled',
                    notes: 'Primera consulta',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                },
                {
                    id: '2',
                    patient_id: '2',
                    appointment_date: new Date().toISOString().split('T')[0],
                    appointment_time: '11:15',
                    appointment_type: 'Consulta general',
                    treatment: 'Consulta general',
                    patient_name: 'María González',
                    status: 'scheduled',
                    notes: 'Revisión de rutina',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                },
                {
                    id: '3',
                    patient_id: '3',
                    appointment_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    appointment_time: '14:00',
                    appointment_type: 'Endodoncia',
                    treatment: 'Endodoncia',
                    patient_name: 'Carlos Rodríguez',
                    status: 'scheduled',
                    notes: 'Tratamiento de conducto',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }
            ],
            inventory: [
                {
                    id: '1',
                    name: 'Anestesia Local',
                    category: 'Medicamentos',
                    quantity: 50,
                    min_stock: 10,
                    unit_price: 15.50,
                    supplier: 'Farmacia Central',
                    status: 'available',
                    notes: 'Anestesia para procedimientos dentales',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                },
                {
                    id: '2',
                    name: 'Gasas Estériles',
                    category: 'Materiales',
                    quantity: 5,
                    min_stock: 20,
                    unit_price: 8.75,
                    supplier: 'Suministros Médicos',
                    status: 'low',
                    notes: 'Gasas para limpieza y desinfección',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                },
                {
                    id: '3',
                    name: 'Alambres Rectangulares',
                    category: 'Alambres',
                    quantity: 30,
                    min_stock: 50,
                    unit_price: 25.00,
                    supplier: 'Ortodoncia Pro',
                    status: 'low',
                    notes: 'Alambres para brackets',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                },
                {
                    id: '4',
                    name: 'Brackets Metálicos',
                    category: 'Brackets',
                    quantity: 150,
                    min_stock: 100,
                    unit_price: 12.50,
                    supplier: 'Ortodoncia Pro',
                    status: 'available',
                    notes: 'Brackets metálicos estándar',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                },
                {
                    id: '5',
                    name: 'Retenedores Hawley',
                    category: 'Retenedores',
                    quantity: 5,
                    min_stock: 15,
                    unit_price: 45.00,
                    supplier: 'Ortodoncia Pro',
                    status: 'low',
                    notes: 'Retenedores removibles',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }
            ],
            payments: [
                {
                    id: '1',
                    patient_id: '1',
                    amount: 150.00,
                    payment_method: 'Efectivo',
                    payment_date: new Date().toISOString(),
                    description: 'Consulta general',
                    status: 'completed',
                    receipt_number: 'RCP-001',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                },
                {
                    id: '2',
                    patient_id: '2',
                    amount: 200.00,
                    payment_method: 'Tarjeta',
                    payment_date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
                    description: 'Limpieza dental',
                    status: 'completed',
                    receipt_number: 'RCP-002',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                },
                {
                    id: '3',
                    patient_id: '3',
                    amount: 300.00,
                    payment_method: 'Transferencia',
                    payment_date: new Date().toISOString(),
                    description: 'Endodoncia',
                    status: 'pending',
                    receipt_number: 'RCP-003',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }
            ]
        };
    },

    // Inicializar datos de ejemplo si no existen
    initializeSampleData() {
        const sampleData = this.generateSampleData();
        
        Object.keys(sampleData).forEach(key => {
            const existingData = LocalStorageDB.getData(key);
            if (existingData.length === 0) {
                LocalStorageDB.saveData(key, sampleData[key]);
                console.log(`Datos de ejemplo inicializados para ${key}`);
            }
        });
    },

    // Verificar integridad de datos
    validateData(data, type) {
        if (!Array.isArray(data)) {
            console.warn(`Datos de ${type} no son un array válido`);
            return false;
        }

        // Validaciones específicas por tipo
        switch (type) {
            case 'patients':
                return data.every(patient => 
                    patient.id && patient.first_name && patient.last_name
                );
            case 'appointments':
                return data.every(appointment => 
                    appointment.id && appointment.appointment_date && appointment.appointment_time
                );
            case 'inventory':
                return data.every(item => 
                    item.id && item.name && typeof item.quantity === 'number'
                );
            case 'payments':
                return data.every(payment => 
                    payment.id && typeof payment.amount === 'number'
                );
            default:
                return true;
        }
    },

    // Limpiar datos corruptos
    cleanCorruptedData() {
        const dataTypes = ['patients', 'appointments', 'inventory', 'payments'];
        
        dataTypes.forEach(type => {
            try {
                const data = LocalStorageDB.getData(type);
                if (!this.validateData(data, type)) {
                    console.warn(`Datos corruptos detectados en ${type}, reinicializando...`);
                    const sampleData = this.generateSampleData();
                    LocalStorageDB.saveData(type, sampleData[type]);
                }
            } catch (error) {
                console.error(`Error al validar datos de ${type}:`, error);
                // Reinicializar datos si hay error
                const sampleData = this.generateSampleData();
                LocalStorageDB.saveData(type, sampleData[type]);
            }
        });
    }
};

// Inicializar sistema de fallback
document.addEventListener('DOMContentLoaded', () => {
    if (useLocalStorage) {
        FallbackUtils.cleanCorruptedData();
        FallbackUtils.initializeSampleData();
    }
});

// Exportar utilidades
window.FallbackUtils = FallbackUtils;
window.errorHandler = errorHandler;
window.FALLBACK_CONFIG = FALLBACK_CONFIG;