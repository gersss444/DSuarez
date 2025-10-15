/**
 * Componente Button mejorado para Dentis Suarez
 * Botón reutilizable con múltiples variantes y estados
 */

class Button {
    constructor(options = {}) {
        this.options = {
            text: 'Button',
            type: 'primary', // primary, secondary, success, warning, danger, info
            size: 'medium', // small, medium, large
            icon: null,
            iconPosition: 'left', // left, right
            disabled: false,
            loading: false,
            fullWidth: false,
            onClick: null,
            className: '',
            ...options
        };
    }

    /**
     * Renderizar botón
     * @returns {HTMLElement} - Elemento del botón
     */
    render() {
        const button = document.createElement('button');
        
        // Clases base
        const classes = [
            'btn',
            `btn-${this.options.type}`,
            `btn-${this.options.size}`,
            this.options.className
        ];

        if (this.options.fullWidth) classes.push('btn-full-width');
        if (this.options.loading) classes.push('btn-loading');
        if (this.options.disabled) classes.push('btn-disabled');

        button.className = classes.join(' ');
        button.disabled = this.options.disabled || this.options.loading;

        // Contenido del botón
        const content = this._createContent();
        button.innerHTML = content;

        // Event listeners
        if (this.options.onClick) {
            button.addEventListener('click', this.options.onClick);
        }

        return button;
    }

    /**
     * Crear contenido del botón
     * @returns {string} - HTML del contenido
     */
    _createContent() {
        const icon = this.options.icon ? `<i class="${this.options.icon}"></i>` : '';
        const text = this.options.text;
        const spinner = this.options.loading ? '<div class="btn-spinner"></div>' : '';

        if (this.options.iconPosition === 'right') {
            return `${text} ${icon} ${spinner}`;
        } else {
            return `${icon} ${text} ${spinner}`;
        }
    }

    /**
     * Crear botón con configuración rápida
     * @param {string} text - Texto del botón
     * @param {string} type - Tipo del botón
     * @param {Function} onClick - Función de click
     * @returns {HTMLElement} - Elemento del botón
     */
    static create(text, type = 'primary', onClick = null) {
        return new Button({ text, type, onClick }).render();
    }

    /**
     * Crear botón con icono
     * @param {string} icon - Icono del botón
     * @param {string} text - Texto del botón
     * @param {Function} onClick - Función de click
     * @returns {HTMLElement} - Elemento del botón
     */
    static createWithIcon(icon, text, onClick = null) {
        return new Button({ icon, text, onClick }).render();
    }

    /**
     * Crear botón de acción rápida
     * @param {string} icon - Icono del botón
     * @param {string} tooltip - Tooltip del botón
     * @param {Function} onClick - Función de click
     * @returns {HTMLElement} - Elemento del botón
     */
    static createAction(icon, tooltip, onClick = null) {
        const button = new Button({ 
            icon, 
            text: '', 
            size: 'small',
            onClick 
        }).render();
        
        button.title = tooltip;
        button.className += ' btn-action';
        
        return button;
    }
}

// Exportar para uso global
window.Button = Button;