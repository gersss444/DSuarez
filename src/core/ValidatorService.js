/**
 * ValidatorService Robusto para Dentis Suarez
 * Sistema de validación centralizado y extensible
 */

class ValidatorService {
    constructor() {
        this.schemas = new Map();
        this.customValidators = new Map();
        this.init();
    }

    init() {
        // Registrar esquemas por defecto
        this.registerDefaultSchemas();
        
        // Registrar validadores personalizados
        this.registerCustomValidators();
        
        console.log('✅ ValidatorService inicializado');
    }

    /**
     * Registrar esquemas por defecto
     */
    registerDefaultSchemas() {
        // Esquema para pacientes
        this.registerSchema('patient', {
            name: {
                required: true,
                type: 'string',
                minLength: 2,
                maxLength: 100,
                pattern: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
                message: 'El nombre debe contener solo letras y espacios'
            },
            email: {
                required: false,
                type: 'string',
                pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'El email debe tener un formato válido'
            },
            phone: {
                required: true,
                type: 'string',
                pattern: /^[\+]?[1-9][\d]{0,15}$/,
                message: 'El teléfono debe tener un formato válido'
            },
            birthDate: {
                required: true,
                type: 'date',
                maxDate: new Date(),
                minDate: new Date(1900, 0, 1),
                message: 'La fecha de nacimiento debe ser válida'
            },
            address: {
                required: false,
                type: 'string',
                maxLength: 200,
                message: 'La dirección no puede exceder 200 caracteres'
            },
            notes: {
                required: false,
                type: 'string',
                maxLength: 500,
                message: 'Las notas no pueden exceder 500 caracteres'
            }
        });

        // Esquema para citas
        this.registerSchema('appointment', {
            patientId: {
                required: true,
                type: 'string',
                minLength: 1,
                message: 'Debe seleccionar un paciente'
            },
            date: {
                required: true,
                type: 'date',
                minDate: new Date(),
                message: 'La fecha debe ser futura'
            },
            time: {
                required: true,
                type: 'string',
                pattern: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
                message: 'La hora debe tener formato HH:MM'
            },
            duration: {
                required: true,
                type: 'number',
                min: 15,
                max: 480,
                message: 'La duración debe estar entre 15 y 480 minutos'
            },
            type: {
                required: true,
                type: 'string',
                enum: ['consulta', 'limpieza', 'extraccion', 'ortodoncia', 'cirugia', 'otro'],
                message: 'Debe seleccionar un tipo de cita válido'
            },
            notes: {
                required: false,
                type: 'string',
                maxLength: 300,
                message: 'Las notas no pueden exceder 300 caracteres'
            }
        });

        // Esquema para inventario
        this.registerSchema('inventory', {
            name: {
                required: true,
                type: 'string',
                minLength: 2,
                maxLength: 100,
                message: 'El nombre del producto debe tener entre 2 y 100 caracteres'
            },
            category: {
                required: true,
                type: 'string',
                enum: ['medicamento', 'instrumento', 'material', 'equipo', 'otro'],
                message: 'Debe seleccionar una categoría válida'
            },
            quantity: {
                required: true,
                type: 'number',
                min: 0,
                message: 'La cantidad debe ser mayor o igual a 0'
            },
            unitPrice: {
                required: true,
                type: 'number',
                min: 0,
                message: 'El precio unitario debe ser mayor o igual a 0'
            },
            supplier: {
                required: false,
                type: 'string',
                maxLength: 100,
                message: 'El proveedor no puede exceder 100 caracteres'
            },
            expiryDate: {
                required: false,
                type: 'date',
                minDate: new Date(),
                message: 'La fecha de vencimiento debe ser futura'
            }
        });

        // Esquema para pagos
        this.registerSchema('payment', {
            patientId: {
                required: true,
                type: 'string',
                minLength: 1,
                message: 'Debe seleccionar un paciente'
            },
            amount: {
                required: true,
                type: 'number',
                min: 0.01,
                message: 'El monto debe ser mayor a 0'
            },
            method: {
                required: true,
                type: 'string',
                enum: ['efectivo', 'tarjeta', 'transferencia', 'cheque'],
                message: 'Debe seleccionar un método de pago válido'
            },
            date: {
                required: true,
                type: 'date',
                maxDate: new Date(),
                message: 'La fecha no puede ser futura'
            },
            description: {
                required: false,
                type: 'string',
                maxLength: 200,
                message: 'La descripción no puede exceder 200 caracteres'
            }
        });

        // Esquema para usuarios
        this.registerSchema('user', {
            username: {
                required: true,
                type: 'string',
                minLength: 3,
                maxLength: 20,
                pattern: /^[a-zA-Z0-9_]+$/,
                message: 'El usuario debe contener solo letras, números y guiones bajos'
            },
            password: {
                required: true,
                type: 'string',
                minLength: 6,
                maxLength: 50,
                message: 'La contraseña debe tener entre 6 y 50 caracteres'
            },
            role: {
                required: true,
                type: 'string',
                enum: ['admin', 'doctor', 'secretary'],
                message: 'Debe seleccionar un rol válido'
            },
            name: {
                required: true,
                type: 'string',
                minLength: 2,
                maxLength: 100,
                message: 'El nombre debe tener entre 2 y 100 caracteres'
            }
        });
    }

    /**
     * Registrar validadores personalizados
     */
    registerCustomValidators() {
        // Validador para edad mínima
        this.registerCustomValidator('minAge', (value, minAge) => {
            const birthDate = new Date(value);
            const today = new Date();
            const age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                return age - 1 >= minAge;
            }
            return age >= minAge;
        });

        // Validador para horario de trabajo
        this.registerCustomValidator('businessHours', (value) => {
            const time = new Date(`2000-01-01T${value}`);
            const hours = time.getHours();
            const minutes = time.getMinutes();
            const totalMinutes = hours * 60 + minutes;
            
            // Horario de 8:00 AM a 6:00 PM
            return totalMinutes >= 480 && totalMinutes <= 1080;
        });

        // Validador para fechas de cita disponibles
        this.registerCustomValidator('availableDate', async (value) => {
            // Simular verificación de disponibilidad
            const date = new Date(value);
            const dayOfWeek = date.getDay();
            
            // No permitir fines de semana
            if (dayOfWeek === 0 || dayOfWeek === 6) {
                return false;
            }
            
            // Verificar que no sea feriado (simplificado)
            const month = date.getMonth();
            const day = date.getDate();
            const holidays = [
                { month: 0, day: 1 },   // Año Nuevo
                { month: 4, day: 1 },   // Día del Trabajo
                { month: 8, day: 16 },  // Independencia
                { month: 10, day: 20 }  // Revolución
            ];
            
            return !holidays.some(holiday => holiday.month === month && holiday.day === day);
        });
    }

    /**
     * Registrar un esquema de validación
     * @param {string} name - Nombre del esquema
     * @param {Object} schema - Definición del esquema
     */
    registerSchema(name, schema) {
        this.schemas.set(name, schema);
        console.log(`📋 Esquema registrado: ${name}`);
    }

    /**
     * Registrar un validador personalizado
     * @param {string} name - Nombre del validador
     * @param {Function} validator - Función validadora
     */
    registerCustomValidator(name, validator) {
        this.customValidators.set(name, validator);
        console.log(`🔧 Validador personalizado registrado: ${name}`);
    }

    /**
     * Validar datos según un esquema
     * @param {string} schemaName - Nombre del esquema
     * @param {Object} data - Datos a validar
     * @returns {Object} - Resultado de la validación
     */
    validate(schemaName, data) {
        const schema = this.schemas.get(schemaName);
        if (!schema) {
            throw new Error(`Esquema no encontrado: ${schemaName}`);
        }

        const result = {
            isValid: true,
            errors: [],
            warnings: [],
            data: { ...data }
        };

        // Validar cada campo del esquema
        for (const [fieldName, rules] of Object.entries(schema)) {
            const fieldValue = data[fieldName];
            const fieldResult = this.validateField(fieldName, fieldValue, rules, data);
            
            if (!fieldResult.isValid) {
                result.isValid = false;
                result.errors.push(...fieldResult.errors);
            }
            
            if (fieldResult.warnings.length > 0) {
                result.warnings.push(...fieldResult.warnings);
            }
        }

        // Validaciones adicionales del esquema
        const additionalValidation = this.validateSchemaLevel(schemaName, data);
        if (!additionalValidation.isValid) {
            result.isValid = false;
            result.errors.push(...additionalValidation.errors);
        }

        return result;
    }

    /**
     * Validar un campo específico
     * @param {string} fieldName - Nombre del campo
     * @param {any} value - Valor del campo
     * @param {Object} rules - Reglas de validación
     * @param {Object} allData - Todos los datos (para validaciones dependientes)
     * @returns {Object} - Resultado de la validación del campo
     */
    validateField(fieldName, value, rules, allData = {}) {
        const result = {
            isValid: true,
            errors: [],
            warnings: []
        };

        // Validar campo requerido
        if (rules.required && (value === null || value === undefined || value === '')) {
            result.isValid = false;
            result.errors.push({
                field: fieldName,
                message: rules.message || `${fieldName} es requerido`,
                code: 'REQUIRED'
            });
            return result;
        }

        // Si el campo no es requerido y está vacío, no validar más
        if (!rules.required && (value === null || value === undefined || value === '')) {
            return result;
        }

        // Validar tipo
        if (rules.type && !this.validateType(value, rules.type)) {
            result.isValid = false;
            result.errors.push({
                field: fieldName,
                message: `El campo ${fieldName} debe ser de tipo ${rules.type}`,
                code: 'INVALID_TYPE'
            });
        }

        // Validar longitud mínima
        if (rules.minLength && typeof value === 'string' && value.length < rules.minLength) {
            result.isValid = false;
            result.errors.push({
                field: fieldName,
                message: rules.message || `${fieldName} debe tener al menos ${rules.minLength} caracteres`,
                code: 'MIN_LENGTH'
            });
        }

        // Validar longitud máxima
        if (rules.maxLength && typeof value === 'string' && value.length > rules.maxLength) {
            result.isValid = false;
            result.errors.push({
                field: fieldName,
                message: rules.message || `${fieldName} no puede exceder ${rules.maxLength} caracteres`,
                code: 'MAX_LENGTH'
            });
        }

        // Validar valor mínimo
        if (rules.min !== undefined && typeof value === 'number' && value < rules.min) {
            result.isValid = false;
            result.errors.push({
                field: fieldName,
                message: rules.message || `${fieldName} debe ser mayor o igual a ${rules.min}`,
                code: 'MIN_VALUE'
            });
        }

        // Validar valor máximo
        if (rules.max !== undefined && typeof value === 'number' && value > rules.max) {
            result.isValid = false;
            result.errors.push({
                field: fieldName,
                message: rules.message || `${fieldName} debe ser menor o igual a ${rules.max}`,
                code: 'MAX_VALUE'
            });
        }

        // Validar patrón
        if (rules.pattern && typeof value === 'string' && !rules.pattern.test(value)) {
            result.isValid = false;
            result.errors.push({
                field: fieldName,
                message: rules.message || `${fieldName} no tiene el formato correcto`,
                code: 'INVALID_PATTERN'
            });
        }

        // Validar valores permitidos
        if (rules.enum && !rules.enum.includes(value)) {
            result.isValid = false;
            result.errors.push({
                field: fieldName,
                message: rules.message || `${fieldName} debe ser uno de: ${rules.enum.join(', ')}`,
                code: 'INVALID_ENUM'
            });
        }

        // Validar fecha mínima
        if (rules.minDate && value instanceof Date && value < rules.minDate) {
            result.isValid = false;
            result.errors.push({
                field: fieldName,
                message: rules.message || `${fieldName} no puede ser anterior a ${rules.minDate.toLocaleDateString()}`,
                code: 'MIN_DATE'
            });
        }

        // Validar fecha máxima
        if (rules.maxDate && value instanceof Date && value > rules.maxDate) {
            result.isValid = false;
            result.errors.push({
                field: fieldName,
                message: rules.message || `${fieldName} no puede ser posterior a ${rules.maxDate.toLocaleDateString()}`,
                code: 'MAX_DATE'
            });
        }

        // Validadores personalizados
        if (rules.custom) {
            for (const [validatorName, validatorValue] of Object.entries(rules.custom)) {
                const validator = this.customValidators.get(validatorName);
                if (validator) {
                    try {
                        const isValid = validator(value, validatorValue, allData);
                        if (!isValid) {
                            result.isValid = false;
                            result.errors.push({
                                field: fieldName,
                                message: rules.message || `Validación personalizada falló para ${fieldName}`,
                                code: 'CUSTOM_VALIDATION'
                            });
                        }
                    } catch (error) {
                        result.warnings.push({
                            field: fieldName,
                            message: `Error en validador personalizado: ${error.message}`,
                            code: 'VALIDATOR_ERROR'
                        });
                    }
                }
            }
        }

        return result;
    }

    /**
     * Validar tipo de dato
     * @param {any} value - Valor a validar
     * @param {string} type - Tipo esperado
     * @returns {boolean} - True si el tipo es correcto
     */
    validateType(value, type) {
        switch (type) {
            case 'string':
                return typeof value === 'string';
            case 'number':
                return typeof value === 'number' && !isNaN(value);
            case 'boolean':
                return typeof value === 'boolean';
            case 'date':
                return value instanceof Date && !isNaN(value.getTime());
            case 'array':
                return Array.isArray(value);
            case 'object':
                return typeof value === 'object' && value !== null && !Array.isArray(value);
            default:
                return true;
        }
    }

    /**
     * Validaciones a nivel de esquema
     * @param {string} schemaName - Nombre del esquema
     * @param {Object} data - Datos a validar
     * @returns {Object} - Resultado de la validación
     */
    validateSchemaLevel(schemaName, data) {
        const result = {
            isValid: true,
            errors: []
        };

        switch (schemaName) {
            case 'appointment':
                // Validar que la fecha y hora no sean pasadas
                if (data.date && data.time) {
                    const appointmentDateTime = new Date(`${data.date}T${data.time}`);
                    if (appointmentDateTime < new Date()) {
                        result.isValid = false;
                        result.errors.push({
                            field: 'date',
                            message: 'La fecha y hora de la cita no pueden ser pasadas',
                            code: 'PAST_DATETIME'
                        });
                    }
                }
                break;

            case 'patient':
                // Validar que el email sea único (simulado)
                if (data.email) {
                    // En una implementación real, verificaría en la base de datos
                    const existingEmails = ['test@example.com', 'admin@test.com'];
                    if (existingEmails.includes(data.email)) {
                        result.isValid = false;
                        result.errors.push({
                            field: 'email',
                            message: 'Este email ya está registrado',
                            code: 'DUPLICATE_EMAIL'
                        });
                    }
                }
                break;

            case 'inventory':
                // Validar que la cantidad no sea negativa
                if (data.quantity < 0) {
                    result.isValid = false;
                    result.errors.push({
                        field: 'quantity',
                        message: 'La cantidad no puede ser negativa',
                        code: 'NEGATIVE_QUANTITY'
                    });
                }
                break;
        }

        return result;
    }

    /**
     * Validar formulario completo
     * @param {string} schemaName - Nombre del esquema
     * @param {Object} formData - Datos del formulario
     * @returns {Promise<Object>} - Resultado de la validación
     */
    async validateForm(schemaName, formData) {
        const result = this.validate(schemaName, formData);
        
        // Si hay errores, mostrar notificaciones
        if (!result.isValid) {
            if (window.modalManager) {
                const errorMessages = result.errors.map(error => error.message).join('\n');
                window.modalManager.error('Errores de Validación', errorMessages);
            }
        }

        return result;
    }

    /**
     * Validar campo en tiempo real
     * @param {string} schemaName - Nombre del esquema
     * @param {string} fieldName - Nombre del campo
     * @param {any} value - Valor del campo
     * @returns {Object} - Resultado de la validación
     */
    validateFieldRealTime(schemaName, fieldName, value) {
        const schema = this.schemas.get(schemaName);
        if (!schema || !schema[fieldName]) {
            return { isValid: true, errors: [] };
        }

        const rules = schema[fieldName];
        return this.validateField(fieldName, value, rules);
    }

    /**
     * Obtener mensaje de error para un campo
     * @param {string} schemaName - Nombre del esquema
     * @param {string} fieldName - Nombre del campo
     * @param {string} errorCode - Código del error
     * @returns {string} - Mensaje de error
     */
    getErrorMessage(schemaName, fieldName, errorCode) {
        const schema = this.schemas.get(schemaName);
        if (!schema || !schema[fieldName]) {
            return 'Error de validación';
        }

        const rules = schema[fieldName];
        return rules.message || `${fieldName} tiene un error de validación`;
    }

    /**
     * Obtener lista de esquemas registrados
     * @returns {Array} - Lista de nombres de esquemas
     */
    getRegisteredSchemas() {
        return Array.from(this.schemas.keys());
    }

    /**
     * Obtener esquema específico
     * @param {string} schemaName - Nombre del esquema
     * @returns {Object} - Esquema solicitado
     */
    getSchema(schemaName) {
        return this.schemas.get(schemaName);
    }

    /**
     * Limpiar datos según el esquema
     * @param {string} schemaName - Nombre del esquema
     * @param {Object} data - Datos a limpiar
     * @returns {Object} - Datos limpiados
     */
    sanitizeData(schemaName, data) {
        const schema = this.schemas.get(schemaName);
        if (!schema) return data;

        const cleanedData = {};

        for (const [fieldName, rules] of Object.entries(schema)) {
            const value = data[fieldName];

            if (value === null || value === undefined) {
                if (rules.required) {
                    cleanedData[fieldName] = '';
                }
                continue;
            }

            // Limpiar según el tipo
            switch (rules.type) {
                case 'string':
                    cleanedData[fieldName] = String(value).trim();
                    break;
                case 'number':
                    cleanedData[fieldName] = parseFloat(value) || 0;
                    break;
                case 'boolean':
                    cleanedData[fieldName] = Boolean(value);
                    break;
                case 'date':
                    cleanedData[fieldName] = new Date(value);
                    break;
                default:
                    cleanedData[fieldName] = value;
            }
        }

        return cleanedData;
    }
}

// Crear instancia global
window.validatorService = new ValidatorService();

// Exportar para uso global
window.ValidatorService = ValidatorService;

console.log('✅ ValidatorService cargado y listo');
