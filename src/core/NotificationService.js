/**
 * NotificationService Avanzado para Dentis Suarez
 * Sistema de notificaciones mejorado con múltiples tipos y acciones
 */

class NotificationService {
    constructor() {
        this.notifications = [];
        this.maxNotifications = 10;
        this.defaultDuration = 5000;
        this.container = null;
        this.soundEnabled = true;
        this.autoRemove = true;
        this.init();
    }

    init() {
        this.createContainer();
        this.setupEventListeners();
        this.loadSettings();
        console.log('🔔 NotificationService inicializado');
    }

    /**
     * Crear contenedor de notificaciones
     */
    createContainer() {
        this.container = document.createElement('div');
        this.container.id = 'notification-container';
        this.container.className = 'notification-container';
        this.container.innerHTML = `
            <style>
                .notification-container {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    z-index: 10000;
                    max-width: 400px;
                    pointer-events: none;
                }
                
                .notification {
                    background: white;
                    border-radius: 8px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                    margin-bottom: 10px;
                    padding: 16px;
                    pointer-events: auto;
                    transform: translateX(100%);
                    transition: transform 0.3s ease-in-out, opacity 0.3s ease-in-out;
                    border-left: 4px solid #007bff;
                    position: relative;
                    overflow: hidden;
                }
                
                .notification.show {
                    transform: translateX(0);
                    opacity: 1;
                }
                
                .notification.hide {
                    transform: translateX(100%);
                    opacity: 0;
                }
                
                .notification.success {
                    border-left-color: #28a745;
                }
                
                .notification.error {
                    border-left-color: #dc3545;
                }
                
                .notification.warning {
                    border-left-color: #ffc107;
                }
                
                .notification.info {
                    border-left-color: #17a2b8;
                }
                
                .notification-header {
                    display: flex;
                    align-items: center;
                    margin-bottom: 8px;
                }
                
                .notification-icon {
                    margin-right: 8px;
                    font-size: 18px;
                }
                
                .notification-title {
                    font-weight: 600;
                    font-size: 14px;
                    margin: 0;
                    flex: 1;
                }
                
                .notification-close {
                    background: none;
                    border: none;
                    font-size: 18px;
                    cursor: pointer;
                    color: #6c757d;
                    padding: 0;
                    width: 20px;
                    height: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .notification-close:hover {
                    color: #495057;
                }
                
                .notification-message {
                    font-size: 13px;
                    color: #495057;
                    margin-bottom: 12px;
                    line-height: 1.4;
                }
                
                .notification-actions {
                    display: flex;
                    gap: 8px;
                    flex-wrap: wrap;
                }
                
                .notification-action {
                    background: #007bff;
                    color: white;
                    border: none;
                    border-radius: 4px;
                    padding: 6px 12px;
                    font-size: 12px;
                    cursor: pointer;
                    transition: background-color 0.2s;
                }
                
                .notification-action:hover {
                    background: #0056b3;
                }
                
                .notification-action.secondary {
                    background: #6c757d;
                }
                
                .notification-action.secondary:hover {
                    background: #545b62;
                }
                
                .notification-progress {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    height: 3px;
                    background: rgba(0, 123, 255, 0.3);
                    transition: width linear;
                }
                
                .notification-progress.success {
                    background: rgba(40, 167, 69, 0.3);
                }
                
                .notification-progress.error {
                    background: rgba(220, 53, 69, 0.3);
                }
                
                .notification-progress.warning {
                    background: rgba(255, 193, 7, 0.3);
                }
                
                .notification-progress.info {
                    background: rgba(23, 162, 184, 0.3);
                }
                
                @media (max-width: 768px) {
                    .notification-container {
                        top: 10px;
                        right: 10px;
                        left: 10px;
                        max-width: none;
                    }
                }
            </style>
        `;
        
        document.body.appendChild(this.container);
    }

    /**
     * Configurar event listeners
     */
    setupEventListeners() {
        // Escuchar cambios en configuración
        if (window.stateManager) {
            window.stateManager.subscribe('ui.notifications', (notifications) => {
                this.updateSettings(notifications);
            });
        }
    }

    /**
     * Cargar configuración desde localStorage
     */
    loadSettings() {
        try {
            const settings = JSON.parse(localStorage.getItem('notification_settings') || '{}');
            this.soundEnabled = settings.soundEnabled !== false;
            this.autoRemove = settings.autoRemove !== false;
            this.defaultDuration = settings.defaultDuration || 5000;
        } catch (error) {
            console.warn('Error al cargar configuración de notificaciones:', error);
        }
    }

    /**
     * Guardar configuración
     */
    saveSettings() {
        try {
            const settings = {
                soundEnabled: this.soundEnabled,
                autoRemove: this.autoRemove,
                defaultDuration: this.defaultDuration
            };
            localStorage.setItem('notification_settings', JSON.stringify(settings));
        } catch (error) {
            console.warn('Error al guardar configuración de notificaciones:', error);
        }
    }

    /**
     * Mostrar notificación
     * @param {string} type - Tipo de notificación (success, error, warning, info)
     * @param {string} title - Título de la notificación
     * @param {string} message - Mensaje de la notificación
     * @param {Object} options - Opciones adicionales
     * @returns {string} - ID de la notificación
     */
    show(type, title, message, options = {}) {
        const {
            duration = this.defaultDuration,
            actions = [],
            persistent = false,
            sound = this.soundEnabled,
            priority = 'normal',
            data = {}
        } = options;

        const notification = {
            id: this.generateId(),
            type,
            title,
            message,
            duration: persistent ? 0 : duration,
            actions,
            persistent,
            sound,
            priority,
            data,
            timestamp: Date.now(),
            element: null
        };

        this.notifications.push(notification);
        this.renderNotification(notification);
        
        // Reproducir sonido si está habilitado
        if (sound) {
            this.playSound(type);
        }

        // Auto-remover si no es persistente
        if (!persistent && this.autoRemove && duration > 0) {
            setTimeout(() => {
                this.remove(notification.id);
            }, duration);
        }

        // Limitar número de notificaciones
        this.limitNotifications();

        // Actualizar estado global
        this.updateGlobalState();

        return notification.id;
    }

    /**
     * Mostrar notificación de éxito
     * @param {string} title - Título
     * @param {string} message - Mensaje
     * @param {Object} options - Opciones
     * @returns {string} - ID de la notificación
     */
    success(title, message, options = {}) {
        return this.show('success', title, message, {
            ...options,
            sound: options.sound !== false ? this.soundEnabled : false
        });
    }

    /**
     * Mostrar notificación de error
     * @param {string} title - Título
     * @param {string} message - Mensaje
     * @param {Object} options - Opciones
     * @returns {string} - ID de la notificación
     */
    error(title, message, options = {}) {
        return this.show('error', title, message, {
            ...options,
            persistent: true,
            duration: 10000,
            sound: options.sound !== false ? this.soundEnabled : false
        });
    }

    /**
     * Mostrar notificación de advertencia
     * @param {string} title - Título
     * @param {string} message - Mensaje
     * @param {Object} options - Opciones
     * @returns {string} - ID de la notificación
     */
    warning(title, message, options = {}) {
        return this.show('warning', title, message, {
            ...options,
            duration: 7000,
            sound: options.sound !== false ? this.soundEnabled : false
        });
    }

    /**
     * Mostrar notificación de información
     * @param {string} title - Título
     * @param {string} message - Mensaje
     * @param {Object} options - Opciones
     * @returns {string} - ID de la notificación
     */
    info(title, message, options = {}) {
        return this.show('info', title, message, options);
    }

    /**
     * Renderizar notificación en el DOM
     * @param {Object} notification - Objeto de notificación
     */
    renderNotification(notification) {
        const element = document.createElement('div');
        element.className = `notification ${notification.type}`;
        element.id = `notification-${notification.id}`;

        const icon = this.getIcon(notification.type);
        const actionsHtml = this.renderActions(notification.actions, notification.id);

        element.innerHTML = `
            <div class="notification-header">
                <span class="notification-icon">${icon}</span>
                <h4 class="notification-title">${this.escapeHtml(notification.title)}</h4>
                <button class="notification-close" onclick="window.notificationService.remove('${notification.id}')">
                    ×
                </button>
            </div>
            <div class="notification-message">${this.escapeHtml(notification.message)}</div>
            ${actionsHtml}
            ${notification.duration > 0 ? '<div class="notification-progress"></div>' : ''}
        `;

        this.container.appendChild(element);
        notification.element = element;

        // Animar entrada
        setTimeout(() => {
            element.classList.add('show');
        }, 10);

        // Iniciar barra de progreso
        if (notification.duration > 0) {
            const progressBar = element.querySelector('.notification-progress');
            if (progressBar) {
                progressBar.style.width = '100%';
                progressBar.style.transitionDuration = `${notification.duration}ms`;
            }
        }
    }

    /**
     * Renderizar acciones de la notificación
     * @param {Array} actions - Array de acciones
     * @param {string} notificationId - ID de la notificación
     * @returns {string} - HTML de las acciones
     */
    renderActions(actions, notificationId) {
        if (!actions || actions.length === 0) {
            return '';
        }

        const actionsHtml = actions.map(action => {
            const className = action.type === 'secondary' ? 'secondary' : '';
            return `
                <button class="notification-action ${className}" 
                        onclick="window.notificationService.executeAction('${notificationId}', '${action.id}')">
                    ${this.escapeHtml(action.text)}
                </button>
            `;
        }).join('');

        return `<div class="notification-actions">${actionsHtml}</div>`;
    }

    /**
     * Obtener icono según el tipo
     * @param {string} type - Tipo de notificación
     * @returns {string} - HTML del icono
     */
    getIcon(type) {
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        return icons[type] || 'ℹ️';
    }

    /**
     * Ejecutar acción de notificación
     * @param {string} notificationId - ID de la notificación
     * @param {string} actionId - ID de la acción
     */
    executeAction(notificationId, actionId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (!notification) return;

        const action = notification.actions.find(a => a.id === actionId);
        if (!action) return;

        try {
            if (action.callback) {
                action.callback(notification.data);
            }
            
            // Remover notificación después de ejecutar acción
            if (action.removeAfter) {
                this.remove(notificationId);
            }
        } catch (error) {
            console.error('Error al ejecutar acción de notificación:', error);
            this.error('Error', 'Error al ejecutar acción: ' + error.message);
        }
    }

    /**
     * Remover notificación
     * @param {string} id - ID de la notificación
     */
    remove(id) {
        const notification = this.notifications.find(n => n.id === id);
        if (!notification) return;

        if (notification.element) {
            notification.element.classList.add('hide');
            setTimeout(() => {
                if (notification.element && notification.element.parentNode) {
                    notification.element.parentNode.removeChild(notification.element);
                }
            }, 300);
        }

        this.notifications = this.notifications.filter(n => n.id !== id);
        this.updateGlobalState();
    }

    /**
     * Limpiar todas las notificaciones
     */
    clear() {
        this.notifications.forEach(notification => {
            this.remove(notification.id);
        });
    }

    /**
     * Limitar número de notificaciones
     */
    limitNotifications() {
        if (this.notifications.length > this.maxNotifications) {
            const toRemove = this.notifications.slice(0, this.notifications.length - this.maxNotifications);
            toRemove.forEach(notification => {
                this.remove(notification.id);
            });
        }
    }

    /**
     * Reproducir sonido según el tipo
     * @param {string} type - Tipo de notificación
     */
    playSound(type) {
        if (!this.soundEnabled) return;

        // Crear audio context para sonidos personalizados
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            // Frecuencias según el tipo
            const frequencies = {
                success: 800,
                error: 400,
                warning: 600,
                info: 500
            };

            oscillator.frequency.setValueAtTime(frequencies[type] || 500, audioContext.currentTime);
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.2);
        } catch (error) {
            console.warn('No se pudo reproducir sonido:', error);
        }
    }

    /**
     * Actualizar estado global
     */
    updateGlobalState() {
        if (window.stateManager) {
            window.stateManager.setState('ui.notifications', this.notifications.map(n => ({
                id: n.id,
                type: n.type,
                title: n.title,
                timestamp: n.timestamp
            })));
        }
    }

    /**
     * Actualizar configuración
     * @param {Object} settings - Nueva configuración
     */
    updateSettings(settings) {
        if (settings.soundEnabled !== undefined) {
            this.soundEnabled = settings.soundEnabled;
        }
        if (settings.autoRemove !== undefined) {
            this.autoRemove = settings.autoRemove;
        }
        if (settings.defaultDuration !== undefined) {
            this.defaultDuration = settings.defaultDuration;
        }
        this.saveSettings();
    }

    /**
     * Obtener notificaciones activas
     * @returns {Array} - Array de notificaciones
     */
    getActiveNotifications() {
        return [...this.notifications];
    }

    /**
     * Obtener estadísticas
     * @returns {Object} - Estadísticas de notificaciones
     */
    getStats() {
        const now = Date.now();
        const last24Hours = now - (24 * 60 * 60 * 1000);
        
        const recent = this.notifications.filter(n => n.timestamp > last24Hours);
        
        return {
            total: this.notifications.length,
            active: this.notifications.length,
            last24Hours: recent.length,
            byType: {
                success: recent.filter(n => n.type === 'success').length,
                error: recent.filter(n => n.type === 'error').length,
                warning: recent.filter(n => n.type === 'warning').length,
                info: recent.filter(n => n.type === 'info').length
            }
        };
    }

    /**
     * Escapar HTML
     * @param {string} text - Texto a escapar
     * @returns {string} - Texto escapado
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Generar ID único
     * @returns {string} - ID único
     */
    generateId() {
        return `notif_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    }

    /**
     * Destruir servicio
     */
    destroy() {
        this.clear();
        if (this.container && this.container.parentNode) {
            this.container.parentNode.removeChild(this.container);
        }
    }
}

// Crear instancia global
window.notificationService = new NotificationService();

// Exportar para uso global
window.NotificationService = NotificationService;

console.log('🔔 NotificationService cargado y listo');
