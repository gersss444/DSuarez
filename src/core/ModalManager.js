/**
 * Sistema de Modals mejorado para Dentis Suarez
 * Maneja modals con animaciones suaves, mejor UX y diseño moderno
 */

class ModalManager {
    constructor() {
        this.activeModal = null;
        this.modalHistory = [];
        this.animationDuration = 300;
        this.init();
    }

    init() {
        this.createModalContainer();
        this.setupEventListeners();
        this.addCustomStyles();
    }

    /**
     * Agregar estilos CSS personalizados para animaciones mejoradas
     */
    addCustomStyles() {
        if (document.getElementById('modal-manager-styles')) return;

        const styles = `
            <style id="modal-manager-styles">
                /* Animaciones mejoradas para modals */
                .modal-overlay {
                    opacity: 0;
                    visibility: hidden;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .modal-overlay.active {
                    opacity: 1;
                    visibility: visible;
                }

                .modal-content {
                    transform: scale(0.9) translateY(20px);
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .modal-overlay.active .modal-content {
                    transform: scale(1) translateY(0);
                }

                /* Animaciones específicas */
                .modal-content.fadeIn {
                    animation: modalFadeIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .modal-content.slideIn {
                    animation: modalSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .modal-content.zoomIn {
                    animation: modalZoomIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .modal-content.slideUp {
                    animation: modalSlideUp 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .modal-content.bounceIn {
                    animation: modalBounceIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
                }

                /* Keyframes para animaciones */
                @keyframes modalFadeIn {
                    from {
                        opacity: 0;
                        transform: scale(0.95);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1);
                    }
                }

                @keyframes modalSlideIn {
                    from {
                        opacity: 0;
                        transform: translateX(-100px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }

                @keyframes modalZoomIn {
                    from {
                        opacity: 0;
                        transform: scale(0.3);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1);
                    }
                }

                @keyframes modalSlideUp {
                    from {
                        opacity: 0;
                        transform: translateY(50px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes modalBounceIn {
                    0% {
                        opacity: 0;
                        transform: scale(0.3);
                    }
                    50% {
                        opacity: 1;
                        transform: scale(1.05);
                    }
                    70% {
                        transform: scale(0.9);
                    }
                    100% {
                        opacity: 1;
                        transform: scale(1);
                    }
                }

                /* Animación de salida */
                .modal-overlay.closing .modal-content {
                    animation: modalFadeOut 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                }

                @keyframes modalFadeOut {
                    from {
                        opacity: 1;
                        transform: scale(1);
                    }
                    to {
                        opacity: 0;
                        transform: scale(0.95);
                    }
                }

                /* Tamaños de modal mejorados */
                .modal-content.small {
                    max-width: 400px;
                    width: 90vw;
                }

                .modal-content.medium {
                    max-width: 600px;
                    width: 90vw;
                }

                .modal-content.large {
                    max-width: 800px;
                    width: 90vw;
                }

                .modal-content.fullscreen {
                    max-width: 95vw;
                    max-height: 95vh;
                    width: 95vw;
                    height: 95vh;
                }

                /* Mejoras visuales */
                .modal-content {
                    border-radius: 16px;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    backdrop-filter: blur(10px);
                }

                /* Efectos de glassmorphism */
                .modal-content.glass {
                    background: rgba(255, 255, 255, 0.95);
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255, 255, 255, 0.2);
                }

                /* Animaciones para elementos internos */
                .modal-content .modal-header,
                .modal-content .modal-body,
                .modal-content .modal-footer {
                    animation: slideInUp 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                }

                .modal-content .modal-header {
                    animation-delay: 0.1s;
                }

                .modal-content .modal-body {
                    animation-delay: 0.2s;
                }

                .modal-content .modal-footer {
                    animation-delay: 0.3s;
                }

                @keyframes slideInUp {
                    from {
                        opacity: 0;
                        transform: translateY(20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                /* Efectos de hover mejorados */
                .modal-close {
                    transition: all 0.2s ease;
                }

                .modal-close:hover {
                    transform: scale(1.1);
                    background: rgba(0, 0, 0, 0.1);
                }

                /* Botones con efectos mejorados */
                .modal-footer .btn-primary,
                .modal-footer .btn-secondary {
                    transition: all 0.2s ease;
                    position: relative;
                    overflow: hidden;
                }

                .modal-footer .btn-primary:hover,
                .modal-footer .btn-secondary:hover {
                    transform: translateY(-1px);
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                }

                .modal-footer .btn-primary:active,
                .modal-footer .btn-secondary:active {
                    transform: translateY(0);
                }

                /* Efecto ripple en botones */
                .modal-footer .btn-primary::after,
                .modal-footer .btn-secondary::after {
                    content: '';
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    width: 0;
                    height: 0;
                    border-radius: 50%;
                    background: rgba(255, 255, 255, 0.3);
                    transform: translate(-50%, -50%);
                    transition: width 0.6s, height 0.6s;
                }

                .modal-footer .btn-primary:active::after,
                .modal-footer .btn-secondary:active::after {
                    width: 300px;
                    height: 300px;
                }

                /* Responsive mejorado */
                @media (max-width: 768px) {
                    .modal-content {
                        margin: 1rem;
                        max-width: calc(100vw - 2rem);
                        max-height: calc(100vh - 2rem);
                    }
                }

                @media (max-width: 480px) {
                    .modal-content {
                        margin: 0.5rem;
                        max-width: calc(100vw - 1rem);
                        max-height: calc(100vh - 1rem);
                        border-radius: 12px;
                    }
                }
            </style>
        `;
        document.head.insertAdjacentHTML('beforeend', styles);
    }

    /**
     * Crear contenedor de modal si no existe
     */
    createModalContainer() {
        if (!document.getElementById('modal-overlay')) {
            const modalHTML = `
                <div id="modal-overlay" class="modal-overlay">
                    <div id="modal-content" class="modal-content">
                        <!-- El contenido del modal se inserta aquí dinámicamente -->
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHTML);
        }
    }

    /**
     * Configurar event listeners
     */
    setupEventListeners() {
        // Cerrar modal al hacer clic en overlay
        document.addEventListener('click', (e) => {
            if (e.target.id === 'modal-overlay') {
                this.close();
            }
        });

        // Cerrar modal con tecla Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.activeModal) {
                this.close();
            }
        });

        // Manejar botones de cerrar
        document.addEventListener('click', (e) => {
            if (e.target.matches('.modal-close, .btn-close')) {
                this.close();
            }
        });
    }

    /**
     * Mostrar modal con animaciones mejoradas
     * @param {string|HTMLElement} content - Contenido del modal
     * @param {Object} options - Opciones del modal
     */
    show(content, options = {}) {
        const modal = document.getElementById('modal-overlay');
        const modalContent = document.getElementById('modal-content');
        
        if (!modal || !modalContent) return;

        // Configuración por defecto mejorada
        const config = {
            closable: true,
            size: 'medium', // small, medium, large, fullscreen
            animation: 'fadeIn', // fadeIn, slideIn, zoomIn, slideUp, bounceIn
            backdrop: true,
            glass: false, // Efecto glassmorphism
            autoFocus: true,
            preventScroll: true,
            ...options
        };

        // Guardar modal anterior en historial
        if (this.activeModal) {
            this.modalHistory.push({
                content: this.activeModal.content,
                options: this.activeModal.options
            });
        }

        // Aplicar clases CSS
        const classes = ['modal-content', config.size, config.animation];
        if (config.glass) classes.push('glass');
        
        modalContent.className = classes.join(' ');
        
        // Insertar contenido
        if (typeof content === 'string') {
            modalContent.innerHTML = content;
        } else if (content instanceof HTMLElement) {
            modalContent.innerHTML = '';
            modalContent.appendChild(content);
        }

        // Prevenir scroll del body
        if (config.preventScroll) {
            document.body.style.overflow = 'hidden';
        }

        // Mostrar modal con animación mejorada
        requestAnimationFrame(() => {
            modal.classList.add('active');
            this.activeModal = { content, options: config };

            // Focus automático mejorado
            if (config.autoFocus) {
                setTimeout(() => {
                    const focusableElement = modalContent.querySelector(
                        'input:not([disabled]), button:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                    );
                    if (focusableElement) {
                        focusableElement.focus();
                    }
                }, 150);
            }

            // Agregar efecto de entrada escalonado a elementos internos
            this.animateInternalElements(modalContent);
        });
    }

    /**
     * Animar elementos internos del modal con efecto escalonado
     * @param {HTMLElement} modalContent - Contenido del modal
     */
    animateInternalElements(modalContent) {
        const elements = modalContent.querySelectorAll('.modal-header, .modal-body, .modal-footer');
        elements.forEach((element, index) => {
            element.style.opacity = '0';
            element.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                element.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
                element.style.opacity = '1';
                element.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }

    /**
     * Cerrar modal con animación mejorada
     */
    close() {
        const modal = document.getElementById('modal-overlay');
        if (!modal || !modal.classList.contains('active')) return;

        // Restaurar scroll del body
        document.body.style.overflow = '';

        // Animación de salida mejorada
        modal.classList.add('closing');
        
        setTimeout(() => {
            modal.classList.remove('active', 'closing');
            this.activeModal = null;
            
            // Restaurar modal anterior si existe
            if (this.modalHistory.length > 0) {
                const previousModal = this.modalHistory.pop();
                this.show(previousModal.content, previousModal.options);
            }
        }, this.animationDuration);
    }

    /**
     * Mostrar modal de confirmación mejorado
     * @param {string} message - Mensaje de confirmación
     * @param {Function} onConfirm - Función a ejecutar al confirmar
     * @param {Function} onCancel - Función a ejecutar al cancelar
     * @param {Object} options - Opciones adicionales
     */
    confirm(message, onConfirm = null, onCancel = null, options = {}) {
        const config = {
            title: 'Confirmación',
            confirmText: 'Confirmar',
            cancelText: 'Cancelar',
            type: 'warning', // info, warning, danger, success
            icon: null, // Icono personalizado
            ...options
        };

        const iconConfig = {
            info: { class: 'fas fa-info-circle', color: '#3b82f6' },
            warning: { class: 'fas fa-exclamation-triangle', color: '#f59e0b' },
            danger: { class: 'fas fa-times-circle', color: '#ef4444' },
            success: { class: 'fas fa-check-circle', color: '#10b981' }
        };

        const icon = iconConfig[config.type] || iconConfig.warning;
        const iconClass = config.icon || icon.class;

        const content = `
            <div class="modal-header">
                <h3>${config.title}</h3>
                <button class="modal-close" aria-label="Cerrar">&times;</button>
            </div>
            <div class="modal-body">
                <div class="confirmation-content">
                    <div class="confirmation-icon ${config.type}" style="color: ${icon.color}">
                        <i class="${iconClass}"></i>
                    </div>
                    <p>${message}</p>
                    ${config.details ? `<p class="confirmation-details">${config.details}</p>` : ''}
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary" data-action="cancel">
                    <i class="fas fa-times"></i>
                    ${config.cancelText}
                </button>
                <button class="btn-primary ${config.type === 'danger' ? 'btn-danger' : ''}" data-action="confirm">
                    <i class="fas fa-check"></i>
                    ${config.confirmText}
                </button>
            </div>
        `;

        this.show(content, { 
            size: 'small', 
            animation: 'zoomIn',
            glass: true
        });

        // Agregar event listeners mejorados
        const modalContent = document.getElementById('modal-content');
        const handleAction = (action) => {
            if (action === 'confirm' && onConfirm) {
                onConfirm();
            } else if (action === 'cancel' && onCancel) {
                onCancel();
            }
            this.close();
        };

        modalContent.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'confirm') {
                handleAction('confirm');
            } else if (e.target.dataset.action === 'cancel') {
                handleAction('cancel');
            }
        });

        // Manejar teclas
        const handleKeydown = (e) => {
            if (e.key === 'Enter') {
                handleAction('confirm');
            } else if (e.key === 'Escape') {
                handleAction('cancel');
            }
        };

        document.addEventListener('keydown', handleKeydown);
        
        // Limpiar listener cuando se cierre el modal
        const originalClose = this.close.bind(this);
        this.close = () => {
            document.removeEventListener('keydown', handleKeydown);
            this.close = originalClose;
            originalClose();
        };
    }

    /**
     * Mostrar modal de información mejorado
     * @param {string} title - Título del modal
     * @param {string} message - Mensaje a mostrar
     * @param {Function} onClose - Función a ejecutar al cerrar
     * @param {Object} options - Opciones adicionales
     */
    info(title, message, onClose = null, options = {}) {
        const config = {
            icon: 'fas fa-info-circle',
            buttonText: 'Entendido',
            ...options
        };

        const content = `
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="modal-close" aria-label="Cerrar">&times;</button>
            </div>
            <div class="modal-body">
                <div class="info-content">
                    <div class="info-icon" style="color: #3b82f6">
                        <i class="${config.icon}"></i>
                    </div>
                    <p>${message}</p>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-primary" data-action="close">
                    <i class="fas fa-check"></i>
                    ${config.buttonText}
                </button>
            </div>
        `;

        this.show(content, { 
            size: 'small', 
            animation: 'slideUp',
            glass: true
        });

        // Agregar event listener
        const modalContent = document.getElementById('modal-content');
        modalContent.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'close') {
                if (onClose) onClose();
                this.close();
            }
        });
    }

    /**
     * Mostrar modal de éxito
     * @param {string} title - Título del modal
     * @param {string} message - Mensaje a mostrar
     * @param {Function} onClose - Función a ejecutar al cerrar
     */
    success(title, message, onClose = null) {
        const content = `
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="modal-close" aria-label="Cerrar">&times;</button>
            </div>
            <div class="modal-body">
                <div class="success-content">
                    <div class="success-icon" style="color: #10b981">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <p>${message}</p>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-primary" data-action="close">
                    <i class="fas fa-check"></i>
                    Continuar
                </button>
            </div>
        `;

        this.show(content, { 
            size: 'small', 
            animation: 'bounceIn',
            glass: true
        });

        const modalContent = document.getElementById('modal-content');
        modalContent.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'close') {
                if (onClose) onClose();
                this.close();
            }
        });
    }

    /**
     * Mostrar modal de error
     * @param {string} title - Título del modal
     * @param {string} message - Mensaje a mostrar
     * @param {Function} onClose - Función a ejecutar al cerrar
     */
    error(title, message, onClose = null) {
        const content = `
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="modal-close" aria-label="Cerrar">&times;</button>
            </div>
            <div class="modal-body">
                <div class="error-content">
                    <div class="error-icon" style="color: #ef4444">
                        <i class="fas fa-exclamation-circle"></i>
                    </div>
                    <p>${message}</p>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn-primary" data-action="close">
                    <i class="fas fa-times"></i>
                    Entendido
                </button>
            </div>
        `;

        this.show(content, { 
            size: 'small', 
            animation: 'zoomIn',
            glass: true
        });

        const modalContent = document.getElementById('modal-content');
        modalContent.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'close') {
                if (onClose) onClose();
                this.close();
            }
        });
    }

    /**
     * Mostrar modal de formulario mejorado
     * @param {string} title - Título del modal
     * @param {string} formHTML - HTML del formulario
     * @param {Function} onSubmit - Función a ejecutar al enviar
     * @param {Object} options - Opciones adicionales
     */
    form(title, formHTML, onSubmit = null, options = {}) {
        const config = {
            submitText: 'Guardar',
            cancelText: 'Cancelar',
            size: 'medium',
            animation: 'slideIn',
            validate: true,
            ...options
        };

        const content = `
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="modal-close" aria-label="Cerrar">&times;</button>
            </div>
            <div class="modal-body">
                <form class="modal-form" data-form="true" novalidate>
                    ${formHTML}
                </form>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn-secondary" data-action="cancel">
                    <i class="fas fa-times"></i>
                    ${config.cancelText}
                </button>
                <button type="submit" class="btn-primary" data-action="submit">
                    <i class="fas fa-save"></i>
                    ${config.submitText}
                </button>
            </div>
        `;

        this.show(content, { 
            size: config.size, 
            animation: config.animation,
            glass: true
        });

        // Agregar event listeners mejorados
        const modalContent = document.getElementById('modal-content');
        const form = modalContent.querySelector('[data-form]');
        
        modalContent.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'cancel') {
                this.close();
            }
        });

        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                
                if (config.validate && !this.validateForm(form)) {
                    return;
                }
                
                if (onSubmit) {
                    const formData = new FormData(form);
                    const data = Object.fromEntries(formData);
                    onSubmit(data, formData);
                }
                this.close();
            });
        }
    }

    /**
     * Validar formulario
     * @param {HTMLFormElement} form - Formulario a validar
     * @returns {boolean} - True si es válido
     */
    validateForm(form) {
        const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
        let isValid = true;

        inputs.forEach(input => {
            if (!input.value.trim()) {
                input.classList.add('error');
                isValid = false;
            } else {
                input.classList.remove('error');
            }
        });

        return isValid;
    }

    /**
     * Mostrar modal de carga mejorado
     * @param {string} message - Mensaje de carga
     * @param {Object} options - Opciones adicionales
     */
    loading(message = 'Cargando...', options = {}) {
        const config = {
            showProgress: false,
            progress: 0,
            ...options
        };

        const progressBar = config.showProgress ? `
            <div class="progress-container">
                <div class="progress-bar" style="width: ${config.progress}%"></div>
            </div>
        ` : '';

        const content = `
            <div class="modal-body loading-modal">
                <div class="loading-spinner">
                    <div class="spinner"></div>
                    <p>${message}</p>
                    ${progressBar}
                </div>
            </div>
        `;

        this.show(content, { 
            size: 'small', 
            animation: 'fadeIn',
            closable: false,
            backdrop: true,
            glass: true
        });
    }

    /**
     * Actualizar progreso del modal de carga
     * @param {number} progress - Progreso (0-100)
     * @param {string} message - Mensaje opcional
     */
    updateProgress(progress, message = null) {
        const progressBar = document.querySelector('.progress-bar');
        const messageElement = document.querySelector('.loading-modal p');
        
        if (progressBar) {
            progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
        }
        
        if (message && messageElement) {
            messageElement.textContent = message;
        }
    }

    /**
     * Cerrar modal de carga
     */
    hideLoading() {
        if (this.activeModal && this.activeModal.content.includes('loading-modal')) {
            this.close();
        }
    }

    /**
     * Mostrar modal personalizado con opciones avanzadas
     * @param {Object} config - Configuración del modal
     */
    custom(config) {
        const {
            title,
            content,
            size = 'medium',
            animation = 'fadeIn',
            closable = true,
            glass = false,
            buttons = [],
            onClose = null
        } = config;

        const buttonsHTML = buttons.map(btn => `
            <button class="${btn.class || 'btn-secondary'}" data-action="${btn.action}">
                ${btn.icon ? `<i class="${btn.icon}"></i>` : ''}
                ${btn.text}
            </button>
        `).join('');

        const modalContent = `
            <div class="modal-header">
                <h3>${title}</h3>
                ${closable ? '<button class="modal-close" aria-label="Cerrar">&times;</button>' : ''}
            </div>
            <div class="modal-body">
                ${content}
            </div>
            ${buttons.length > 0 ? `
                <div class="modal-footer">
                    ${buttonsHTML}
                </div>
            ` : ''}
        `;

        this.show(modalContent, { size, animation, closable, glass });

        // Agregar event listeners para botones
        const modalElement = document.getElementById('modal-content');
        modalElement.addEventListener('click', (e) => {
            const action = e.target.dataset.action;
            if (action) {
                const button = buttons.find(btn => btn.action === action);
                if (button && button.handler) {
                    button.handler();
                }
                if (action === 'close' && onClose) {
                    onClose();
                }
                this.close();
            }
        });
    }

    /**
     * Mostrar modal de selección múltiple
     * @param {string} title - Título del modal
     * @param {Array} options - Opciones disponibles
     * @param {Function} onConfirm - Función a ejecutar al confirmar
     * @param {Object} config - Configuración adicional
     */
    multiSelect(title, options, onConfirm, config = {}) {
        const {
            selected = [],
            maxSelections = null,
            searchable = true,
            ...restConfig
        } = config;

        const optionsHTML = options.map(option => `
            <label class="multi-select-option">
                <input type="checkbox" value="${option.value}" ${selected.includes(option.value) ? 'checked' : ''}>
                <span class="option-label">${option.label}</span>
                ${option.description ? `<span class="option-description">${option.description}</span>` : ''}
            </label>
        `).join('');

        const content = `
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="modal-close" aria-label="Cerrar">&times;</button>
            </div>
            <div class="modal-body">
                ${searchable ? `
                    <div class="search-container">
                        <input type="text" class="search-input" placeholder="Buscar opciones...">
                    </div>
                ` : ''}
                <div class="multi-select-options">
                    ${optionsHTML}
                </div>
                ${maxSelections ? `<p class="selection-limit">Máximo ${maxSelections} selecciones</p>` : ''}
            </div>
            <div class="modal-footer">
                <button class="btn-secondary" data-action="cancel">
                    <i class="fas fa-times"></i>
                    Cancelar
                </button>
                <button class="btn-primary" data-action="confirm">
                    <i class="fas fa-check"></i>
                    Confirmar
                </button>
            </div>
        `;

        this.show(content, { size: 'medium', animation: 'slideIn', glass: true });

        const modalElement = document.getElementById('modal-content');
        
        // Funcionalidad de búsqueda
        if (searchable) {
            const searchInput = modalElement.querySelector('.search-input');
            const optionsContainer = modalElement.querySelector('.multi-select-options');
            
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.toLowerCase();
                const options = optionsContainer.querySelectorAll('.multi-select-option');
                
                options.forEach(option => {
                    const label = option.querySelector('.option-label').textContent.toLowerCase();
                    option.style.display = label.includes(query) ? 'block' : 'none';
                });
            });
        }

        // Manejar selecciones
        modalElement.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox') {
                const checkedBoxes = modalElement.querySelectorAll('input[type="checkbox"]:checked');
                
                if (maxSelections && checkedBoxes.length > maxSelections) {
                    e.target.checked = false;
                    this.info('Límite alcanzado', `Solo puedes seleccionar ${maxSelections} opciones.`);
                }
            }
        });

        modalElement.addEventListener('click', (e) => {
            if (e.target.dataset.action === 'confirm') {
                const selectedValues = Array.from(modalElement.querySelectorAll('input[type="checkbox"]:checked'))
                    .map(input => input.value);
                onConfirm(selectedValues);
                this.close();
            } else if (e.target.dataset.action === 'cancel') {
                this.close();
            }
        });
    }

    /**
     * Limpiar historial de modals
     */
    clearHistory() {
        this.modalHistory = [];
    }

    /**
     * Verificar si hay un modal activo
     * @returns {boolean} - True si hay un modal activo
     */
    isActive() {
        return this.activeModal !== null;
    }

    /**
     * Obtener información del modal activo
     * @returns {Object|null} - Información del modal activo
     */
    getActiveModal() {
        return this.activeModal;
    }

    /**
     * Cambiar el tamaño del modal activo
     * @param {string} size - Nuevo tamaño (small, medium, large, fullscreen)
     */
    resize(size) {
        const modalContent = document.getElementById('modal-content');
        if (modalContent) {
            modalContent.className = modalContent.className.replace(/small|medium|large|fullscreen/g, size);
        }
    }

    /**
     * Agregar clase CSS al modal activo
     * @param {string} className - Clase a agregar
     */
    addClass(className) {
        const modalContent = document.getElementById('modal-content');
        if (modalContent) {
            modalContent.classList.add(className);
        }
    }

    /**
     * Remover clase CSS del modal activo
     * @param {string} className - Clase a remover
     */
    removeClass(className) {
        const modalContent = document.getElementById('modal-content');
        if (modalContent) {
            modalContent.classList.remove(className);
        }
    }

    /**
     * Destruir el ModalManager y limpiar recursos
     */
    destroy() {
        this.clearHistory();
        this.close();
        
        const modal = document.getElementById('modal-overlay');
        if (modal) {
            modal.remove();
        }
        
        const styles = document.getElementById('modal-manager-styles');
        if (styles) {
            styles.remove();
        }
    }
}

// Crear instancia global
window.modalManager = new ModalManager();

// Exportar para uso global
window.ModalManager = ModalManager;
