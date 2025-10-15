/**
 * Sistema de Configuración Unificado para Dentis Suarez
 * Centraliza todas las configuraciones de la aplicación
 */

class ConfigManager {
    constructor() {
        this.config = {
            // Configuración de la aplicación
            app: {
                name: 'Dentis Suarez',
                version: '2.0.0',
                environment: 'development', // development, production
                debug: true,
                language: 'es',
                timezone: 'America/Mexico_City'
            },

            // Configuración de la base de datos
            database: {
                useLocalStorage: true,
                supabase: {
                    url: '',
                    anonKey: '',
                    enabled: false
                },
                fallback: {
                    enabled: true,
                    maxRetries: 3,
                    retryDelay: 1000
                }
            },

            // Configuración de autenticación
            auth: {
                sessionTimeout: 30 * 60 * 1000, // 30 minutos
                maxLoginAttempts: 5,
                lockoutDuration: 15 * 60 * 1000, // 15 minutos
                rememberMe: true,
                autoLogout: true
            },

            // Configuración de la interfaz
            ui: {
                theme: 'light', // light, dark, auto
                animations: true,
                animationsDuration: 300,
                sidebarCollapsed: false,
                compactMode: false,
                language: 'es'
            },

            // Configuración de notificaciones
            notifications: {
                enabled: true,
                position: 'top-right',
                duration: 5000,
                maxNotifications: 5,
                sound: false,
                desktop: false
            },

            // Configuración de modales
            modals: {
                animation: 'fadeIn',
                backdrop: true,
                closable: true,
                glass: false,
                preventScroll: true
            },

            // Configuración de formularios
            forms: {
                validation: true,
                autoSave: false,
                autoSaveInterval: 30000, // 30 segundos
                showRequired: true,
                showErrors: true
            },

            // Configuración de exportación
            export: {
                csv: {
                    delimiter: ',',
                    encoding: 'utf-8',
                    includeHeaders: true
                },
                pdf: {
                    format: 'A4',
                    orientation: 'portrait',
                    margin: 20
                },
                excel: {
                    format: 'xlsx',
                    includeFormatting: true
                }
            },

            // Configuración de backup
            backup: {
                enabled: true,
                autoBackup: true,
                backupInterval: 24 * 60 * 60 * 1000, // 24 horas
                maxBackups: 7,
                includeImages: false
            },

            // Configuración de logging
            logging: {
                enabled: true,
                level: 'info', // debug, info, warn, error
                maxLogs: 1000,
                includeStack: true,
                includeUserAgent: true
            },

            // Configuración de rendimiento
            performance: {
                lazyLoading: true,
                imageOptimization: true,
                cacheEnabled: true,
                cacheDuration: 5 * 60 * 1000, // 5 minutos
                debounceDelay: 300,
                throttleDelay: 100
            },

            // Configuración de seguridad
            security: {
                encryptSensitiveData: false,
                hashPasswords: true,
                sessionSecure: false,
                csrfProtection: false,
                xssProtection: true
            },

            // Configuración de API
            api: {
                baseUrl: '',
                timeout: 30000,
                retries: 3,
                retryDelay: 1000,
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            },

            // Configuración de archivos
            files: {
                maxSize: 10 * 1024 * 1024, // 10MB
                allowedTypes: ['jpg', 'jpeg', 'png', 'gif', 'pdf', 'doc', 'docx'],
                uploadPath: '/uploads/',
                compression: true,
                watermark: false
            }
        };

        this.init();
    }

    init() {
        this.loadFromStorage();
        this.setupWatchers();
        this.applyConfig();
    }

    /**
     * Obtener configuración
     * @param {string} path - Ruta de la configuración (ej: 'app.name')
     * @param {any} defaultValue - Valor por defecto
     * @returns {any} - Valor de la configuración
     */
    get(path, defaultValue = null) {
        const keys = path.split('.');
        let value = this.config;

        for (const key of keys) {
            if (value && typeof value === 'object' && key in value) {
                value = value[key];
            } else {
                return defaultValue;
            }
        }

        return value;
    }

    /**
     * Establecer configuración
     * @param {string} path - Ruta de la configuración
     * @param {any} value - Valor a establecer
     */
    set(path, value) {
        const keys = path.split('.');
        const lastKey = keys.pop();
        let target = this.config;

        for (const key of keys) {
            if (!target[key] || typeof target[key] !== 'object') {
                target[key] = {};
            }
            target = target[key];
        }

        target[lastKey] = value;
        this.saveToStorage();
        this.notifyChange(path, value);
    }

    /**
     * Actualizar múltiples configuraciones
     * @param {Object} updates - Objeto con las actualizaciones
     */
    update(updates) {
        Object.keys(updates).forEach(path => {
            this.set(path, updates[path]);
        });
    }

    /**
     * Resetear configuración a valores por defecto
     * @param {string} section - Sección a resetear (opcional)
     */
    reset(section = null) {
        if (section) {
            this.config[section] = this.getDefaultConfig()[section];
        } else {
            this.config = this.getDefaultConfig();
        }
        this.saveToStorage();
    }

    /**
     * Obtener configuración por defecto
     * @returns {Object} - Configuración por defecto
     */
    getDefaultConfig() {
        return {
            app: {
                name: 'Dentis Suarez',
                version: '2.0.0',
                environment: 'development',
                debug: true,
                language: 'es',
                timezone: 'America/Mexico_City'
            },
            database: {
                useLocalStorage: true,
                supabase: { url: '', anonKey: '', enabled: false },
                fallback: { enabled: true, maxRetries: 3, retryDelay: 1000 }
            },
            auth: {
                sessionTimeout: 30 * 60 * 1000,
                maxLoginAttempts: 5,
                lockoutDuration: 15 * 60 * 1000,
                rememberMe: true,
                autoLogout: true
            },
            ui: {
                theme: 'light',
                animations: true,
                animationsDuration: 300,
                sidebarCollapsed: false,
                compactMode: false,
                language: 'es'
            },
            notifications: {
                enabled: true,
                position: 'top-right',
                duration: 5000,
                maxNotifications: 5,
                sound: false,
                desktop: false
            },
            modals: {
                animation: 'fadeIn',
                backdrop: true,
                closable: true,
                glass: false,
                preventScroll: true
            },
            forms: {
                validation: true,
                autoSave: false,
                autoSaveInterval: 30000,
                showRequired: true,
                showErrors: true
            },
            export: {
                csv: { delimiter: ',', encoding: 'utf-8', includeHeaders: true },
                pdf: { format: 'A4', orientation: 'portrait', margin: 20 },
                excel: { format: 'xlsx', includeFormatting: true }
            },
            backup: {
                enabled: true,
                autoBackup: true,
                backupInterval: 24 * 60 * 60 * 1000,
                maxBackups: 7,
                includeImages: false
            },
            logging: {
                enabled: true,
                level: 'info',
                maxLogs: 1000,
                includeStack: true,
                includeUserAgent: true
            },
            performance: {
                lazyLoading: true,
                imageOptimization: true,
                cacheEnabled: true,
                cacheDuration: 5 * 60 * 1000,
                debounceDelay: 300,
                throttleDelay: 100
            },
            security: {
                encryptSensitiveData: false,
                hashPasswords: true,
                sessionSecure: false,
                csrfProtection: false,
                xssProtection: true
            },
            api: {
                baseUrl: '',
                timeout: 30000,
                retries: 3,
                retryDelay: 1000,
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            },
            files: {
                maxSize: 10 * 1024 * 1024,
                allowedTypes: ['jpg', 'jpeg', 'png', 'gif', 'pdf', 'doc', 'docx'],
                uploadPath: '/uploads/',
                compression: true,
                watermark: false
            }
        };
    }

    /**
     * Cargar configuración desde localStorage
     */
    loadFromStorage() {
        try {
            const stored = localStorage.getItem('app_config');
            if (stored) {
                const parsedConfig = JSON.parse(stored);
                this.config = this.mergeConfig(this.config, parsedConfig);
            }
        } catch (error) {
            console.warn('Error al cargar configuración desde localStorage:', error);
        }
    }

    /**
     * Guardar configuración en localStorage
     */
    saveToStorage() {
        try {
            localStorage.setItem('app_config', JSON.stringify(this.config));
        } catch (error) {
            console.warn('Error al guardar configuración en localStorage:', error);
        }
    }

    /**
     * Fusionar configuraciones
     * @param {Object} base - Configuración base
     * @param {Object} override - Configuración a fusionar
     * @returns {Object} - Configuración fusionada
     */
    mergeConfig(base, override) {
        const result = { ...base };
        
        Object.keys(override).forEach(key => {
            if (typeof override[key] === 'object' && !Array.isArray(override[key])) {
                result[key] = this.mergeConfig(base[key] || {}, override[key]);
            } else {
                result[key] = override[key];
            }
        });
        
        return result;
    }

    /**
     * Configurar watchers para cambios
     */
    setupWatchers() {
        // Watcher para cambios en el tema
        this.watch('ui.theme', (newTheme) => {
            this.applyTheme(newTheme);
        });

        // Watcher para cambios en el idioma
        this.watch('ui.language', (newLanguage) => {
            this.applyLanguage(newLanguage);
        });

        // Watcher para cambios en animaciones
        this.watch('ui.animations', (enabled) => {
            this.applyAnimations(enabled);
        });
    }

    /**
     * Observar cambios en configuración
     * @param {string} path - Ruta a observar
     * @param {Function} callback - Callback a ejecutar
     */
    watch(path, callback) {
        const originalSet = this.set.bind(this);
        this.set = (setPath, value) => {
            originalSet(setPath, value);
            if (setPath === path) {
                callback(value);
            }
        };
    }

    /**
     * Aplicar configuración actual
     */
    applyConfig() {
        this.applyTheme(this.get('ui.theme'));
        this.applyLanguage(this.get('ui.language'));
        this.applyAnimations(this.get('ui.animations'));
    }

    /**
     * Aplicar tema
     * @param {string} theme - Tema a aplicar
     */
    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        
        if (theme === 'dark') {
            document.body.classList.add('dark-theme');
        } else {
            document.body.classList.remove('dark-theme');
        }
    }

    /**
     * Aplicar idioma
     * @param {string} language - Idioma a aplicar
     */
    applyLanguage(language) {
        document.documentElement.setAttribute('lang', language);
        
        // Actualizar configuración de utilidades
        if (window.utils) {
            window.utils.setLocale(language === 'es' ? 'es-ES' : 'en-US');
        }
    }

    /**
     * Aplicar animaciones
     * @param {boolean} enabled - Si las animaciones están habilitadas
     */
    applyAnimations(enabled) {
        if (enabled) {
            document.body.classList.remove('no-animations');
        } else {
            document.body.classList.add('no-animations');
        }
    }

    /**
     * Notificar cambio de configuración
     * @param {string} path - Ruta que cambió
     * @param {any} value - Nuevo valor
     */
    notifyChange(path, value) {
        const event = new CustomEvent('configChange', {
            detail: { path, value }
        });
        window.dispatchEvent(event);
    }

    /**
     * Exportar configuración
     * @returns {string} - JSON de la configuración
     */
    export() {
        return JSON.stringify(this.config, null, 2);
    }

    /**
     * Importar configuración
     * @param {string} configJson - JSON de la configuración
     */
    import(configJson) {
        try {
            const importedConfig = JSON.parse(configJson);
            this.config = this.mergeConfig(this.getDefaultConfig(), importedConfig);
            this.saveToStorage();
            this.applyConfig();
        } catch (error) {
            throw new Error('Configuración inválida');
        }
    }

    /**
     * Validar configuración
     * @returns {Object} - Resultado de la validación
     */
    validate() {
        const errors = [];
        const warnings = [];

        // Validar configuración de la app
        if (!this.get('app.name')) {
            errors.push('El nombre de la aplicación es requerido');
        }

        // Validar configuración de la base de datos
        if (!this.get('database.useLocalStorage') && !this.get('database.supabase.enabled')) {
            warnings.push('No hay método de almacenamiento configurado');
        }

        // Validar configuración de autenticación
        if (this.get('auth.sessionTimeout') < 60000) {
            warnings.push('El timeout de sesión es muy corto');
        }

        return {
            valid: errors.length === 0,
            errors,
            warnings
        };
    }

    /**
     * Obtener configuración para un módulo específico
     * @param {string} module - Nombre del módulo
     * @returns {Object} - Configuración del módulo
     */
    getModuleConfig(module) {
        return this.get(module, {});
    }

    /**
     * Establecer configuración para un módulo específico
     * @param {string} module - Nombre del módulo
     * @param {Object} config - Configuración del módulo
     */
    setModuleConfig(module, config) {
        this.set(module, config);
    }
}

// Crear instancia global
window.config = new ConfigManager();

// Exportar para uso global
window.ConfigManager = ConfigManager;
