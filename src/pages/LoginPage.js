/**
 * Página de Login para Dentis Suarez
 * Maneja la autenticación de usuarios
 */

class LoginPage {
    constructor() {
        this.form = null;
        this.init();
    }

    init() {
        this.createLoginForm();
        this.setupEventListeners();
    }

    /**
     * Crear formulario de login
     */
    createLoginForm() {
        const loginScreen = document.getElementById('login-screen');
        if (!loginScreen) return;

        // Crear formulario usando componentes
        const formContainer = loginScreen.querySelector('.form-container');
        if (formContainer) {
            formContainer.innerHTML = `
                <div class="form-header">
                    <h2>Bienvenido de vuelta</h2>
                    <p>Inicia sesión para acceder a tu panel de control</p>
                </div>

                <form id="login-form" class="modern-form">
                    <div class="form-group">
                        <label for="username">Usuario</label>
                        <div class="input-container">
                            <i class="fas fa-user input-icon"></i>
                            <input type="text" id="username" placeholder="Ingresa tu usuario" required>
                        </div>
                    </div>

                    <div class="form-group">
                        <label for="password">Contraseña</label>
                        <div class="input-container">
                            <i class="fas fa-lock input-icon"></i>
                            <input type="password" id="password" placeholder="Ingresa tu contraseña" required>
                            <button type="button" class="password-toggle">
                                <i class="fas fa-eye"></i>
                            </button>
                        </div>
                    </div>

                    <div class="form-options">
                        <label class="checkbox-container">
                            <input type="checkbox" id="remember-me">
                            <span class="checkmark"></span>
                            Recordarme
                        </label>
                        <a href="#" class="forgot-password">¿Olvidaste tu contraseña?</a>
                    </div>

                    <button type="submit" class="btn-primary">
                        <i class="fas fa-sign-in-alt"></i>
                        Iniciar Sesión
                    </button>
                </form>

                <div class="demo-credentials">
                    <div class="demo-header">
                        <i class="fas fa-info-circle"></i>
                        <span>Credenciales de Prueba</span>
                    </div>
                    <div class="demo-users">
                        <div class="demo-user">
                            <span class="user-role">Administrador</span>
                            <span class="user-credentials">admin / admin123</span>
                        </div>
                        <div class="demo-user">
                            <span class="user-role">Doctor</span>
                            <span class="user-credentials">doctor / doctor123</span>
                        </div>
                        <div class="demo-user">
                            <span class="user-role">Recepción</span>
                            <span class="user-credentials">recepcion / recepcion123</span>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    /**
     * Configurar event listeners
     */
    setupEventListeners() {
        // Formulario de login
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        // Toggle de contraseña
        const passwordToggle = document.querySelector('.password-toggle');
        if (passwordToggle) {
            passwordToggle.addEventListener('click', () => {
                this.togglePasswordVisibility();
            });
        }

        // Credenciales de demo
        const demoUsers = document.querySelectorAll('.demo-user');
        demoUsers.forEach(user => {
            user.addEventListener('click', () => {
                this.fillDemoCredentials(user);
            });
        });
    }

    /**
     * Manejar login
     */
    async handleLogin() {
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('remember-me').checked;

        if (!username || !password) {
            window.modalManager?.error('Error', 'Por favor, completa todos los campos');
            return;
        }

        try {
            // Mostrar loading
            window.modalManager?.loading('Iniciando sesión...');

            // Simular autenticación
            await this.authenticateUser(username, password, rememberMe);

            // Ocultar loading
            window.modalManager?.hideLoading();

            // Mostrar éxito
            window.modalManager?.success('Éxito', 'Inicio de sesión exitoso');

            // Cambiar a pantalla principal
            setTimeout(() => {
                this.showMainScreen();
            }, 1000);

        } catch (error) {
            window.modalManager?.hideLoading();
            window.modalManager?.error('Error', error.message);
        }
    }

    /**
     * Autenticar usuario
     * @param {string} username - Usuario
     * @param {string} password - Contraseña
     * @param {boolean} rememberMe - Recordar usuario
     */
    async authenticateUser(username, password, rememberMe) {
        // Simular delay de autenticación
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Verificar credenciales (simulado)
        const validCredentials = {
            'admin': 'admin123',
            'doctor': 'doctor123',
            'recepcion': 'recepcion123'
        };

        if (validCredentials[username] !== password) {
            throw new Error('Credenciales inválidas');
        }

        // Guardar sesión
        const user = {
            id: username,
            username,
            role: this.getUserRole(username),
            name: this.getUserName(username),
            loginTime: new Date().toISOString()
        };

        localStorage.setItem('currentUser', JSON.stringify(user));
        
        if (rememberMe) {
            localStorage.setItem('rememberUser', 'true');
        }
    }

    /**
     * Obtener rol del usuario
     * @param {string} username - Usuario
     * @returns {string} - Rol
     */
    getUserRole(username) {
        const roles = {
            'admin': 'Administrador',
            'doctor': 'Doctor',
            'recepcion': 'Recepción'
        };
        return roles[username] || 'Usuario';
    }

    /**
     * Obtener nombre del usuario
     * @param {string} username - Usuario
     * @returns {string} - Nombre
     */
    getUserName(username) {
        const names = {
            'admin': 'Administrador',
            'doctor': 'Dr. García',
            'recepcion': 'María López'
        };
        return names[username] || username;
    }

    /**
     * Toggle visibilidad de contraseña
     */
    togglePasswordVisibility() {
        const passwordInput = document.getElementById('password');
        const toggleButton = document.querySelector('.password-toggle i');

        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            toggleButton.className = 'fas fa-eye-slash';
        } else {
            passwordInput.type = 'password';
            toggleButton.className = 'fas fa-eye';
        }
    }

    /**
     * Llenar credenciales de demo
     * @param {HTMLElement} userElement - Elemento del usuario
     */
    fillDemoCredentials(userElement) {
        const credentials = userElement.querySelector('.user-credentials').textContent;
        const [username, password] = credentials.split(' / ');

        document.getElementById('username').value = username;
        document.getElementById('password').value = password;
    }

    /**
     * Mostrar pantalla principal
     */
    showMainScreen() {
        const loginScreen = document.getElementById('login-screen');
        const mainScreen = document.getElementById('main-screen');

        if (loginScreen && mainScreen) {
            loginScreen.style.display = 'none';
            mainScreen.style.display = 'block';
            mainScreen.classList.add('active');

            // Inicializar dashboard
            if (window.dashboardManager) {
                window.dashboardManager.init();
            }
        }
    }

    /**
     * Mostrar pantalla de login
     */
    showLoginScreen() {
        const loginScreen = document.getElementById('login-screen');
        const mainScreen = document.getElementById('main-screen');

        if (loginScreen && mainScreen) {
            mainScreen.style.display = 'none';
            mainScreen.classList.remove('active');
            loginScreen.style.display = 'flex';
        }
    }
}

// Exportar para uso global
window.LoginPage = LoginPage;

// Crear instancia global
window.loginPage = new LoginPage();