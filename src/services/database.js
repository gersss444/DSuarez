// Base de datos con fallback a localStorage
let supabase;
let useLocalStorage = false;

// Inicializar Supabase
function initSupabase() {
    try {
        // Verificar si Supabase está disponible
        if (typeof window.supabase === 'undefined') {
            console.warn('Supabase no está disponible, usando localStorage como fallback');
            useLocalStorage = true;
            return true;
        }
        
        supabase = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
        console.log('Supabase inicializado correctamente');
        return true;
    } catch (error) {
        console.warn('Error al inicializar Supabase, usando localStorage como fallback:', error);
        useLocalStorage = true;
        return true; // Cambiamos a true para que la app funcione con localStorage
    }
}

// Funciones de localStorage como fallback
const LocalStorageDB = {
    // Obtener datos del localStorage
    getData(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : [];
        } catch (error) {
            console.error('Error al obtener datos del localStorage:', error);
            return [];
        }
    },

    // Guardar datos en localStorage
    saveData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error al guardar datos en localStorage:', error);
            return false;
        }
    },

    // Generar ID único
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
};

// Funciones de base de datos para pacientes
const PatientDB = {
    // Obtener todos los pacientes
    async getAll() {
        if (useLocalStorage) {
            return LocalStorageDB.getData('patients');
        }
        
        try {
            const { data, error } = await supabase
                .from('patients')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error al obtener pacientes:', error);
            return [];
        }
    },

    // Obtener paciente por ID
    async getById(id) {
        if (useLocalStorage) {
            const patients = LocalStorageDB.getData('patients');
            return patients.find(p => p.id === id) || null;
        }

        try {
            const { data, error } = await supabase
                .from('patients')
                .select('*')
                .eq('id', id)
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error al obtener paciente:', error);
            return null;
        }
    },

    // Crear nuevo paciente
    async create(patientData) {
        if (useLocalStorage) {
            const patients = LocalStorageDB.getData('patients');
            const newPatient = {
                id: LocalStorageDB.generateId(),
                ...patientData,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };
            patients.push(newPatient);
            LocalStorageDB.saveData('patients', patients);
            return newPatient;
        }

        try {
            const { data, error } = await supabase
                .from('patients')
                .insert([patientData])
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error al crear paciente:', error);
            throw error;
        }
    },

    // Actualizar paciente
    async update(id, patientData) {
        if (useLocalStorage) {
            const patients = LocalStorageDB.getData('patients');
            const index = patients.findIndex(p => p.id === id);
            if (index !== -1) {
                patients[index] = {
                    ...patients[index],
                    ...patientData,
                    updated_at: new Date().toISOString()
                };
                LocalStorageDB.saveData('patients', patients);
                return patients[index];
            }
            return null;
        }

        try {
            const { data, error } = await supabase
                .from('patients')
                .update(patientData)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error al actualizar paciente:', error);
            throw error;
        }
    },

    // Eliminar paciente
    async delete(id) {
        if (useLocalStorage) {
            const patients = LocalStorageDB.getData('patients');
            const filteredPatients = patients.filter(p => p.id !== id);
            LocalStorageDB.saveData('patients', filteredPatients);
            return true;
        }

        try {
            const { error } = await supabase
                .from('patients')
                .delete()
                .eq('id', id);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error al eliminar paciente:', error);
            throw error;
        }
    },

    // Buscar pacientes
    async search(query) {
        if (useLocalStorage) {
            const patients = LocalStorageDB.getData('patients');
            const searchTerm = query.toLowerCase();
            return patients.filter(p => 
                (p.first_name && p.first_name.toLowerCase().includes(searchTerm)) ||
                (p.last_name && p.last_name.toLowerCase().includes(searchTerm)) ||
                (p.email && p.email.toLowerCase().includes(searchTerm)) ||
                (p.phone && p.phone.includes(query))
            );
        }

        try {
            const { data, error } = await supabase
                .from('patients')
                .select('*')
                .or(`first_name.ilike.%${query}%,last_name.ilike.%${query}%,phone.ilike.%${query}%,email.ilike.%${query}%`)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error al buscar pacientes:', error);
            return [];
        }
    }
};

// Funciones de base de datos para citas
const AppointmentDB = {
    // Obtener todas las citas
    async getAll() {
        if (useLocalStorage) {
            return LocalStorageDB.getData('appointments');
        }

        try {
            const { data, error } = await supabase
                .from('appointments')
                .select('*')
                .order('appointment_date', { ascending: true });

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error al obtener citas:', error);
            return [];
        }
    },

    // Crear nueva cita
    async create(appointmentData) {
        if (useLocalStorage) {
            const appointments = LocalStorageDB.getData('appointments');
            const newAppointment = {
                id: LocalStorageDB.generateId(),
                ...appointmentData,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };
            appointments.push(newAppointment);
            LocalStorageDB.saveData('appointments', appointments);
            return newAppointment;
        }

        try {
            const { data, error } = await supabase
                .from('appointments')
                .insert([appointmentData])
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error al crear cita:', error);
            throw error;
        }
    },

    // Actualizar cita
    async update(id, appointmentData) {
        if (useLocalStorage) {
            const appointments = LocalStorageDB.getData('appointments');
            const index = appointments.findIndex(a => a.id === id);
            if (index !== -1) {
                appointments[index] = {
                    ...appointments[index],
                    ...appointmentData,
                    updated_at: new Date().toISOString()
                };
                LocalStorageDB.saveData('appointments', appointments);
                return appointments[index];
            }
            return null;
        }

        try {
            const { data, error } = await supabase
                .from('appointments')
                .update(appointmentData)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error al actualizar cita:', error);
            throw error;
        }
    },

    // Eliminar cita
    async delete(id) {
        if (useLocalStorage) {
            const appointments = LocalStorageDB.getData('appointments');
            const filteredAppointments = appointments.filter(a => a.id !== id);
            LocalStorageDB.saveData('appointments', filteredAppointments);
            return true;
        }

        try {
            const { error } = await supabase
                .from('appointments')
                .delete()
                .eq('id', id);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error al eliminar cita:', error);
            throw error;
        }
    },

    // Obtener citas de hoy
    async getToday() {
        const today = new Date().toISOString().split('T')[0];
        
        if (useLocalStorage) {
            const appointments = LocalStorageDB.getData('appointments');
            return appointments.filter(apt => apt.appointment_date === today);
        }

        try {
            const { data, error } = await supabase
                .from('appointments')
                .select('*')
                .eq('appointment_date', today)
                .order('appointment_time', { ascending: true });

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error al obtener citas de hoy:', error);
            return [];
        }
    }
};

// Funciones de base de datos para inventario
const InventoryDB = {
    // Obtener todos los items
    async getAll() {
        if (useLocalStorage) {
            return LocalStorageDB.getData('inventory');
        }

        try {
            const { data, error } = await supabase
                .from('inventory')
                .select('*')
                .order('name', { ascending: true });

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error al obtener inventario:', error);
            return [];
        }
    },

    // Crear nuevo item
    async create(itemData) {
        if (useLocalStorage) {
            const items = LocalStorageDB.getData('inventory');
            const newItem = {
                id: LocalStorageDB.generateId(),
                ...itemData,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };
            items.push(newItem);
            LocalStorageDB.saveData('inventory', items);
            return newItem;
        }

        try {
            const { data, error } = await supabase
                .from('inventory')
                .insert([itemData])
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error al crear item:', error);
            throw error;
        }
    },

    // Actualizar item
    async update(id, itemData) {
        if (useLocalStorage) {
            const items = LocalStorageDB.getData('inventory');
            const index = items.findIndex(i => i.id === id);
            if (index !== -1) {
                items[index] = {
                    ...items[index],
                    ...itemData,
                    updated_at: new Date().toISOString()
                };
                LocalStorageDB.saveData('inventory', items);
                return items[index];
            }
            return null;
        }

        try {
            const { data, error } = await supabase
                .from('inventory')
                .update(itemData)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error al actualizar item:', error);
            throw error;
        }
    },

    // Eliminar item
    async delete(id) {
        if (useLocalStorage) {
            const items = LocalStorageDB.getData('inventory');
            const filteredItems = items.filter(i => i.id !== id);
            LocalStorageDB.saveData('inventory', filteredItems);
            return true;
        }

        try {
            const { error } = await supabase
                .from('inventory')
                .delete()
                .eq('id', id);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error al eliminar item:', error);
            throw error;
        }
    },

    // Obtener items con stock bajo
    async getLowStock() {
        if (useLocalStorage) {
            const items = LocalStorageDB.getData('inventory');
            return items.filter(item => item.quantity <= item.min_stock && item.quantity > 0);
        }

        try {
            const { data, error } = await supabase
                .from('inventory')
                .select('*')
                .lte('quantity', 'min_stock')
                .gt('quantity', 0);

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error al obtener stock bajo:', error);
            return [];
        }
    }
};

// Funciones de base de datos para pagos
const PaymentDB = {
    // Obtener todos los pagos
    async getAll() {
        if (useLocalStorage) {
            return LocalStorageDB.getData('payments');
        }

        try {
            const { data, error } = await supabase
                .from('payments')
                .select('*')
                .order('payment_date', { ascending: false });

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error al obtener pagos:', error);
            return [];
        }
    },

    // Crear nuevo pago
    async create(paymentData) {
        if (useLocalStorage) {
            const payments = LocalStorageDB.getData('payments');
            const newPayment = {
                id: LocalStorageDB.generateId(),
                ...paymentData,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };
            payments.push(newPayment);
            LocalStorageDB.saveData('payments', payments);
            return newPayment;
        }

        try {
            const { data, error } = await supabase
                .from('payments')
                .insert([paymentData])
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error al crear pago:', error);
            throw error;
        }
    },

    // Actualizar pago
    async update(id, paymentData) {
        if (useLocalStorage) {
            const payments = LocalStorageDB.getData('payments');
            const index = payments.findIndex(p => p.id === id);
            if (index !== -1) {
                payments[index] = {
                    ...payments[index],
                    ...paymentData,
                    updated_at: new Date().toISOString()
                };
                LocalStorageDB.saveData('payments', payments);
                return payments[index];
            }
            return null;
        }

        try {
            const { data, error } = await supabase
                .from('payments')
                .update(paymentData)
                .eq('id', id)
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error al actualizar pago:', error);
            throw error;
        }
    },

    // Eliminar pago
    async delete(id) {
        if (useLocalStorage) {
            const payments = LocalStorageDB.getData('payments');
            const filteredPayments = payments.filter(p => p.id !== id);
            LocalStorageDB.saveData('payments', filteredPayments);
            return true;
        }

        try {
            const { error } = await supabase
                .from('payments')
                .delete()
                .eq('id', id);

            if (error) throw error;
            return true;
        } catch (error) {
            console.error('Error al eliminar pago:', error);
            throw error;
        }
    },

    // Obtener pagos por mes
    async getByMonth(year, month) {
        const startDate = `${year}-${month.toString().padStart(2, '0')}-01`;
        const endDate = new Date(year, month, 0).toISOString().split('T')[0];
        
        if (useLocalStorage) {
            const payments = LocalStorageDB.getData('payments');
            return payments.filter(payment => {
                const paymentDate = new Date(payment.payment_date);
                return paymentDate >= new Date(startDate) && paymentDate <= new Date(endDate);
            });
        }

        try {
            const { data, error } = await supabase
                .from('payments')
                .select('*')
                .gte('payment_date', startDate)
                .lte('payment_date', endDate)
                .order('payment_date', { ascending: false });

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error al obtener pagos por mes:', error);
            return [];
        }
    }
};

// Datos de ejemplo para localStorage
const initializeSampleData = () => {
    if (useLocalStorage) {
        // Verificar si ya hay datos
        if (LocalStorageDB.getData('patients').length === 0) {
            // Datos de ejemplo para pacientes
            const samplePatients = [
                {
                    id: '1',
                    first_name: 'Juan',
                    last_name: 'Pérez',
                    email: 'juan.perez@email.com',
                    phone: '555-0123',
                    birth_date: '1985-03-15',
                    gender: 'M',
                    address: 'Calle Principal 123',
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
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }
            ];
            LocalStorageDB.saveData('patients', samplePatients);
        }

        if (LocalStorageDB.getData('appointments').length === 0) {
            // Datos de ejemplo para citas
            const today = new Date().toISOString().split('T')[0];
            const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0];
            
            const sampleAppointments = [
                {
                    id: '1',
                    patient_id: '1',
                    appointment_date: today,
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
                    appointment_date: today,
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
                    patient_id: '1',
                    appointment_date: tomorrow,
                    appointment_time: '14:00',
                    appointment_type: 'Endodoncia',
                    treatment: 'Endodoncia',
                    patient_name: 'Juan Pérez',
                    status: 'scheduled',
                    notes: 'Tratamiento de conducto',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }
            ];
            LocalStorageDB.saveData('appointments', sampleAppointments);
        }

        if (LocalStorageDB.getData('inventory').length === 0) {
            // Datos de ejemplo para inventario
            const sampleInventory = [
                {
                    id: '1',
                    name: 'Anestesia Local',
                    category: 'Medicamentos',
                    quantity: 50,
                    min_stock: 10,
                    min_quantity: 10,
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
                    min_quantity: 20,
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
                    min_quantity: 50,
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
                    min_quantity: 100,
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
                    min_quantity: 15,
                    unit_price: 45.00,
                    supplier: 'Ortodoncia Pro',
                    status: 'low',
                    notes: 'Retenedores removibles',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }
            ];
            LocalStorageDB.saveData('inventory', sampleInventory);
        }

        if (LocalStorageDB.getData('payments').length === 0) {
            // Datos de ejemplo para pagos
            const today = new Date().toISOString();
            const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
            
            const samplePayments = [
                {
                    id: '1',
                    patient_id: '1',
                    amount: 150.00,
                    payment_method: 'Efectivo',
                    payment_date: today,
                    description: 'Consulta general',
                    status: 'completed',
                    receipt_number: 'RCP-001',
                    created_at: today,
                    updated_at: today
                },
                {
                    id: '2',
                    patient_id: '2',
                    amount: 200.00,
                    payment_method: 'Tarjeta',
                    payment_date: yesterday,
                    description: 'Limpieza dental',
                    status: 'completed',
                    receipt_number: 'RCP-002',
                    created_at: yesterday,
                    updated_at: yesterday
                },
                {
                    id: '3',
                    patient_id: '1',
                    amount: 300.00,
                    payment_method: 'Transferencia',
                    payment_date: today,
                    description: 'Endodoncia',
                    status: 'pending',
                    receipt_number: 'RCP-003',
                    created_at: today,
                    updated_at: today
                }
            ];
            LocalStorageDB.saveData('payments', samplePayments);
        }
    }
};

// Inicializar datos de ejemplo
if (useLocalStorage) {
    initializeSampleData();
}

// Exportar funciones
window.PatientDB = PatientDB;
window.AppointmentDB = AppointmentDB;
window.InventoryDB = InventoryDB;
window.PaymentDB = PaymentDB;
window.initSupabase = initSupabase;
