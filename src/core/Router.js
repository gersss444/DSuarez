/**
 * Router mejorado para DentaFlow
 * Maneja navegación entre secciones y protección de rutas
 */

class Router {
    constructor() {
        this.currentSection = 'dashboard';
        this.routes = new Map();
        this.init();
    }

    init() {
        this.setupRoutes();
        this.setupEventListeners();
    }

    /**
     * Configurar rutas del sistema
     */
    setupRoutes() {
        this.routes.set('dashboard', {
            component: 'dashboard',
            requiresAuth: true,
            requiredRole: null,
            title: 'Dashboard'
        });

        this.routes.set('patients', {
            component: 'patients',
            requiresAuth: true,
            requiredRole: null,
            title: 'Pacientes'
        });

        this.routes.set('appointments', {
            component: 'appointments',
            requiresAuth: true,
            requiredRole: null,
            title: 'Citas'
        });

        this.routes.set('inventory', {
            component: 'inventory',
            requiresAuth: true,
            requiredRole: null,
            title: 'Inventario'
        });

        this.routes.set('payments', {
            component: 'payments',
            requiresAuth: true,
            requiredRole: null,
            title: 'Pagos'
        });

        this.routes.set('reports', {
            component: 'reports',
            requiresAuth: true,
            requiredRole: null,
            title: 'Reportes'
        });

        this.routes.set('admin', {
            component: 'admin',
            requiresAuth: true,
            requiredRole: 'admin',
            title: 'Administración'
        });
    }

    /**
     * Configurar event listeners para navegación
     */
    setupEventListeners() {
        // Navegación por clics
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-section]')) {
                e.preventDefault();
                const section = e.target.getAttribute('data-section');
                this.navigateTo(section);
            }
        });

        // Breadcrumbs
        document.addEventListener('click', (e) => {
            if (e.target.matches('.breadcrumb-link')) {
                e.preventDefault();
                const section = e.target.getAttribute('data-section');
                if (section) {
                    this.navigateTo(section);
                }
            }
        });

        // Navegación por teclado
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case '1':
                        e.preventDefault();
                        this.navigateTo('dashboard');
                        break;
                    case '2':
                        e.preventDefault();
                        this.navigateTo('patients');
                        break;
                    case '3':
                        e.preventDefault();
                        this.navigateTo('appointments');
                        break;
                    case '4':
                        e.preventDefault();
                        this.navigateTo('inventory');
                        break;
                }
            }
        });
    }

    /**
     * Navegar a una sección específica
     * @param {string} sectionName - Nombre de la sección
     */
    navigateTo(sectionName) {
        const route = this.routes.get(sectionName);
        
        if (!route) {
            console.error(`Ruta no encontrada: ${sectionName}`);
            return;
        }

        // Verificar autenticación
        if (route.requiresAuth && !window.authManager.isAuthenticated()) {
            this.showError('Debe iniciar sesión para acceder al sistema');
            return;
        }

        // Verificar permisos de rol
        if (route.requiredRole && !window.authManager.hasRole(route.requiredRole)) {
            this.showError('No tiene permisos para acceder a esta sección');
            return;
        }

        // Mostrar loading
        this.showLoading();

        // Actualizar sección actual
        this.currentSection = sectionName;

        // Ocultar todas las secciones
        this.hideAllSections();

        // Mostrar sección seleccionada
        this.showSection(sectionName);

        // Actualizar navegación activa
        this.updateActiveNavigation(sectionName);

        // Cerrar sidebar en móvil
        if (window.innerWidth <= 768 && window.dentalApp) {
            window.dentalApp.closeSidebar();
        }

        // Cargar contenido de la sección
        setTimeout(() => {
            this.loadSectionContent(sectionName);
            this.hideLoading();
        }, 300);
    }

    /**
     * Ocultar todas las secciones
     */
    hideAllSections() {
        const sections = document.querySelectorAll('.content-section');
        sections.forEach(section => {
            section.classList.remove('active');
        });
    }

    /**
     * Mostrar sección específica
     * @param {string} sectionName - Nombre de la sección
     */
    showSection(sectionName) {
        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.classList.add('active');
        }
    }

    /**
     * Actualizar navegación activa
     * @param {string} sectionName - Nombre de la sección activa
     */
    updateActiveNavigation(sectionName) {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
        });

        const activeItem = document.querySelector(`[data-section="${sectionName}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }
    }

    /**
     * Cargar contenido de sección
     * @param {string} sectionName - Nombre de la sección
     */
    loadSectionContent(sectionName) {
        const section = document.getElementById(`${sectionName}-section`);
        if (!section || section.innerHTML.trim() !== '') {
            return; // Ya tiene contenido
        }

        // Cargar contenido según la sección
        switch (sectionName) {
            case 'dashboard':
                if (window.loadDashboard) window.loadDashboard();
                break;
            case 'patients':
                if (window.loadPatientsSection) window.loadPatientsSection();
                break;
            case 'appointments':
                if (window.loadAppointmentsSection) window.loadAppointmentsSection();
                break;
            case 'inventory':
                if (window.loadInventorySection) window.loadInventorySection();
                break;
            case 'payments':
                if (window.loadPaymentsSection) window.loadPaymentsSection();
                break;
            case 'reports':
                if (window.loadReportsSection) window.loadReportsSection();
                break;
            case 'admin':
                if (window.loadAdminSection) window.loadAdminSection();
                break;
        }
    }

    /**
     * Mostrar loading
     */
    showLoading() {
        const loadingOverlay = document.getElementById('loading-overlay');
        if (loadingOverlay) {
            loadingOverlay.classList.add('active');
        }
    }

    /**
     * Ocultar loading
     */
    hideLoading() {
        const loadingOverlay = document.getElementById('loading-overlay');
        if (loadingOverlay) {
            loadingOverlay.classList.remove('active');
        }
    }

    /**
     * Mostrar error
     * @param {string} message - Mensaje de error
     */
    showError(message) {
        if (window.dentalApp && window.dentalApp.showNotification) {
            window.dentalApp.showNotification(message, 'error');
        } else {
            console.error(message);
        }
    }

    /**
     * Obtener sección actual
     * @returns {string} - Nombre de la sección actual
     */
    getCurrentSection() {
        return this.currentSection;
    }

    /**
     * Obtener información de una ruta
     * @param {string} sectionName - Nombre de la sección
     * @returns {Object|null} - Información de la ruta
     */
    getRoute(sectionName) {
        return this.routes.get(sectionName) || null;
    }
}

// Exportar para uso global
window.Router = Router;

// Crear instancia global
window.router = new Router();