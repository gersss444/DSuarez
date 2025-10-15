/**
 * Sistema de Manejo de Errores Unificado para Dentis Suarez
 * Centraliza el manejo de errores y logging
 */

class ErrorManager {
    constructor() {
        this.errors = [];
        this.maxErrors = 100;
        this.logLevel = 'info'; // debug, info, warn, error
        this.init();
    }

    init() {
        // Capturar errores globales
        window.addEventListener('error', (event) => {
            this.handleError({
                type: 'javascript',
                message: event.message,
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                stack: event.error?.stack,
                timestamp: new Date()
            });
        });

        // Capturar promesas rechazadas
        window.addEventListener('unhandledrejection', (event) => {
            this.handleError({
                type: 'promise',
                message: event.reason?.message || 'Promise rejected',
                stack: event.reason?.stack,
                timestamp: new Date()
            });
        });
    }

    /**
     * Manejar error
     * @param {Object} error - Objeto de error
     */
    handleError(error) {
        const errorData = {
            id: this.generateErrorId(),
            type: error.type || 'unknown',
            message: error.message || 'Error desconocido',
            stack: error.stack,
            filename: error.filename,
            lineno: error.lineno,
            colno: error.colno,
            timestamp: error.timestamp || new Date(),
            userAgent: navigator.userAgent,
            url: window.location.href,
            userId: this.getCurrentUserId()
        };

        // Agregar a la lista de errores
        this.errors.unshift(errorData);
        if (this.errors.length > this.maxErrors) {
            this.errors = this.errors.slice(0, this.maxErrors);
        }

        // Log en consola según el nivel
        this.logError(errorData);

        // Mostrar notificación al usuario si es crítico
        if (this.isCriticalError(errorData)) {
            this.showUserNotification(errorData);
        }

        // Guardar en localStorage para debugging
        this.saveErrorToStorage(errorData);
    }

    /**
     * Generar ID único para error
     * @returns {string} - ID único
     */
    generateErrorId() {
        return `err_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    }

    /**
     * Obtener ID del usuario actual
     * @returns {string|null} - ID del usuario
     */
    getCurrentUserId() {
        try {
            const user = localStorage.getItem('currentUser');
            return user ? JSON.parse(user).id : null;
        } catch {
            return null;
        }
    }

    /**
     * Log error en consola
     * @param {Object} errorData - Datos del error
     */
    logError(errorData) {
        const logMessage = `[${errorData.type.toUpperCase()}] ${errorData.message}`;
        
        switch (errorData.type) {
            case 'javascript':
            case 'promise':
                console.error(logMessage, errorData);
                break;
            case 'network':
                console.warn(logMessage, errorData);
                break;
            case 'validation':
                console.info(logMessage, errorData);
                break;
            default:
                console.log(logMessage, errorData);
        }
    }

    /**
     * Verificar si es un error crítico
     * @param {Object} errorData - Datos del error
     * @returns {boolean} - True si es crítico
     */
    isCriticalError(errorData) {
        const criticalPatterns = [
            /network error/i,
            /connection failed/i,
            /unauthorized/i,
            /forbidden/i,
            /server error/i,
            /database error/i
        ];

        return criticalPatterns.some(pattern => 
            pattern.test(errorData.message)
        );
    }

    /**
     * Mostrar notificación al usuario
     * @param {Object} errorData - Datos del error
     */
    showUserNotification(errorData) {
        if (window.modalManager) {
            window.modalManager.error(
                'Error del Sistema',
                this.getUserFriendlyMessage(errorData.message)
            );
        } else {
            alert(`Error: ${this.getUserFriendlyMessage(errorData.message)}`);
        }
    }

    /**
     * Obtener mensaje amigable para el usuario
     * @param {string} message - Mensaje técnico
     * @returns {string} - Mensaje amigable
     */
    getUserFriendlyMessage(message) {
        const friendlyMessages = {
            'network error': 'Problema de conexión. Verifica tu internet.',
            'connection failed': 'No se pudo conectar al servidor.',
            'unauthorized': 'Sesión expirada. Por favor, inicia sesión nuevamente.',
            'forbidden': 'No tienes permisos para realizar esta acción.',
            'server error': 'Error del servidor. Inténtalo más tarde.',
            'database error': 'Error de base de datos. Contacta al administrador.'
        };

        const lowerMessage = message.toLowerCase();
        for (const [key, friendly] of Object.entries(friendlyMessages)) {
            if (lowerMessage.includes(key)) {
                return friendly;
            }
        }

        return 'Ha ocurrido un error inesperado. Inténtalo más tarde.';
    }

    /**
     * Guardar error en localStorage
     * @param {Object} errorData - Datos del error
     */
    saveErrorToStorage(errorData) {
        try {
            const storedErrors = JSON.parse(localStorage.getItem('app_errors') || '[]');
            storedErrors.unshift(errorData);
            
            // Mantener solo los últimos 50 errores
            if (storedErrors.length > 50) {
                storedErrors.splice(50);
            }
            
            localStorage.setItem('app_errors', JSON.stringify(storedErrors));
        } catch (error) {
            console.error('Error al guardar error en localStorage:', error);
        }
    }

    /**
     * Obtener errores almacenados
     * @returns {Array} - Lista de errores
     */
    getStoredErrors() {
        try {
            return JSON.parse(localStorage.getItem('app_errors') || '[]');
        } catch {
            return [];
        }
    }

    /**
     * Limpiar errores almacenados
     */
    clearStoredErrors() {
        localStorage.removeItem('app_errors');
        this.errors = [];
    }

    /**
     * Obtener estadísticas de errores
     * @returns {Object} - Estadísticas
     */
    getErrorStats() {
        const allErrors = [...this.errors, ...this.getStoredErrors()];
        
        const stats = {
            total: allErrors.length,
            byType: {},
            byDay: {},
            critical: 0,
            last24Hours: 0
        };

        const now = new Date();
        const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

        allErrors.forEach(error => {
            // Por tipo
            stats.byType[error.type] = (stats.byType[error.type] || 0) + 1;
            
            // Críticos
            if (this.isCriticalError(error)) {
                stats.critical++;
            }
            
            // Últimas 24 horas
            if (new Date(error.timestamp) > yesterday) {
                stats.last24Hours++;
            }
            
            // Por día
            const day = new Date(error.timestamp).toDateString();
            stats.byDay[day] = (stats.byDay[day] || 0) + 1;
        });

        return stats;
    }

    /**
     * Crear error personalizado
     * @param {string} message - Mensaje del error
     * @param {string} type - Tipo del error
     * @param {Object} context - Contexto adicional
     */
    createError(message, type = 'custom', context = {}) {
        const error = new Error(message);
        error.type = type;
        error.context = context;
        
        this.handleError({
            type,
            message,
            stack: error.stack,
            timestamp: new Date(),
            ...context
        });
        
        return error;
    }

    /**
     * Manejar error de validación
     * @param {string} field - Campo validado
     * @param {string} message - Mensaje de error
     */
    handleValidationError(field, message) {
        this.handleError({
            type: 'validation',
            message: `Validation error in ${field}: ${message}`,
            field,
            timestamp: new Date()
        });
    }

    /**
     * Manejar error de red
     * @param {string} url - URL que falló
     * @param {string} method - Método HTTP
     * @param {number} status - Código de estado
     * @param {string} message - Mensaje de error
     */
    handleNetworkError(url, method, status, message) {
        this.handleError({
            type: 'network',
            message: `Network error: ${method} ${url} - ${status} ${message}`,
            url,
            method,
            status,
            timestamp: new Date()
        });
    }

    /**
     * Manejar error de base de datos
     * @param {string} operation - Operación que falló
     * @param {string} table - Tabla afectada
     * @param {string} message - Mensaje de error
     */
    handleDatabaseError(operation, table, message) {
        this.handleError({
            type: 'database',
            message: `Database error: ${operation} on ${table} - ${message}`,
            operation,
            table,
            timestamp: new Date()
        });
    }

    /**
     * Exportar errores para debugging
     * @returns {string} - JSON de errores
     */
    exportErrors() {
        const allErrors = [...this.errors, ...this.getStoredErrors()];
        return JSON.stringify(allErrors, null, 2);
    }

    /**
     * Configurar nivel de log
     * @param {string} level - Nivel de log
     */
    setLogLevel(level) {
        this.logLevel = level;
    }

    /**
     * Verificar si debe loggear según el nivel
     * @param {string} level - Nivel a verificar
     * @returns {boolean} - True si debe loggear
     */
    shouldLog(level) {
        const levels = ['debug', 'info', 'warn', 'error'];
        const currentLevelIndex = levels.indexOf(this.logLevel);
        const checkLevelIndex = levels.indexOf(level);
        
        return checkLevelIndex >= currentLevelIndex;
    }

    /**
     * Log personalizado
     * @param {string} level - Nivel de log
     * @param {string} message - Mensaje
     * @param {any} data - Datos adicionales
     */
    log(level, message, data = null) {
        if (!this.shouldLog(level)) return;

        const logData = {
            level,
            message,
            data,
            timestamp: new Date(),
            url: window.location.href,
            userId: this.getCurrentUserId()
        };

        switch (level) {
            case 'debug':
                console.debug(`[DEBUG] ${message}`, data);
                break;
            case 'info':
                console.info(`[INFO] ${message}`, data);
                break;
            case 'warn':
                console.warn(`[WARN] ${message}`, data);
                break;
            case 'error':
                console.error(`[ERROR] ${message}`, data);
                break;
        }

        // Guardar logs importantes
        if (['warn', 'error'].includes(level)) {
            this.saveErrorToStorage(logData);
        }
    }
}

// Crear instancia global
window.errorManager = new ErrorManager();

// Exportar para uso global
window.ErrorManager = ErrorManager;

// Función helper para manejo rápido de errores
window.handleError = (error, context = {}) => {
    window.errorManager.handleError({
        message: error.message || error,
        stack: error.stack,
        type: 'custom',
        timestamp: new Date(),
        ...context
    });
};
