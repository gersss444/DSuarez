/**
 * Sistema de autenticación mejorado para DentaFlow
 * Maneja login, logout, permisos y protección de rutas
 */

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.sessionTimeout = null;
        this.init();
    }

    init() {
        // Verificar si hay una sesión activa
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            try {
                this.currentUser = JSON.parse(savedUser);
                this.startSessionTimeout();
                this.updateUI();
            } catch (error) {
                console.error('Error al cargar usuario guardado:', error);
                this.logout();
            }
        }
    }

    /**
     * Realizar login con credenciales
     * @param {string} username - Nombre de usuario
     * @param {string} password - Contraseña
     * @returns {Promise<boolean>} - True si el login es exitoso
     */
    async login(username, password) {
        try {
            // Buscar usuario en las credenciales de prueba
            const user = Object.values(DEMO_USERS).find(u => 
                u.username === username && u.password === password
            );

            if (!user) {
                throw new Error('Credenciales inválidas');
            }

            // Simular autenticación exitosa
            this.currentUser = {
                id: user.username,
                username: user.username,
                role: user.role,
                name: user.name,
                loginTime: new Date().toISOString()
            };

            // Guardar en localStorage
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));

            // Iniciar timeout de sesión
            this.startSessionTimeout();

            // Actualizar UI
            this.updateUI();

            // Mostrar notificación
            this.showNotification('Inicio de sesión exitoso', 'success');

            return true;
        } catch (error) {
            console.error('Error en login:', error);
            this.showNotification('Error al iniciar sesión: ' + error.message, 'error');
            throw error;
        }
    }

    /**
     * Cerrar sesión del usuario
     */
    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        
        // Limpiar timeout
        if (this.sessionTimeout) {
            clearTimeout(this.sessionTimeout);
            this.sessionTimeout = null;
        }

        // Actualizar UI
        this.updateUI();

        // Mostrar notificación
        this.showNotification('Sesión cerrada correctamente', 'success');
    }

    /**
     * Verificar si el usuario está autenticado
     * @returns {boolean} - True si está autenticado
     */
    isAuthenticated() {
        return this.currentUser !== null;
    }

    /**
     * Obtener usuario actual
     * @returns {Object|null} - Datos del usuario actual
     */
    getCurrentUser() {
        return this.currentUser;
    }

    /**
     * Verificar permisos de rol
     * @param {string} requiredRole - Rol requerido
     * @returns {boolean} - True si tiene permisos
     */
    hasRole(requiredRole) {
        if (!this.currentUser) return false;
        
        const roleHierarchy = {
            'secretary': 1,
            'doctor': 2,
            'admin': 3
        };

        const userLevel = roleHierarchy[this.currentUser.role] || 0;
        const requiredLevel = roleHierarchy[requiredRole] || 0;

        return userLevel >= requiredLevel;
    }

    /**
     * Iniciar timeout de sesión
     */
    startSessionTimeout() {
        if (this.sessionTimeout) {
            clearTimeout(this.sessionTimeout);
        }

        this.sessionTimeout = setTimeout(() => {
            this.showNotification('Sesión expirada por inactividad', 'warning');
            this.logout();
        }, APP_CONFIG.timeout);
    }

    /**
     * Actualizar UI según el estado de autenticación
     */
    updateUI() {
        const loginScreen = document.getElementById('login-screen');
        const mainScreen = document.getElementById('main-screen');

        if (this.isAuthenticated()) {
            // Ocultar login y mostrar dashboard
            if (loginScreen) {
                loginScreen.style.display = 'none';
            }
            if (mainScreen) {
                mainScreen.style.display = 'block';
                mainScreen.classList.add('active');
            }

            // Actualizar información del usuario
            this.updateUserInfo();

            // Mostrar/ocultar elementos según el rol
            this.updateRoleBasedUI();
            
            // Cargar dashboard por defecto
            if (window.dentalApp) {
                window.dentalApp.loadSection('dashboard');
            }
        } else {
            // Mostrar login y ocultar dashboard
            if (loginScreen) {
                loginScreen.style.display = 'flex';
            }
            if (mainScreen) {
                mainScreen.style.display = 'none';
                mainScreen.classList.remove('active');
            }
        }
    }

    /**
     * Actualizar información del usuario en la UI
     */
    updateUserInfo() {
        const userRole = document.getElementById('user-role');
        const userName = document.getElementById('user-name');

        if (userRole) {
            userRole.textContent = USER_ROLES[this.currentUser.role];
        }
        if (userName) {
            userName.textContent = this.currentUser.name;
        }
    }

    /**
     * Actualizar UI según el rol del usuario
     */
    updateRoleBasedUI() {
        const adminElements = document.querySelectorAll('.admin-only');
        
        adminElements.forEach(element => {
            if (this.hasRole('admin')) {
                element.style.display = '';
            } else {
                element.style.display = 'none';
            }
        });
    }

    /**
     * Mostrar notificación
     * @param {string} message - Mensaje a mostrar
     * @param {string} type - Tipo de notificación
     */
    showNotification(message, type = 'info') {
        if (window.dentalApp && window.dentalApp.showNotification) {
            window.dentalApp.showNotification(message, type);
        } else {
            // Fallback si no hay aplicación principal
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }
}

// Exportar para uso global
window.AuthManager = AuthManager;

// Crear instancia global
window.authManager = new AuthManager();