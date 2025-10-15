/**
 * SanitizerService para Dentis Suarez
 * Sistema de sanitización y seguridad de datos
 */

class SanitizerService {
    constructor() {
        this.config = {
            allowedTags: ['b', 'i', 'em', 'strong', 'p', 'br'],
            allowedAttributes: {
                'a': ['href', 'title'],
                'img': ['src', 'alt', 'title', 'width', 'height']
            },
            maxLength: {
                text: 1000,
                textarea: 5000,
                input: 255
            }
        };
        this.init();
    }

    init() {
        console.log('🛡️ SanitizerService inicializado');
    }

    /**
     * Sanitizar entrada de texto
     * @param {any} input - Entrada a sanitizar
     * @param {Object} options - Opciones de sanitización
     * @returns {any} - Entrada sanitizada
     */
    sanitizeInput(input, options = {}) {
        if (input === null || input === undefined) {
            return input;
        }

        const {
            allowHtml = false,
            maxLength = null,
            trim = true,
            removeSpecialChars = false,
            caseTransform = null
        } = options;

        let sanitized = input;

        // Convertir a string si no lo es
        if (typeof sanitized !== 'string') {
            sanitized = String(sanitized);
        }

        // Trim si está habilitado
        if (trim) {
            sanitized = sanitized.trim();
        }

        // Remover caracteres especiales si está habilitado
        if (removeSpecialChars) {
            sanitized = sanitized.replace(/[<>]/g, '');
        }

        // Sanitizar HTML si no está permitido
        if (!allowHtml) {
            sanitized = this.sanitizeHtml(sanitized);
        }

        // Limitar longitud
        if (maxLength && sanitized.length > maxLength) {
            sanitized = sanitized.substring(0, maxLength);
        }

        // Transformar caso
        if (caseTransform) {
            switch (caseTransform) {
                case 'lower':
                    sanitized = sanitized.toLowerCase();
                    break;
                case 'upper':
                    sanitized = sanitized.toUpperCase();
                    break;
                case 'title':
                    sanitized = this.toTitleCase(sanitized);
                    break;
                case 'camel':
                    sanitized = this.toCamelCase(sanitized);
                    break;
            }
        }

        return sanitized;
    }

    /**
     * Sanitizar objeto completo
     * @param {Object} obj - Objeto a sanitizar
     * @param {Object} schema - Esquema de sanitización
     * @returns {Object} - Objeto sanitizado
     */
    sanitizeObject(obj, schema = {}) {
        if (!obj || typeof obj !== 'object') {
            return obj;
        }

        const sanitized = {};

        for (const [key, value] of Object.entries(obj)) {
            const fieldSchema = schema[key] || {};
            
            if (Array.isArray(value)) {
                sanitized[key] = this.sanitizeArray(value, fieldSchema);
            } else if (value && typeof value === 'object') {
                sanitized[key] = this.sanitizeObject(value, fieldSchema);
            } else {
                sanitized[key] = this.sanitizeInput(value, fieldSchema);
            }
        }

        return sanitized;
    }

    /**
     * Sanitizar array
     * @param {Array} arr - Array a sanitizar
     * @param {Object} schema - Esquema para elementos del array
     * @returns {Array} - Array sanitizado
     */
    sanitizeArray(arr, schema = {}) {
        if (!Array.isArray(arr)) {
            return arr;
        }

        return arr.map(item => {
            if (typeof item === 'object' && item !== null) {
                return this.sanitizeObject(item, schema);
            } else {
                return this.sanitizeInput(item, schema);
            }
        });
    }

    /**
     * Sanitizar HTML
     * @param {string} html - HTML a sanitizar
     * @returns {string} - HTML sanitizado
     */
    sanitizeHtml(html) {
        if (typeof html !== 'string') {
            return html;
        }

        // Remover scripts y eventos
        html = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
        html = html.replace(/on\w+\s*=\s*["'][^"']*["']/gi, '');
        html = html.replace(/javascript:/gi, '');
        html = html.replace(/vbscript:/gi, '');

        // Remover tags no permitidos
        const allowedTags = this.config.allowedTags.join('|');
        const tagRegex = new RegExp(`<(?!\/?(?:${allowedTags})(?:\s|>))[^>]*>`, 'gi');
        html = html.replace(tagRegex, '');

        return html;
    }

    /**
     * Sanitizar URL
     * @param {string} url - URL a sanitizar
     * @returns {string} - URL sanitizada
     */
    sanitizeUrl(url) {
        if (typeof url !== 'string') {
            return '';
        }

        // Remover protocolos peligrosos
        const dangerousProtocols = ['javascript:', 'vbscript:', 'data:', 'file:'];
        const lowerUrl = url.toLowerCase();
        
        for (const protocol of dangerousProtocols) {
            if (lowerUrl.startsWith(protocol)) {
                return '';
            }
        }

        // Validar formato de URL
        try {
            const urlObj = new URL(url);
            return urlObj.toString();
        } catch {
            return '';
        }
    }

    /**
     * Sanitizar email
     * @param {string} email - Email a sanitizar
     * @returns {string} - Email sanitizado
     */
    sanitizeEmail(email) {
        if (typeof email !== 'string') {
            return '';
        }

        const sanitized = email.trim().toLowerCase();
        
        // Validar formato básico
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(sanitized)) {
            return '';
        }

        return sanitized;
    }

    /**
     * Sanitizar teléfono
     * @param {string} phone - Teléfono a sanitizar
     * @returns {string} - Teléfono sanitizado
     */
    sanitizePhone(phone) {
        if (typeof phone !== 'string') {
            return '';
        }

        // Remover caracteres no numéricos excepto + al inicio
        let sanitized = phone.replace(/[^\d+]/g, '');
        
        // Asegurar que + esté solo al inicio
        if (sanitized.includes('+')) {
            sanitized = '+' + sanitized.replace(/\+/g, '');
        }

        return sanitized;
    }

    /**
     * Sanitizar fecha
     * @param {any} date - Fecha a sanitizar
     * @returns {Date|null} - Fecha sanitizada
     */
    sanitizeDate(date) {
        if (!date) {
            return null;
        }

        const dateObj = new Date(date);
        
        if (isNaN(dateObj.getTime())) {
            return null;
        }

        // Verificar que la fecha esté en un rango razonable
        const minDate = new Date(1900, 0, 1);
        const maxDate = new Date(2100, 11, 31);
        
        if (dateObj < minDate || dateObj > maxDate) {
            return null;
        }

        return dateObj;
    }

    /**
     * Sanitizar número
     * @param {any} number - Número a sanitizar
     * @param {Object} options - Opciones de sanitización
     * @returns {number} - Número sanitizado
     */
    sanitizeNumber(number, options = {}) {
        const {
            min = null,
            max = null,
            integer = false,
            decimalPlaces = null
        } = options;

        let sanitized = parseFloat(number);
        
        if (isNaN(sanitized)) {
            return 0;
        }

        // Convertir a entero si se requiere
        if (integer) {
            sanitized = Math.floor(sanitized);
        }

        // Limitar decimales
        if (decimalPlaces !== null) {
            sanitized = parseFloat(sanitized.toFixed(decimalPlaces));
        }

        // Aplicar límites
        if (min !== null && sanitized < min) {
            sanitized = min;
        }
        if (max !== null && sanitized > max) {
            sanitized = max;
        }

        return sanitized;
    }

    /**
     * Sanitizar datos de formulario
     * @param {FormData|Object} formData - Datos del formulario
     * @param {Object} schema - Esquema de sanitización
     * @returns {Object} - Datos sanitizados
     */
    sanitizeFormData(formData, schema = {}) {
        let data = {};

        // Convertir FormData a objeto si es necesario
        if (formData instanceof FormData) {
            for (const [key, value] of formData.entries()) {
                data[key] = value;
            }
        } else {
            data = formData;
        }

        return this.sanitizeObject(data, schema);
    }

    /**
     * Sanitizar datos de paciente
     * @param {Object} patientData - Datos del paciente
     * @returns {Object} - Datos sanitizados
     */
    sanitizePatientData(patientData) {
        const schema = {
            name: { trim: true, maxLength: 100, caseTransform: 'title' },
            email: { trim: true, maxLength: 100 },
            phone: { trim: true, maxLength: 20 },
            address: { trim: true, maxLength: 200 },
            notes: { trim: true, maxLength: 500, allowHtml: false },
            birthDate: {}
        };

        const sanitized = this.sanitizeObject(patientData, schema);
        
        // Sanitizaciones específicas
        if (sanitized.email) {
            sanitized.email = this.sanitizeEmail(sanitized.email);
        }
        if (sanitized.phone) {
            sanitized.phone = this.sanitizePhone(sanitized.phone);
        }
        if (sanitized.birthDate) {
            sanitized.birthDate = this.sanitizeDate(sanitized.birthDate);
        }

        return sanitized;
    }

    /**
     * Sanitizar datos de cita
     * @param {Object} appointmentData - Datos de la cita
     * @returns {Object} - Datos sanitizados
     */
    sanitizeAppointmentData(appointmentData) {
        const schema = {
            patientId: { trim: true, maxLength: 50 },
            date: {},
            time: { trim: true, maxLength: 10 },
            duration: { integer: true, min: 15, max: 480 },
            type: { trim: true, maxLength: 50 },
            notes: { trim: true, maxLength: 300, allowHtml: false }
        };

        const sanitized = this.sanitizeObject(appointmentData, schema);
        
        // Sanitizaciones específicas
        if (sanitized.date) {
            sanitized.date = this.sanitizeDate(sanitized.date);
        }
        if (sanitized.time) {
            sanitized.time = this.sanitizeTime(sanitized.time);
        }

        return sanitized;
    }

    /**
     * Sanitizar datos de inventario
     * @param {Object} inventoryData - Datos del inventario
     * @returns {Object} - Datos sanitizados
     */
    sanitizeInventoryData(inventoryData) {
        const schema = {
            name: { trim: true, maxLength: 100 },
            category: { trim: true, maxLength: 50 },
            quantity: { integer: true, min: 0 },
            unitPrice: { decimalPlaces: 2, min: 0 },
            supplier: { trim: true, maxLength: 100 },
            expiryDate: {},
            notes: { trim: true, maxLength: 200, allowHtml: false }
        };

        const sanitized = this.sanitizeObject(inventoryData, schema);
        
        // Sanitizaciones específicas
        if (sanitized.expiryDate) {
            sanitized.expiryDate = this.sanitizeDate(sanitized.expiryDate);
        }

        return sanitized;
    }

    /**
     * Sanitizar datos de pago
     * @param {Object} paymentData - Datos del pago
     * @returns {Object} - Datos sanitizados
     */
    sanitizePaymentData(paymentData) {
        const schema = {
            patientId: { trim: true, maxLength: 50 },
            amount: { decimalPlaces: 2, min: 0.01 },
            method: { trim: true, maxLength: 20 },
            date: {},
            description: { trim: true, maxLength: 200, allowHtml: false }
        };

        const sanitized = this.sanitizeObject(paymentData, schema);
        
        // Sanitizaciones específicas
        if (sanitized.date) {
            sanitized.date = this.sanitizeDate(sanitized.date);
        }

        return sanitized;
    }

    /**
     * Sanitizar tiempo
     * @param {string} time - Tiempo a sanitizar
     * @returns {string} - Tiempo sanitizado
     */
    sanitizeTime(time) {
        if (typeof time !== 'string') {
            return '';
        }

        // Validar formato HH:MM
        const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
        if (!timeRegex.test(time)) {
            return '';
        }

        return time;
    }

    /**
     * Convertir a título case
     * @param {string} str - String a convertir
     * @returns {string} - String en título case
     */
    toTitleCase(str) {
        return str.replace(/\w\S*/g, (txt) => {
            return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
        });
    }

    /**
     * Convertir a camel case
     * @param {string} str - String a convertir
     * @returns {string} - String en camel case
     */
    toCamelCase(str) {
        return str.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => {
            return index === 0 ? word.toLowerCase() : word.toUpperCase();
        }).replace(/\s+/g, '');
    }

    /**
     * Verificar si una entrada es segura
     * @param {any} input - Entrada a verificar
     * @returns {boolean} - True si es segura
     */
    isSafe(input) {
        if (typeof input !== 'string') {
            return true;
        }

        // Verificar patrones peligrosos
        const dangerousPatterns = [
            /<script/i,
            /javascript:/i,
            /vbscript:/i,
            /on\w+\s*=/i,
            /<iframe/i,
            /<object/i,
            /<embed/i
        ];

        return !dangerousPatterns.some(pattern => pattern.test(input));
    }

    /**
     * Obtener configuración actual
     * @returns {Object} - Configuración
     */
    getConfig() {
        return { ...this.config };
    }

    /**
     * Actualizar configuración
     * @param {Object} newConfig - Nueva configuración
     */
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
    }

    /**
     * Resetear configuración a valores por defecto
     */
    resetConfig() {
        this.config = {
            allowedTags: ['b', 'i', 'em', 'strong', 'p', 'br'],
            allowedAttributes: {
                'a': ['href', 'title'],
                'img': ['src', 'alt', 'title', 'width', 'height']
            },
            maxLength: {
                text: 1000,
                textarea: 5000,
                input: 255
            }
        };
    }
}

// Crear instancia global
window.sanitizerService = new SanitizerService();

// Exportar para uso global
window.SanitizerService = SanitizerService;

console.log('🛡️ SanitizerService cargado y listo');
