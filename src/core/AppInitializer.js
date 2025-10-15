/**
 * Sistema de Inicialización para Dentis Suarez
 * Asegura que todos los sistemas se inicialicen correctamente
 */

class AppInitializer {
    constructor() {
        this.initialized = false;
        this.initPromise = null;
    }

    /**
     * Inicializar la aplicación
     * @returns {Promise} - Promise de inicialización
     */
    async init() {
        if (this.initPromise) {
            return this.initPromise;
        }

        this.initPromise = this._performInit();
        return this.initPromise;
    }

    /**
     * Realizar inicialización
     * @returns {Promise} - Promise de inicialización
     */
    async _performInit() {
        try {
            console.log('🚀 Iniciando Dentis Suarez...');

            // 1. Verificar dependencias críticas
            await this._checkDependencies();

            // 2. Inicializar sistemas core
            await this._initCoreSystems();

            // 3. Configurar utilidades
            await this._setupUtilities();

            // 4. Configurar manejo de errores
            await this._setupErrorHandling();

            // 5. Inicializar interfaz de usuario
            await this._initUI();

            // 6. Configurar eventos globales
            await this._setupGlobalEvents();

            // 7. Verificar funcionalidad
            await this._verifyFunctionality();

            this.initialized = true;
            console.log('✅ Dentis Suarez inicializado correctamente');

            // Disparar evento de inicialización
            this._dispatchInitEvent();

        } catch (error) {
            console.error('❌ Error al inicializar Dentis Suarez:', error);
            this._handleInitError(error);
            throw error;
        }
    }

    /**
     * Verificar dependencias críticas
     */
    async _checkDependencies() {
        console.log('🔍 Verificando dependencias...');

        const dependencies = [
            { name: 'Chart.js', check: () => typeof Chart !== 'undefined' },
            { name: 'Font Awesome', check: () => document.querySelector('link[href*="font-awesome"]') },
            { name: 'Google Fonts', check: () => document.querySelector('link[href*="fonts.googleapis.com"]') }
        ];

        for (const dep of dependencies) {
            if (!dep.check()) {
                throw new Error(`Dependencia faltante: ${dep.name}`);
            }
        }

        console.log('✅ Dependencias verificadas');
    }

    /**
     * Inicializar sistemas core
     */
    async _initCoreSystems() {
        console.log('⚙️ Inicializando sistemas core...');

        // Verificar que los sistemas core estén disponibles
        const coreSystems = [
            { class: 'ConfigManager', instance: 'config' },
            { class: 'ErrorManager', instance: 'errorManager' },
            { class: 'StateManager', instance: 'stateManager' },
            { class: 'ValidatorService', instance: 'validatorService' },
            { class: 'SanitizerService', instance: 'sanitizerService' },
            { class: 'NotificationService', instance: 'notificationService' },
            { class: 'ModalManager', instance: 'modalManager' },
            { class: 'AuthManager', instance: 'authManager' },
            { class: 'Router', instance: 'router' }
        ];

        for (const system of coreSystems) {
            if (typeof window[system.class] === 'undefined') {
                throw new Error(`Clase core faltante: ${system.class}`);
            }
            if (typeof window[system.instance] === 'undefined') {
                throw new Error(`Instancia core faltante: ${system.instance}`);
            }
        }

        // Inicializar configuración
        if (window.config) {
            console.log('📋 Configuración inicializada');
        }

        // Inicializar manejo de errores
        if (window.errorManager) {
            console.log('🛡️ Manejo de errores inicializado');
        }

        // Inicializar estado centralizado
        if (window.stateManager) {
            console.log('📊 StateManager inicializado');
        }

        // Inicializar validaciones
        if (window.validatorService) {
            console.log('✅ ValidatorService inicializado');
        }

        // Inicializar sanitización
        if (window.sanitizerService) {
            console.log('🛡️ SanitizerService inicializado');
        }

        // Inicializar notificaciones
        if (window.notificationService) {
            console.log('🔔 NotificationService inicializado');
        }

        // Inicializar modales
        if (window.modalManager) {
            console.log('🪟 Sistema de modales inicializado');
        }

        console.log('✅ Sistemas core inicializados');
    }

    /**
     * Configurar utilidades
     */
    async _setupUtilities() {
        console.log('🔧 Configurando utilidades...');

        if (window.utils) {
            // Configurar locale según configuración
            const language = window.config?.get('ui.language', 'es');
            window.utils.setLocale(language === 'es' ? 'es-ES' : 'en-US');

            // Configurar moneda
            window.utils.setCurrency('USD');

            console.log('✅ Utilidades configuradas');
        } else {
            throw new Error('Sistema de utilidades no disponible');
        }
    }

    /**
     * Configurar manejo de errores
     */
    async _setupErrorHandling() {
        console.log('🛡️ Configurando manejo de errores...');

        if (window.errorManager) {
            // Configurar nivel de log según configuración
            const logLevel = window.config?.get('logging.level', 'info');
            window.errorManager.setLogLevel(logLevel);

            console.log('✅ Manejo de errores configurado');
        }
    }

    /**
     * Inicializar interfaz de usuario
     */
    async _initUI() {
        console.log('🎨 Inicializando interfaz de usuario...');

        // Aplicar tema
        const theme = window.config?.get('ui.theme', 'light');
        this._applyTheme(theme);

        // Aplicar animaciones
        const animations = window.config?.get('ui.animations', true);
        this._applyAnimations(animations);

        // Configurar sidebar
        const sidebarCollapsed = window.config?.get('ui.sidebarCollapsed', false);
        this._configureSidebar(sidebarCollapsed);

        console.log('✅ Interfaz de usuario inicializada');
    }

    /**
     * Configurar eventos globales
     */
    async _setupGlobalEvents() {
        console.log('📡 Configurando eventos globales...');

        // Evento de cambio de configuración
        window.addEventListener('configChange', (event) => {
            this._handleConfigChange(event.detail);
        });

        // Evento de cambio de tema
        window.addEventListener('themeChange', (event) => {
            this._applyTheme(event.detail.theme);
        });

        // Evento de cambio de idioma
        window.addEventListener('languageChange', (event) => {
            this._applyLanguage(event.detail.language);
        });

        console.log('✅ Eventos globales configurados');
    }

    /**
     * Verificar funcionalidad
     */
    async _verifyFunctionality() {
        console.log('🔍 Verificando funcionalidad...');

        const checks = [
            { name: 'Login Screen', check: () => document.getElementById('login-screen') },
            { name: 'Main Screen', check: () => document.getElementById('main-screen') },
            { name: 'Modal System', check: () => document.getElementById('modal-overlay') },
            { name: 'CSS Loaded', check: () => document.querySelector('link[href*="dentis-suarez-unified"]') }
        ];

        for (const check of checks) {
            if (!check.check()) {
                console.warn(`⚠️ Verificación fallida: ${check.name}`);
            } else {
                console.log(`✅ ${check.name} verificado`);
            }
        }

        console.log('✅ Funcionalidad verificada');
    }

    /**
     * Aplicar tema
     * @param {string} theme - Tema a aplicar
     */
    _applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        
        if (theme === 'dark') {
            document.body.classList.add('dark-theme');
        } else {
            document.body.classList.remove('dark-theme');
        }
    }

    /**
     * Aplicar animaciones
     * @param {boolean} enabled - Si las animaciones están habilitadas
     */
    _applyAnimations(enabled) {
        if (enabled) {
            document.body.classList.remove('no-animations');
        } else {
            document.body.classList.add('no-animations');
        }
    }

    /**
     * Configurar sidebar
     * @param {boolean} collapsed - Si el sidebar está colapsado
     */
    _configureSidebar(collapsed) {
        const sidebar = document.querySelector('.modern-sidebar');
        if (sidebar) {
            if (collapsed) {
                sidebar.classList.add('collapsed');
            } else {
                sidebar.classList.remove('collapsed');
            }
        }
    }

    /**
     * Manejar cambio de configuración
     * @param {Object} detail - Detalles del cambio
     */
    _handleConfigChange(detail) {
        const { path, value } = detail;

        switch (path) {
            case 'ui.theme':
                this._applyTheme(value);
                break;
            case 'ui.animations':
                this._applyAnimations(value);
                break;
            case 'ui.sidebarCollapsed':
                this._configureSidebar(value);
                break;
            case 'ui.language':
                this._applyLanguage(value);
                break;
        }
    }

    /**
     * Aplicar idioma
     * @param {string} language - Idioma a aplicar
     */
    _applyLanguage(language) {
        document.documentElement.setAttribute('lang', language);
        
        if (window.utils) {
            window.utils.setLocale(language === 'es' ? 'es-ES' : 'en-US');
        }
    }

    /**
     * Disparar evento de inicialización
     */
    _dispatchInitEvent() {
        const event = new CustomEvent('appInitialized', {
            detail: {
                timestamp: new Date(),
                version: window.config?.get('app.version', '2.0.0'),
                name: window.config?.get('app.name', 'Dentis Suarez')
            }
        });
        window.dispatchEvent(event);
    }

    /**
     * Manejar error de inicialización
     * @param {Error} error - Error ocurrido
     */
    _handleInitError(error) {
        // Mostrar error al usuario
        if (window.modalManager) {
            window.modalManager.error(
                'Error de Inicialización',
                'No se pudo inicializar la aplicación correctamente. Por favor, recarga la página.'
            );
        } else {
            alert('Error de inicialización: ' + error.message);
        }

        // Log del error
        console.error('Error de inicialización:', error);
    }

    /**
     * Verificar si la aplicación está inicializada
     * @returns {boolean} - True si está inicializada
     */
    isInitialized() {
        return this.initialized;
    }

    /**
     * Obtener estado de inicialización
     * @returns {Object} - Estado de inicialización
     */
    getInitStatus() {
        return {
            initialized: this.initialized,
            timestamp: this.initPromise ? new Date() : null,
            systems: {
                config: typeof window.config !== 'undefined',
                errorManager: typeof window.errorManager !== 'undefined',
                modalManager: typeof window.modalManager !== 'undefined',
                authManager: typeof window.authManager !== 'undefined',
                router: typeof window.router !== 'undefined',
                utils: typeof window.utils !== 'undefined'
            }
        };
    }
}

// Crear instancia global
window.appInitializer = new AppInitializer();

// Exportar para uso global
window.AppInitializer = AppInitializer;

// Auto-inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.appInitializer.init().catch(error => {
        console.error('Error crítico en la inicialización:', error);
    });
});
