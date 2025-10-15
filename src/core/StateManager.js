/**
 * StateManager Centralizado para Dentis Suarez
 * Maneja todo el estado de la aplicación de forma centralizada y reactiva
 */

class StateManager {
    constructor() {
        this.state = {
            // Estado de autenticación
            auth: {
                isAuthenticated: false,
                user: null,
                sessionTimeout: null,
                loginAttempts: 0,
                lastLogin: null
            },
            
            // Estado de datos
            data: {
                patients: [],
                appointments: [],
                inventory: [],
                payments: [],
                reports: [],
                lastSync: null
            },
            
            // Estado de UI
            ui: {
                currentSection: 'dashboard',
                sidebarOpen: false,
                theme: 'light',
                language: 'es',
                loading: false,
                notifications: [],
                modals: {
                    active: null,
                    stack: []
                }
            },
            
            // Estado de configuración
            config: {
                app: {
                    name: 'Dentis Suarez',
                    version: '2.0.0',
                    environment: 'development'
                },
                database: {
                    useLocalStorage: true,
                    syncEnabled: false
                },
                features: {
                    notifications: true,
                    analytics: true,
                    backup: true
                }
            },
            
            // Estado de rendimiento
            performance: {
                metrics: {
                    pageLoadTime: 0,
                    apiResponseTime: 0,
                    memoryUsage: 0,
                    errorCount: 0
                },
                cache: {
                    hits: 0,
                    misses: 0,
                    size: 0
                }
            }
        };
        
        this.subscribers = new Map();
        this.history = [];
        this.maxHistorySize = 50;
        this.init();
    }

    init() {
        // Cargar estado desde localStorage
        this.loadFromStorage();
        
        // Configurar persistencia automática
        this.setupAutoSave();
        
        // Configurar métricas de rendimiento
        this.setupPerformanceTracking();
        
        console.log('📊 StateManager inicializado');
    }

    /**
     * Obtener estado completo o una parte específica
     * @param {string} path - Ruta del estado (ej: 'auth.user')
     * @returns {any} - Estado solicitado
     */
    getState(path = null) {
        if (!path) return this.state;
        
        return this.getNestedValue(this.state, path);
    }

    /**
     * Establecer estado
     * @param {string} path - Ruta del estado
     * @param {any} value - Nuevo valor
     * @param {boolean} silent - Si debe notificar a los suscriptores
     */
    setState(path, value, silent = false) {
        const oldValue = this.getNestedValue(this.state, path);
        
        // Guardar en historial para undo/redo
        this.saveToHistory(path, oldValue, value);
        
        // Actualizar estado
        this.setNestedValue(this.state, path, value);
        
        // Notificar suscriptores
        if (!silent) {
            this.notifySubscribers(path, value, oldValue);
        }
        
        // Persistir cambios críticos
        this.persistCriticalChanges(path, value);
        
        console.log(`📊 Estado actualizado: ${path}`, { oldValue, newValue: value });
    }

    /**
     * Suscribirse a cambios de estado
     * @param {string} path - Ruta a observar
     * @param {Function} callback - Función a ejecutar
     * @param {Object} options - Opciones adicionales
     * @returns {Function} - Función para desuscribirse
     */
    subscribe(path, callback, options = {}) {
        if (!this.subscribers.has(path)) {
            this.subscribers.set(path, new Set());
        }
        
        const subscription = {
            callback,
            options,
            id: this.generateSubscriptionId()
        };
        
        this.subscribers.get(path).add(subscription);
        
        // Ejecutar callback inmediatamente si se solicita
        if (options.immediate) {
            callback(this.getState(path), null);
        }
        
        // Retornar función de desuscripción
        return () => {
            const subscribers = this.subscribers.get(path);
            if (subscribers) {
                subscribers.delete(subscription);
                if (subscribers.size === 0) {
                    this.subscribers.delete(path);
                }
            }
        };
    }

    /**
     * Obtener valor anidado usando notación de puntos
     * @param {Object} obj - Objeto base
     * @param {string} path - Ruta con puntos
     * @returns {any} - Valor encontrado
     */
    getNestedValue(obj, path) {
        return path.split('.').reduce((current, key) => {
            return current && current[key] !== undefined ? current[key] : undefined;
        }, obj);
    }

    /**
     * Establecer valor anidado usando notación de puntos
     * @param {Object} obj - Objeto base
     * @param {string} path - Ruta con puntos
     * @param {any} value - Valor a establecer
     */
    setNestedValue(obj, path, value) {
        const keys = path.split('.');
        const lastKey = keys.pop();
        const target = keys.reduce((current, key) => {
            if (!current[key] || typeof current[key] !== 'object') {
                current[key] = {};
            }
            return current[key];
        }, obj);
        
        target[lastKey] = value;
    }

    /**
     * Notificar a los suscriptores
     * @param {string} path - Ruta que cambió
     * @param {any} newValue - Nuevo valor
     * @param {any} oldValue - Valor anterior
     */
    notifySubscribers(path, newValue, oldValue) {
        // Notificar suscriptores exactos
        const exactSubscribers = this.subscribers.get(path);
        if (exactSubscribers) {
            exactSubscribers.forEach(subscription => {
                try {
                    subscription.callback(newValue, oldValue, path);
                } catch (error) {
                    console.error('Error en suscriptor:', error);
                }
            });
        }
        
        // Notificar suscriptores de rutas padre
        const pathParts = path.split('.');
        for (let i = pathParts.length - 1; i > 0; i--) {
            const parentPath = pathParts.slice(0, i).join('.');
            const parentSubscribers = this.subscribers.get(parentPath);
            if (parentSubscribers) {
                parentSubscribers.forEach(subscription => {
                    if (subscription.options.deep) {
                        try {
                            subscription.callback(this.getState(parentPath), null, parentPath);
                        } catch (error) {
                            console.error('Error en suscriptor padre:', error);
                        }
                    }
                });
            }
        }
    }

    /**
     * Guardar en historial para undo/redo
     * @param {string} path - Ruta modificada
     * @param {any} oldValue - Valor anterior
     * @param {any} newValue - Nuevo valor
     */
    saveToHistory(path, oldValue, newValue) {
        const historyEntry = {
            path,
            oldValue,
            newValue,
            timestamp: Date.now(),
            id: this.generateId()
        };
        
        this.history.push(historyEntry);
        
        // Mantener tamaño del historial
        if (this.history.length > this.maxHistorySize) {
            this.history.shift();
        }
    }

    /**
     * Deshacer último cambio
     * @returns {boolean} - True si se pudo deshacer
     */
    undo() {
        if (this.history.length === 0) return false;
        
        const lastChange = this.history.pop();
        this.setState(lastChange.path, lastChange.oldValue, true);
        
        console.log('↩️ Cambio deshecho:', lastChange.path);
        return true;
    }

    /**
     * Rehacer último cambio deshecho
     * @returns {boolean} - True si se pudo rehacer
     */
    redo() {
        // Implementar lógica de redo si es necesario
        return false;
    }

    /**
     * Obtener historial de cambios
     * @param {number} limit - Límite de entradas
     * @returns {Array} - Historial de cambios
     */
    getHistory(limit = 10) {
        return this.history.slice(-limit);
    }

    /**
     * Limpiar historial
     */
    clearHistory() {
        this.history = [];
    }

    /**
     * Configurar persistencia automática
     */
    setupAutoSave() {
        // Guardar estado crítico cada 30 segundos
        setInterval(() => {
            this.saveToStorage();
        }, 30000);
        
        // Guardar antes de cerrar la ventana
        window.addEventListener('beforeunload', () => {
            this.saveToStorage();
        });
    }

    /**
     * Persistir cambios críticos inmediatamente
     * @param {string} path - Ruta modificada
     * @param {any} value - Nuevo valor
     */
    persistCriticalChanges(path, value) {
        const criticalPaths = [
            'auth.user',
            'auth.isAuthenticated',
            'config.app',
            'ui.theme',
            'ui.language'
        ];
        
        if (criticalPaths.some(criticalPath => path.startsWith(criticalPath))) {
            this.saveToStorage();
        }
    }

    /**
     * Guardar estado en localStorage
     */
    saveToStorage() {
        try {
            const stateToSave = {
                auth: this.state.auth,
                config: this.state.config,
                ui: {
                    theme: this.state.ui.theme,
                    language: this.state.ui.language,
                    sidebarOpen: this.state.ui.sidebarOpen
                },
                data: {
                    lastSync: this.state.data.lastSync
                }
            };
            
            localStorage.setItem('app_state', JSON.stringify(stateToSave));
            console.log('💾 Estado guardado en localStorage');
        } catch (error) {
            console.error('Error al guardar estado:', error);
        }
    }

    /**
     * Cargar estado desde localStorage
     */
    loadFromStorage() {
        try {
            const savedState = localStorage.getItem('app_state');
            if (savedState) {
                const parsedState = JSON.parse(savedState);
                
                // Fusionar estado guardado con estado por defecto
                this.state = this.mergeDeep(this.state, parsedState);
                console.log('📂 Estado cargado desde localStorage');
            }
        } catch (error) {
            console.error('Error al cargar estado:', error);
        }
    }

    /**
     * Fusionar objetos profundamente
     * @param {Object} target - Objeto objetivo
     * @param {Object} source - Objeto fuente
     * @returns {Object} - Objeto fusionado
     */
    mergeDeep(target, source) {
        const result = { ...target };
        
        for (const key in source) {
            if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                result[key] = this.mergeDeep(target[key] || {}, source[key]);
            } else {
                result[key] = source[key];
            }
        }
        
        return result;
    }

    /**
     * Configurar seguimiento de rendimiento
     */
    setupPerformanceTracking() {
        // Medir tiempo de carga de página
        window.addEventListener('load', () => {
            this.setState('performance.metrics.pageLoadTime', performance.now());
        });
        
        // Medir uso de memoria periódicamente
        setInterval(() => {
            if (performance.memory) {
                this.setState('performance.metrics.memoryUsage', performance.memory.usedJSHeapSize);
            }
        }, 30000);
    }

    /**
     * Obtener métricas de rendimiento
     * @returns {Object} - Métricas actuales
     */
    getPerformanceMetrics() {
        return {
            ...this.state.performance.metrics,
            cache: this.state.performance.cache,
            subscribers: this.subscribers.size,
            historySize: this.history.length
        };
    }

    /**
     * Resetear estado a valores por defecto
     * @param {string} section - Sección a resetear (opcional)
     */
    reset(section = null) {
        if (section) {
            // Resetear sección específica
            const defaultState = new StateManager().getState(section);
            this.setState(section, defaultState);
        } else {
            // Resetear todo el estado
            this.state = new StateManager().state;
            this.history = [];
            this.subscribers.clear();
            localStorage.removeItem('app_state');
        }
        
        console.log('🔄 Estado reseteado');
    }

    /**
     * Exportar estado completo
     * @returns {string} - Estado en formato JSON
     */
    export() {
        return JSON.stringify({
            state: this.state,
            history: this.history,
            metrics: this.getPerformanceMetrics(),
            exportedAt: new Date().toISOString()
        }, null, 2);
    }

    /**
     * Importar estado
     * @param {string} stateJson - Estado en formato JSON
     */
    import(stateJson) {
        try {
            const imported = JSON.parse(stateJson);
            this.state = imported.state;
            this.history = imported.history || [];
            console.log('📥 Estado importado correctamente');
        } catch (error) {
            throw new Error('Estado inválido para importar');
        }
    }

    /**
     * Generar ID único para suscripciones
     * @returns {string} - ID único
     */
    generateSubscriptionId() {
        return `sub_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    }

    /**
     * Generar ID único
     * @returns {string} - ID único
     */
    generateId() {
        return `state_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    }

    /**
     * Obtener estadísticas del StateManager
     * @returns {Object} - Estadísticas
     */
    getStats() {
        return {
            subscribers: this.subscribers.size,
            historySize: this.history.length,
            stateSize: JSON.stringify(this.state).length,
            lastUpdate: this.history.length > 0 ? this.history[this.history.length - 1].timestamp : null
        };
    }
}

// Crear instancia global
window.stateManager = new StateManager();

// Exportar para uso global
window.StateManager = StateManager;

console.log('📊 StateManager cargado y listo');
