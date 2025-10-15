// Aplicación principal moderna
class DentalManagementApp {
    constructor() {
        this.currentUser = null;
        this.currentSection = 'dashboard';
        this.sidebarOpen = false;
        this.init();
    }

    async init() {
        try {
            // Inicializar Supabase
            if (!initSupabase()) {
                throw new Error('Error al inicializar Supabase');
            }

            // Configurar event listeners globales
            this.setupGlobalEventListeners();

            // Configurar sidebar moderno
            this.setupModernSidebar();

            // Verificar autenticación antes de mostrar contenido
            if (authManager.isAuthenticated()) {
                // Usuario autenticado - mostrar dashboard
                document.getElementById('login-screen').style.display = 'none';
                document.getElementById('main-screen').style.display = 'block';
                this.loadSection('dashboard');
                this.updateUserInterface();
            } else {
                // Usuario no autenticado - mostrar login
                document.getElementById('login-screen').style.display = 'flex';
                document.getElementById('main-screen').style.display = 'none';
            }

        } catch (error) {
            console.error('Error al inicializar la aplicación:', error);
            this.showNotification('Error al inicializar la aplicación', 'error');
        }
    }

    // Configurar event listeners globales
    setupGlobalEventListeners() {
        // Navegación entre secciones
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-section]')) {
                e.preventDefault();
                const section = e.target.getAttribute('data-section');
                this.loadSection(section);
            }
        });

        // Acciones rápidas
        document.addEventListener('click', (e) => {
            if (e.target.matches('[data-action]')) {
                e.preventDefault();
                const action = e.target.getAttribute('data-action');
                this.handleQuickAction(action);
            }
        });

        // Breadcrumbs
        document.addEventListener('click', (e) => {
            if (e.target.matches('.breadcrumb-link')) {
                e.preventDefault();
                const section = e.target.getAttribute('data-section');
                if (section) {
                    this.loadSection(section);
                }
            }
        });

        // Cerrar modales con Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const modal = document.getElementById('modal-overlay');
                if (modal && modal.classList.contains('active')) {
                    modalManager.close();
                }
            }
        });

        // Solo mantener Escape para cerrar modales

        // Búsqueda global mejorada
        const searchInput = document.getElementById('global-search');
        if (searchInput) {
            let searchTimeout;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                const query = e.target.value.trim();
                
                if (query.length > 2) {
                    searchTimeout = setTimeout(() => {
                        this.performGlobalSearch(query);
                    }, 300);
                } else if (query.length === 0) {
                    this.clearSearchResults();
                }
            });
        }

        // Actualizar timeout de sesión en actividad
        ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(event => {
            document.addEventListener(event, () => {
                if (authManager.isAuthenticated()) {
                    authManager.startSessionTimeout();
                }
            });
        });

        // Botón de logout
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                authManager.logout();
            });
        }
    }

    // Configurar sidebar moderno
    setupModernSidebar() {
        const sidebarToggle = document.getElementById('sidebar-toggle');
        const sidebar = document.getElementById('sidebar');
        const mainContent = document.querySelector('.main-content');

        if (sidebarToggle && sidebar) {
            sidebarToggle.addEventListener('click', () => {
                this.toggleSidebar();
            });

            // Cerrar sidebar al hacer clic fuera en móvil
            document.addEventListener('click', (e) => {
                if (this.sidebarOpen && window.innerWidth <= 768) {
                    if (!sidebar.contains(e.target) && !sidebarToggle.contains(e.target)) {
                        this.closeSidebar();
                    }
                }
            });
        }
    }

    // Alternar sidebar
    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        const mainContent = document.querySelector('.main-content');
        
        this.sidebarOpen = !this.sidebarOpen;
        
        if (sidebar) {
            sidebar.classList.toggle('open', this.sidebarOpen);
        }
        
        if (mainContent) {
            mainContent.classList.toggle('sidebar-open', this.sidebarOpen);
        }
    }

    // Cerrar sidebar
    closeSidebar() {
        const sidebar = document.getElementById('sidebar');
        const mainContent = document.querySelector('.main-content');
        
        this.sidebarOpen = false;
        
        if (sidebar) {
            sidebar.classList.remove('open');
        }
        
        if (mainContent) {
            mainContent.classList.remove('sidebar-open');
        }
    }

    // Manejar acciones rápidas
    handleQuickAction(action) {
        // Efecto visual de éxito
        const button = document.querySelector(`[data-action="${action}"]`);
        if (button) {
            button.classList.add('success-animation');
            setTimeout(() => {
                button.classList.remove('success-animation');
            }, 600);
        }

        switch (action) {
            case 'new-patient':
                this.showNotification('Abriendo formulario de nuevo paciente...', 'info');
                this.showSkeletonScreen('patient-form');
                // Simular carga
                setTimeout(() => {
                    this.hideSkeletonScreen();
                    this.showNotification('Formulario de paciente cargado', 'success');
                }, 1500);
                break;
            case 'new-appointment':
                this.showNotification('Abriendo formulario de nueva cita...', 'info');
                this.showSkeletonScreen('appointment-form');
                setTimeout(() => {
                    this.hideSkeletonScreen();
                    this.showNotification('Formulario de cita cargado', 'success');
                }, 1500);
                break;
            case 'add-inventory':
                this.showNotification('Abriendo formulario de inventario...', 'info');
                this.showSkeletonScreen('inventory-form');
                setTimeout(() => {
                    this.hideSkeletonScreen();
                    this.showNotification('Formulario de inventario cargado', 'success');
                }, 1500);
                break;
            case 'record-payment':
                this.showNotification('Abriendo formulario de pago...', 'info');
                this.showSkeletonScreen('payment-form');
                setTimeout(() => {
                    this.hideSkeletonScreen();
                    this.showNotification('Formulario de pago cargado', 'success');
                }, 1500);
                break;
        }
    }

    // Búsqueda global mejorada
    async performGlobalSearch(query) {
        try {
            this.showSearchLoading();
            
            // Simular búsqueda (aquí iría la lógica real)
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const results = this.generateMockSearchResults(query);
            this.displaySearchResults(results);
            
        } catch (error) {
            console.error('Error en búsqueda:', error);
            this.showNotification('Error al realizar la búsqueda', 'error');
        }
    }

    // Generar resultados de búsqueda simulados
    generateMockSearchResults(query) {
        const mockResults = [
            { type: 'patient', name: 'Juan Pérez', subtitle: 'Paciente', icon: 'fas fa-user' },
            { type: 'appointment', name: 'Cita - Juan Pérez', subtitle: '15:30 - Limpieza', icon: 'fas fa-calendar-check' },
            { type: 'inventory', name: 'Anestesia Local', subtitle: 'Stock: 15 unidades', icon: 'fas fa-box' },
            { type: 'payment', name: 'Pago #001', subtitle: '$150.00 - Juan Pérez', icon: 'fas fa-credit-card' }
        ];

        return mockResults.filter(result => 
            result.name.toLowerCase().includes(query.toLowerCase()) ||
            result.subtitle.toLowerCase().includes(query.toLowerCase())
        );
    }

    // Mostrar resultados de búsqueda
    displaySearchResults(results) {
        const searchContainer = document.querySelector('.search-container');
        if (!searchContainer) return;

        // Crear dropdown de resultados
        let dropdown = document.querySelector('.search-results-dropdown');
        if (!dropdown) {
            dropdown = document.createElement('div');
            dropdown.className = 'search-results-dropdown';
            searchContainer.appendChild(dropdown);
        }

        if (results.length === 0) {
            dropdown.innerHTML = `
                <div class="search-no-results">
                    <i class="fas fa-search"></i>
                    <p>No se encontraron resultados para "${document.getElementById('global-search').value}"</p>
                </div>
            `;
        } else {
            dropdown.innerHTML = `
                <div class="search-results-list">
                    ${results.map(result => `
                        <div class="search-result-item" data-type="${result.type}">
                            <div class="result-icon">
                                <i class="${result.icon}"></i>
                            </div>
                            <div class="result-content">
                                <div class="result-name">${result.name}</div>
                                <div class="result-subtitle">${result.subtitle}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        dropdown.style.display = 'block';
        this.hideSearchLoading();
    }

    // Limpiar resultados de búsqueda
    clearSearchResults() {
        const dropdown = document.querySelector('.search-results-dropdown');
        if (dropdown) {
            dropdown.style.display = 'none';
        }
    }

    // Mostrar loading de búsqueda
    showSearchLoading() {
        const searchIcon = document.querySelector('.search-icon');
        if (searchIcon) {
            searchIcon.classList.add('fa-spinner', 'fa-spin');
            searchIcon.classList.remove('fa-search');
        }
    }

    // Ocultar loading de búsqueda
    hideSearchLoading() {
        const searchIcon = document.querySelector('.search-icon');
        if (searchIcon) {
            searchIcon.classList.remove('fa-spinner', 'fa-spin');
            searchIcon.classList.add('fa-search');
        }
    }

    // Mostrar skeleton screen
    showSkeletonScreen(type) {
        const modalContent = document.getElementById('modal-content');
        if (!modalContent) return;

        const skeletonHTML = this.generateSkeletonHTML(type);
        modalContent.innerHTML = skeletonHTML;
        
        const modal = document.getElementById('modal-overlay');
        if (modal) {
            modal.classList.add('active');
        }
    }

    // Generar HTML de skeleton
    generateSkeletonHTML(type) {
        const skeletons = {
            'patient-form': `
                <div class="modal-header">
                    <h3>Nuevo Paciente</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="skeleton-form">
                        <div class="skeleton skeleton-text"></div>
                        <div class="skeleton skeleton-text"></div>
                        <div class="skeleton skeleton-text"></div>
                        <div class="skeleton skeleton-button"></div>
                    </div>
                </div>
            `,
            'appointment-form': `
                <div class="modal-header">
                    <h3>Nueva Cita</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="skeleton-form">
                        <div class="skeleton skeleton-text"></div>
                        <div class="skeleton skeleton-text"></div>
                        <div class="skeleton skeleton-text"></div>
                        <div class="skeleton skeleton-button"></div>
                    </div>
                </div>
            `
        };

        return skeletons[type] || skeletons['patient-form'];
    }

    // Ocultar skeleton screen
    hideSkeletonScreen() {
        const modal = document.getElementById('modal-overlay');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    // Actualizar interfaz de usuario
    updateUserInterface() {
        if (authManager.isAuthenticated()) {
            const user = authManager.getCurrentUser();
            
            // Actualizar información del usuario en el header
            const userNameElement = document.getElementById('user-name');
            const userRoleElement = document.getElementById('user-role');
            
            if (userNameElement) userNameElement.textContent = user.name || 'Usuario';
            if (userRoleElement) userRoleElement.textContent = USER_ROLES[user.role] || user.role;

            // Ocultar secciones según el rol
            this.updateRoleBasedVisibility(user.role);
        }
    }

    // Actualizar visibilidad basada en roles
    updateRoleBasedVisibility(role) {
        const adminSections = document.querySelectorAll('.admin-only');
        
        adminSections.forEach(section => {
            if (role !== 'admin') {
                section.style.display = 'none';
            } else {
                section.style.display = 'block';
            }
        });
    }

    // Mostrar notificación moderna con opciones avanzadas
    showNotification(message, type = 'info', options = {}) {
        const container = document.getElementById('notifications');
        if (!container) return;

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        const icon = this.getNotificationIcon(type);
        const hasUndo = options.undo && options.onUndo;
        const hasAction = options.action && options.onAction;
        
        notification.innerHTML = `
            <div style="display: flex; align-items: center; gap: 12px;">
                <i class="${icon}" style="font-size: 18px;"></i>
                <span style="flex: 1;">${message}</span>
                ${hasAction ? `
                    <button class="notification-action" onclick="window.dentalApp.handleNotificationAction('${options.action}', '${notification.id}')" style="background: var(--primary-500); color: white; border: none; padding: 4px 8px; border-radius: 4px; font-size: 12px; cursor: pointer;">
                        ${options.action}
                    </button>
                ` : ''}
                ${hasUndo ? `
                    <button class="notification-undo" onclick="window.dentalApp.handleUndo('${notification.id}')" style="background: var(--gray-200); color: var(--text-primary); border: none; padding: 4px 8px; border-radius: 4px; font-size: 12px; cursor: pointer;">
                        Deshacer
                    </button>
                ` : ''}
                <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: var(--text-tertiary); cursor: pointer;">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        // Generar ID único para la notificación
        notification.id = 'notification-' + Date.now();
        
        // Guardar datos para undo si es necesario
        if (hasUndo) {
            this.notificationHistory = this.notificationHistory || [];
            this.notificationHistory.push({
                id: notification.id,
                action: options.undoAction,
                data: options.undoData,
                timestamp: Date.now()
            });
        }

        container.appendChild(notification);

        // Animar entrada
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);

        // Auto-remover después del tiempo especificado
        const duration = options.duration || 5000;
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 300);
        }, duration);

        return notification.id;
    }

    // Manejar acción de notificación
    handleNotificationAction(action, notificationId) {
        const notification = document.getElementById(notificationId);
        if (notification) {
            notification.remove();
        }
        
        // Ejecutar acción específica
        switch (action) {
            case 'Ver':
                this.showNotification('Abriendo detalles...', 'info');
                break;
            case 'Editar':
                this.showNotification('Abriendo editor...', 'info');
                break;
            case 'Eliminar':
                this.showConfirmation('¿Está seguro de que desea eliminar este elemento?', () => {
                    this.showNotification('Elemento eliminado', 'success', {
                        undo: true,
                        undoAction: 'restore',
                        undoData: { id: 'element-123' }
                    });
                });
                break;
        }
    }

    // Manejar undo
    handleUndo(notificationId) {
        const notification = document.getElementById(notificationId);
        if (notification) {
            notification.remove();
        }

        // Buscar en el historial
        const historyItem = this.notificationHistory?.find(item => item.id === notificationId);
        if (historyItem) {
            this.executeUndo(historyItem);
            this.showNotification('Acción deshecha', 'success');
        }
    }

    // Ejecutar undo
    executeUndo(historyItem) {
        switch (historyItem.action) {
            case 'restore':
                // Restaurar elemento eliminado
                console.log('Restaurando:', historyItem.data);
                break;
            case 'revert':
                // Revertir cambios
                console.log('Revirtiendo:', historyItem.data);
                break;
        }
    }

    // Mostrar confirmación inteligente
    showConfirmation(message, onConfirm, onCancel = null, options = {}) {
        const modal = document.getElementById('modal-overlay');
        const modalContent = document.getElementById('modal-content');
        
        if (!modal || !modalContent) return;

        const isDestructive = options.destructive || false;
        const confirmText = options.confirmText || 'Confirmar';
        const cancelText = options.cancelText || 'Cancelar';

        modalContent.innerHTML = `
            <div class="modal-header">
                <h3>${options.title || 'Confirmación'}</h3>
                <button class="modal-close" onclick="window.dentalApp.closeModal()">&times;</button>
            </div>
            <div class="modal-body">
                <div class="confirmation-content">
                    <div class="confirmation-icon ${isDestructive ? 'destructive' : ''}">
                        <i class="fas ${isDestructive ? 'fa-exclamation-triangle' : 'fa-question-circle'}"></i>
                    </div>
                    <p>${message}</p>
                    ${options.details ? `<p class="confirmation-details">${options.details}</p>` : ''}
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary" onclick="window.dentalApp.handleConfirmationCancel()">
                    ${cancelText}
                </button>
                <button class="btn-primary ${isDestructive ? 'btn-danger' : ''}" onclick="window.dentalApp.handleConfirmationConfirm()">
                    ${confirmText}
                </button>
            </div>
        `;

        // Guardar callbacks temporalmente
        this.pendingConfirmation = {
            onConfirm,
            onCancel,
            options
        };

        modal.classList.add('active');
    }

    // Manejar confirmación
    handleConfirmationConfirm() {
        if (this.pendingConfirmation?.onConfirm) {
            this.pendingConfirmation.onConfirm();
        }
        this.closeModal();
        this.pendingConfirmation = null;
    }

    // Manejar cancelación
    handleConfirmationCancel() {
        if (this.pendingConfirmation?.onCancel) {
            this.pendingConfirmation.onCancel();
        }
        this.closeModal();
        this.pendingConfirmation = null;
    }

    // Cerrar modal
    closeModal() {
        const modal = document.getElementById('modal-overlay');
        if (modal) {
            modal.classList.remove('active');
        }
    }

    // Obtener icono de notificación
    getNotificationIcon(type) {
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        return icons[type] || icons.info;
    }

    // Cargar sección específica
    loadSection(sectionName) {
        // Verificar autenticación primero
        if (!authManager.isAuthenticated()) {
            this.showNotification('Debe iniciar sesión para acceder al sistema', 'error');
            return;
        }

        // Verificar permisos
        if (sectionName === 'admin' && !authManager.hasRole('admin')) {
            this.showNotification('No tiene permisos para acceder a esta sección', 'error');
            return;
        }

        // Mostrar loading
        this.showLoading();

        // Ocultar todas las secciones
        const sections = document.querySelectorAll('.content-section');
        sections.forEach(section => {
            section.classList.remove('active');
        });

        // Mostrar sección seleccionada
        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        // Actualizar navegación activa
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
        });

        const activeItem = document.querySelector(`[data-section="${sectionName}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }

        // Cerrar sidebar en móvil después de navegar
        if (window.innerWidth <= 768) {
            this.closeSidebar();
        }

        // Cargar contenido de la sección
        setTimeout(() => {
            this.loadSectionContent(sectionName);
            this.currentSection = sectionName;
            this.hideLoading();
        }, 300);
    }

    // Mostrar loading
    showLoading() {
        const loadingOverlay = document.getElementById('loading-overlay');
        if (loadingOverlay) {
            loadingOverlay.classList.add('active');
        }
    }

    // Ocultar loading
    hideLoading() {
        const loadingOverlay = document.getElementById('loading-overlay');
        if (loadingOverlay) {
            loadingOverlay.classList.remove('active');
        }
    }

    // Cargar contenido de sección
    loadSectionContent(sectionName) {
        const section = document.getElementById(`${sectionName}-section`);
        if (!section || section.innerHTML.trim() !== '') {
            return; // Ya tiene contenido
        }

        switch (sectionName) {
            case 'dashboard':
                loadDashboard();
                break;
            case 'patients':
                loadPatientsSection();
                break;
            case 'appointments':
                loadAppointmentsSection();
                break;
            case 'inventory':
                loadInventorySection();
                break;
            case 'payments':
                loadPaymentsSection();
                break;
            case 'reports':
                loadReportsSection();
                break;
            case 'admin':
                loadAdminSection();
                break;
        }
    }

    // Obtener estadísticas generales
    async getGeneralStats() {
        try {
            const [patients, appointments, payments, inventory] = await Promise.all([
                PatientDB.getAll(),
                AppointmentDB.getAll(),
                PaymentDB.getAll(),
                InventoryDB.getAll()
            ]);

            return {
                totalPatients: patients.length,
                totalAppointments: appointments.length,
                totalPayments: payments.length,
                totalInventory: inventory.length,
                completedPayments: payments.filter(p => p.status === 'completed').length,
                scheduledAppointments: appointments.filter(a => a.status === 'scheduled').length,
                lowStockItems: inventory.filter(i => i.quantity <= i.min_stock).length
            };
        } catch (error) {
            console.error('Error al obtener estadísticas:', error);
            return null;
        }
    }

    // Exportar datos del sistema
    async exportSystemData() {
        try {
            const [patients, appointments, payments, inventory] = await Promise.all([
                PatientDB.getAll(),
                AppointmentDB.getAll(),
                PaymentDB.getAll(),
                InventoryDB.getAll()
            ]);

            const exportData = {
                patients: patients.map(p => ({
                    'Nombre': Utils.formatFullName(p.first_name, p.last_name),
                    'Teléfono': p.phone || '',
                    'Email': p.email || '',
                    'Fecha de Nacimiento': Utils.formatDate(p.birth_date),
                    'Género': p.gender || '',
                    'Dirección': p.address || '',
                    'Contacto de Emergencia': p.emergency_contact || '',
                    'Alergias': p.allergies || '',
                    'Seguro': p.insurance || '',
                    'Fecha de Registro': Utils.formatDate(p.created_at)
                })),
                appointments: appointments.map(a => ({
                    'Fecha': Utils.formatDate(a.appointment_date),
                    'Hora': Utils.formatTime(a.appointment_time),
                    'Paciente': a.patients ? Utils.formatFullName(a.patients.first_name, a.patients.last_name) : '',
                    'Tipo': a.appointment_type || '',
                    'Estado': APP_STATES.appointments[a.status] || a.status,
                    'Notas': a.notes || ''
                })),
                payments: payments.map(p => ({
                    'Fecha': Utils.formatDate(p.payment_date),
                    'Paciente': p.appointments?.patients ? Utils.formatFullName(p.appointments.patients.first_name, p.appointments.patients.last_name) : '',
                    'Monto': p.amount,
                    'Método': p.payment_method || '',
                    'Estado': APP_STATES.payments[p.status] || p.status,
                    'Recibo': p.receipt_number || ''
                })),
                inventory: inventory.map(i => ({
                    'Producto': i.name,
                    'Categoría': i.category || '',
                    'Cantidad': i.quantity,
                    'Stock Mínimo': i.min_stock,
                    'Proveedor': i.supplier || '',
                    'Estado': APP_STATES.inventory[i.quantity === 0 ? 'out' : i.quantity <= i.min_stock ? 'low' : 'available']
                }))
            };

            return exportData;
        } catch (error) {
            console.error('Error al exportar datos:', error);
            throw error;
        }
    }

    // Realizar respaldo del sistema
    async backupSystem() {
        try {
            const data = await this.exportSystemData();
            const backupData = {
                timestamp: new Date().toISOString(),
                version: APP_CONFIG.version,
                data: data
            };

            const filename = `backup_dental_${Utils.formatDate(new Date(), 'YYYY-MM-DD')}.json`;
            Utils.downloadFile(JSON.stringify(backupData, null, 2), filename, 'application/json');
            
            authManager.showNotification('Respaldo generado correctamente', 'success');
        } catch (error) {
            console.error('Error al generar respaldo:', error);
            authManager.showNotification('Error al generar respaldo', 'error');
        }
    }

    // Verificar salud del sistema
    async checkSystemHealth() {
        try {
            const stats = await this.getGeneralStats();
            const health = {
                database: true,
                patients: stats?.totalPatients > 0,
                appointments: stats?.totalAppointments > 0,
                payments: stats?.totalPayments > 0,
                inventory: stats?.totalInventory > 0
            };

            return {
                status: 'healthy',
                timestamp: new Date().toISOString(),
                stats: stats,
                health: health
            };
        } catch (error) {
            console.error('Error al verificar salud del sistema:', error);
            return {
                status: 'error',
                timestamp: new Date().toISOString(),
                error: error.message
            };
        }
    }
}

// Inicializar aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    // Crear instancia global de la aplicación
    window.dentalApp = new DentalManagementApp();
    
    // Configurar funciones globales de navegación
    window.navigateToSection = function(sectionName) {
        window.dentalApp.loadSection(sectionName);
    };

    // Configurar función de carga de contenido
    window.loadSectionContent = function(sectionName) {
        window.dentalApp.loadSectionContent(sectionName);
    };

    // Configurar formulario de login moderno
    setupModernLogin();
});

// Configurar formulario de login moderno
function setupModernLogin() {
    const loginForm = document.getElementById('login-form');
    const passwordToggle = document.querySelector('.password-toggle');
    const passwordInput = document.getElementById('password');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            if (!username || !password) {
                window.dentalApp.showNotification('Por favor complete todos los campos', 'warning');
                return;
            }

            try {
                // Mostrar loading
                const submitBtn = loginForm.querySelector('.btn-primary');
                const originalText = submitBtn.innerHTML;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Iniciando sesión...';
                submitBtn.disabled = true;

                // Realizar login usando AuthManager
                await authManager.login(username, password);
                
                // El AuthManager ya maneja la actualización de UI
                window.dentalApp.showNotification('¡Bienvenido!', 'success');
                
            } catch (error) {
                window.dentalApp.showNotification('Error al iniciar sesión: ' + error.message, 'error');
            } finally {
                // Restaurar botón
                const submitBtn = loginForm.querySelector('.btn-primary');
                if (submitBtn) {
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                }
            }
        });
    }

    // Toggle de contraseña
    if (passwordToggle && passwordInput) {
        passwordToggle.addEventListener('click', () => {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            
            const icon = passwordToggle.querySelector('i');
            icon.classList.toggle('fa-eye');
            icon.classList.toggle('fa-eye-slash');
        });
    }

    // Auto-focus en el primer campo
    const usernameInput = document.getElementById('username');
    if (usernameInput) {
        usernameInput.focus();
    }
}

// Funciones de utilidad global
window.showNotification = function(message, type = 'info') {
    if (window.dentalApp) {
        window.dentalApp.showNotification(message, type);
    } else {
        console.log(`[${type.toUpperCase()}] ${message}`);
    }
};

window.showModal = function(content, options = {}) {
    if (window.modalManager) {
        modalManager.show(content, options);
    }
};

window.closeModal = function() {
    if (window.modalManager) {
        modalManager.close();
    }
};

window.showConfirm = function(message, onConfirm, onCancel = null) {
    if (window.modalManager) {
        modalManager.confirm(message, onConfirm, onCancel);
    }
};

window.showInfo = function(title, message, onClose = null) {
    if (window.modalManager) {
        modalManager.info(title, message, onClose);
    }
};

window.showError = function(message) {
    window.showNotification(message, 'error');
};

window.showSuccess = function(message) {
    window.showNotification(message, 'success');
};

// Exportar aplicación
window.DentalManagementApp = DentalManagementApp;
