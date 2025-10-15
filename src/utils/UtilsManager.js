/**
 * Sistema de Utilidades Unificado para Dentis Suarez
 * Consolida todas las funciones de utilidad para eliminar duplicaciones
 */

class UtilsManager {
    constructor() {
        this.locale = 'es-ES';
        this.currency = 'USD';
        this.dateFormat = 'DD/MM/YYYY';
        this.timeFormat = 'HH:mm';
    }

    // ========================================
    // FORMATO DE FECHAS Y TIEMPO
    // ========================================

    /**
     * Formatear fecha con múltiples formatos
     * @param {Date|string} date - Fecha a formatear
     * @param {string} format - Formato deseado
     * @returns {string} - Fecha formateada
     */
    formatDate(date, format = this.dateFormat) {
        if (!date) return '';
        
        const d = new Date(date);
        if (isNaN(d.getTime())) return '';

        const day = d.getDate().toString().padStart(2, '0');
        const month = (d.getMonth() + 1).toString().padStart(2, '0');
        const year = d.getFullYear();
        const hours = d.getHours().toString().padStart(2, '0');
        const minutes = d.getMinutes().toString().padStart(2, '0');
        const seconds = d.getSeconds().toString().padStart(2, '0');
        
        switch (format) {
            case 'DD/MM/YYYY':
                return `${day}/${month}/${year}`;
            case 'YYYY-MM-DD':
                return `${year}-${month}-${day}`;
            case 'MM/DD/YYYY':
                return `${month}/${day}/${year}`;
            case 'DD/MM/YYYY HH:mm':
                return `${day}/${month}/${year} ${hours}:${minutes}`;
            case 'YYYY-MM-DD HH:mm:ss':
                return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
            case 'DD MMM YYYY':
                const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
                return `${day} ${months[d.getMonth()]} ${year}`;
            case 'relative':
                return this.getRelativeDate(d);
            default:
                return `${day}/${month}/${year}`;
        }
    }

    /**
     * Formatear hora con múltiples formatos
     * @param {string|Date} time - Hora a formatear
     * @param {string} format - Formato deseado
     * @returns {string} - Hora formateada
     */
    formatTime(time, format = this.timeFormat) {
        if (!time) return '';
        
        let hours, minutes;
        
        if (time instanceof Date) {
            hours = time.getHours();
            minutes = time.getMinutes();
        } else {
            const timeParts = time.toString().split(':');
            hours = parseInt(timeParts[0]);
            minutes = parseInt(timeParts[1] || 0);
        }
        
        switch (format) {
            case 'HH:mm':
                return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
            case 'h:mm A':
                const period = hours >= 12 ? 'PM' : 'AM';
                const displayHour = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
                return `${displayHour}:${minutes.toString().padStart(2, '0')} ${period}`;
            case 'HH:mm:ss':
                const seconds = time instanceof Date ? time.getSeconds() : parseInt(timeParts[2] || 0);
                return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
            default:
                return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        }
    }

    /**
     * Obtener fecha relativa (hace X días, etc.)
     * @param {Date} date - Fecha a comparar
     * @returns {string} - Fecha relativa
     */
    getRelativeDate(date) {
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Hoy';
        if (diffDays === 1) return 'Ayer';
        if (diffDays < 7) return `Hace ${diffDays} días`;
        if (diffDays < 30) return `Hace ${Math.floor(diffDays / 7)} semanas`;
        if (diffDays < 365) return `Hace ${Math.floor(diffDays / 30)} meses`;
        return `Hace ${Math.floor(diffDays / 365)} años`;
    }

    // ========================================
    // FORMATO DE MONEDA Y NÚMEROS
    // ========================================

    /**
     * Formatear moneda
     * @param {number} amount - Cantidad a formatear
     * @param {string} currency - Moneda
     * @param {string} locale - Locale
     * @returns {string} - Moneda formateada
     */
    formatCurrency(amount, currency = this.currency, locale = this.locale) {
        if (amount === null || amount === undefined || isNaN(amount)) return '$0.00';
        
        const currencyMap = {
            'USD': 'USD',
            'EUR': 'EUR',
            'MXN': 'MXN',
            'PESO': 'MXN'
        };
        
        const mappedCurrency = currencyMap[currency] || 'USD';
        
        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: mappedCurrency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount);
    }

    /**
     * Formatear número con separadores
     * @param {number} number - Número a formatear
     * @param {number} decimals - Decimales
     * @returns {string} - Número formateado
     */
    formatNumber(number, decimals = 0) {
        if (number === null || number === undefined || isNaN(number)) return '0';
        
        return new Intl.NumberFormat(this.locale, {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(number);
    }

    /**
     * Formatear porcentaje
     * @param {number} value - Valor a formatear
     * @param {number} decimals - Decimales
     * @returns {string} - Porcentaje formateado
     */
    formatPercentage(value, decimals = 1) {
        if (value === null || value === undefined || isNaN(value)) return '0%';
        
        return new Intl.NumberFormat(this.locale, {
            style: 'percent',
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        }).format(value / 100);
    }

    // ========================================
    // FORMATO DE NOMBRES Y TEXTO
    // ========================================

    /**
     * Formatear nombre completo
     * @param {string} firstName - Nombre
     * @param {string} lastName - Apellido
     * @param {string} middleName - Segundo nombre (opcional)
     * @returns {string} - Nombre completo formateado
     */
    formatFullName(firstName, lastName, middleName = '') {
        const parts = [firstName, middleName, lastName].filter(part => part && part.trim());
        return parts.join(' ').trim();
    }

    /**
     * Capitalizar texto
     * @param {string} text - Texto a capitalizar
     * @returns {string} - Texto capitalizado
     */
    capitalize(text) {
        if (!text) return '';
        return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    }

    /**
     * Capitalizar cada palabra
     * @param {string} text - Texto a capitalizar
     * @returns {string} - Texto con cada palabra capitalizada
     */
    capitalizeWords(text) {
        if (!text) return '';
        return text.split(' ').map(word => this.capitalize(word)).join(' ');
    }

    /**
     * Truncar texto
     * @param {string} text - Texto a truncar
     * @param {number} maxLength - Longitud máxima
     * @param {string} suffix - Sufijo (opcional)
     * @returns {string} - Texto truncado
     */
    truncateText(text, maxLength = 50, suffix = '...') {
        if (!text || text.length <= maxLength) return text;
        return text.substring(0, maxLength - suffix.length) + suffix;
    }

    // ========================================
    // VALIDACIONES
    // ========================================

    /**
     * Validar email
     * @param {string} email - Email a validar
     * @returns {boolean} - True si es válido
     */
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Validar teléfono
     * @param {string} phone - Teléfono a validar
     * @returns {boolean} - True si es válido
     */
    isValidPhone(phone) {
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
    }

    /**
     * Validar fecha
     * @param {string|Date} date - Fecha a validar
     * @returns {boolean} - True si es válida
     */
    isValidDate(date) {
        if (!date) return false;
        const d = new Date(date);
        return !isNaN(d.getTime());
    }

    /**
     * Validar número
     * @param {any} value - Valor a validar
     * @returns {boolean} - True si es un número válido
     */
    isValidNumber(value) {
        return !isNaN(value) && isFinite(value);
    }

    // ========================================
    // MANIPULACIÓN DE DATOS
    // ========================================

    /**
     * Generar ID único
     * @param {string} prefix - Prefijo opcional
     * @returns {string} - ID único
     */
    generateId(prefix = '') {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        return prefix ? `${prefix}_${timestamp}_${random}` : `${timestamp}_${random}`;
    }

    /**
     * Clonar objeto profundamente
     * @param {any} obj - Objeto a clonar
     * @returns {any} - Objeto clonado
     */
    deepClone(obj) {
        if (obj === null || typeof obj !== 'object') return obj;
        if (obj instanceof Date) return new Date(obj.getTime());
        if (obj instanceof Array) return obj.map(item => this.deepClone(item));
        if (typeof obj === 'object') {
            const cloned = {};
            Object.keys(obj).forEach(key => {
                cloned[key] = this.deepClone(obj[key]);
            });
            return cloned;
        }
        return obj;
    }

    /**
     * Filtrar objeto por propiedades
     * @param {Object} obj - Objeto a filtrar
     * @param {Array} keys - Claves a mantener
     * @returns {Object} - Objeto filtrado
     */
    filterObject(obj, keys) {
        return keys.reduce((result, key) => {
            if (obj.hasOwnProperty(key)) {
                result[key] = obj[key];
            }
            return result;
        }, {});
    }

    /**
     * Agrupar array por propiedad
     * @param {Array} array - Array a agrupar
     * @param {string} key - Clave para agrupar
     * @returns {Object} - Objeto agrupado
     */
    groupBy(array, key) {
        return array.reduce((groups, item) => {
            const group = item[key];
            groups[group] = groups[group] || [];
            groups[group].push(item);
            return groups;
        }, {});
    }

    /**
     * Ordenar array por propiedad
     * @param {Array} array - Array a ordenar
     * @param {string} key - Clave para ordenar
     * @param {string} direction - Dirección (asc/desc)
     * @returns {Array} - Array ordenado
     */
    sortBy(array, key, direction = 'asc') {
        return array.sort((a, b) => {
            const aVal = a[key];
            const bVal = b[key];
            
            if (aVal < bVal) return direction === 'asc' ? -1 : 1;
            if (aVal > bVal) return direction === 'asc' ? 1 : -1;
            return 0;
        });
    }

    // ========================================
    // MANIPULACIÓN DE ARCHIVOS
    // ========================================

    /**
     * Descargar archivo
     * @param {string} content - Contenido del archivo
     * @param {string} filename - Nombre del archivo
     * @param {string} mimeType - Tipo MIME
     */
    downloadFile(content, filename, mimeType = 'text/plain') {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
    }

    /**
     * Exportar a CSV
     * @param {Array} data - Datos a exportar
     * @param {string} filename - Nombre del archivo
     */
    exportToCSV(data, filename) {
        if (!data || data.length === 0) return;
        
        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => 
                headers.map(header => {
                    const value = row[header];
                    return typeof value === 'string' && value.includes(',') 
                        ? `"${value}"` 
                        : value;
                }).join(',')
            )
        ].join('\n');
        
        this.downloadFile(csvContent, filename, 'text/csv');
    }

    /**
     * Exportar a JSON
     * @param {any} data - Datos a exportar
     * @param {string} filename - Nombre del archivo
     */
    exportToJSON(data, filename) {
        const jsonContent = JSON.stringify(data, null, 2);
        this.downloadFile(jsonContent, filename, 'application/json');
    }

    // ========================================
    // MANIPULACIÓN DEL DOM
    // ========================================

    /**
     * Crear elemento HTML
     * @param {string} tag - Tag HTML
     * @param {Object} attributes - Atributos
     * @param {string} content - Contenido
     * @returns {HTMLElement} - Elemento creado
     */
    createElement(tag, attributes = {}, content = '') {
        const element = document.createElement(tag);
        
        Object.keys(attributes).forEach(key => {
            if (key === 'className') {
                element.className = attributes[key];
            } else if (key === 'innerHTML') {
                element.innerHTML = attributes[key];
            } else {
                element.setAttribute(key, attributes[key]);
            }
        });
        
        if (content) {
            element.textContent = content;
        }
        
        return element;
    }

    /**
     * Buscar elemento por selector
     * @param {string} selector - Selector CSS
     * @param {HTMLElement} parent - Elemento padre (opcional)
     * @returns {HTMLElement|null} - Elemento encontrado
     */
    $(selector, parent = document) {
        return parent.querySelector(selector);
    }

    /**
     * Buscar múltiples elementos por selector
     * @param {string} selector - Selector CSS
     * @param {HTMLElement} parent - Elemento padre (opcional)
     * @returns {NodeList} - Elementos encontrados
     */
    $$(selector, parent = document) {
        return parent.querySelectorAll(selector);
    }

    /**
     * Agregar clase CSS
     * @param {HTMLElement} element - Elemento
     * @param {string} className - Clase a agregar
     */
    addClass(element, className) {
        if (element) element.classList.add(className);
    }

    /**
     * Remover clase CSS
     * @param {HTMLElement} element - Elemento
     * @param {string} className - Clase a remover
     */
    removeClass(element, className) {
        if (element) element.classList.remove(className);
    }

    /**
     * Toggle clase CSS
     * @param {HTMLElement} element - Elemento
     * @param {string} className - Clase a toggle
     */
    toggleClass(element, className) {
        if (element) element.classList.toggle(className);
    }

    // ========================================
    // UTILIDADES DE ALMACENAMIENTO
    // ========================================

    /**
     * Guardar en localStorage
     * @param {string} key - Clave
     * @param {any} value - Valor
     * @returns {boolean} - True si se guardó correctamente
     */
    saveToStorage(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Error al guardar en localStorage:', error);
            return false;
        }
    }

    /**
     * Obtener de localStorage
     * @param {string} key - Clave
     * @param {any} defaultValue - Valor por defecto
     * @returns {any} - Valor obtenido
     */
    getFromStorage(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Error al obtener de localStorage:', error);
            return defaultValue;
        }
    }

    /**
     * Remover de localStorage
     * @param {string} key - Clave
     * @returns {boolean} - True si se removió correctamente
     */
    removeFromStorage(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error al remover de localStorage:', error);
            return false;
        }
    }

    // ========================================
    // UTILIDADES DE NOTIFICACIÓN
    // ========================================

    /**
     * Mostrar notificación
     * @param {string} message - Mensaje
     * @param {string} type - Tipo (success, error, warning, info)
     * @param {number} duration - Duración en ms
     */
    showNotification(message, type = 'info', duration = 5000) {
        if (window.modalManager) {
            switch (type) {
                case 'success':
                    window.modalManager.success('Éxito', message);
                    break;
                case 'error':
                    window.modalManager.error('Error', message);
                    break;
                case 'warning':
                    window.modalManager.confirm('Advertencia', message, null, null, { type: 'warning' });
                    break;
                default:
                    window.modalManager.info('Información', message);
            }
        } else {
            // Fallback a alert si no hay modalManager
            alert(`${type.toUpperCase()}: ${message}`);
        }
    }

    // ========================================
    // UTILIDADES DE RENDIMIENTO
    // ========================================

    /**
     * Debounce function
     * @param {Function} func - Función a debounce
     * @param {number} wait - Tiempo de espera
     * @returns {Function} - Función con debounce
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Throttle function
     * @param {Function} func - Función a throttle
     * @param {number} limit - Límite de tiempo
     * @returns {Function} - Función con throttle
     */
    throttle(func, limit) {
        let inThrottle;
        return function executedFunction(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    // ========================================
    // UTILIDADES DE CONFIGURACIÓN
    // ========================================

    /**
     * Configurar locale
     * @param {string} locale - Locale
     */
    setLocale(locale) {
        this.locale = locale;
    }

    /**
     * Configurar moneda
     * @param {string} currency - Moneda
     */
    setCurrency(currency) {
        this.currency = currency;
    }

    /**
     * Configurar formato de fecha
     * @param {string} format - Formato de fecha
     */
    setDateFormat(format) {
        this.dateFormat = format;
    }

    /**
     * Configurar formato de hora
     * @param {string} format - Formato de hora
     */
    setTimeFormat(format) {
        this.timeFormat = format;
    }
}

// Crear instancia global
window.utils = new UtilsManager();

// Exportar para uso global
window.UtilsManager = UtilsManager;

// Mantener compatibilidad con el sistema anterior
window.Utils = window.utils;
