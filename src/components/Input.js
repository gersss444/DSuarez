/**
 * Componente Input para Dentis Suarez
 * Campo de entrada reutilizable con validación
 */

class Input {
    constructor(options = {}) {
        this.options = {
            type: 'text', // text, email, password, number, tel, url, search
            placeholder: '',
            value: '',
            label: '',
            required: false,
            disabled: false,
            readonly: false,
            icon: null,
            iconPosition: 'left', // left, right
            error: '',
            success: '',
            help: '',
            className: '',
            onChange: null,
            onFocus: null,
            onBlur: null,
            ...options
        };
    }

    /**
     * Renderizar input
     * @returns {HTMLElement} - Elemento del input
     */
    render() {
        const container = document.createElement('div');
        container.className = `input-container ${this.options.className}`;

        // Label
        if (this.options.label) {
            const label = document.createElement('label');
            label.textContent = this.options.label;
            if (this.options.required) {
                label.innerHTML += ' <span class="required">*</span>';
            }
            container.appendChild(label);
        }

        // Input wrapper
        const inputWrapper = document.createElement('div');
        inputWrapper.className = 'input-wrapper';

        // Icono izquierdo
        if (this.options.icon && this.options.iconPosition === 'left') {
            const icon = document.createElement('i');
            icon.className = `input-icon input-icon-left ${this.options.icon}`;
            inputWrapper.appendChild(icon);
        }

        // Input
        const input = document.createElement('input');
        input.type = this.options.type;
        input.placeholder = this.options.placeholder;
        input.value = this.options.value;
        input.required = this.options.required;
        input.disabled = this.options.disabled;
        input.readOnly = this.options.readonly;

        if (this.options.icon) {
            input.className = 'input-with-icon';
        }

        inputWrapper.appendChild(input);

        // Icono derecho
        if (this.options.icon && this.options.iconPosition === 'right') {
            const icon = document.createElement('i');
            icon.className = `input-icon input-icon-right ${this.options.icon}`;
            inputWrapper.appendChild(icon);
        }

        container.appendChild(inputWrapper);

        // Mensajes de ayuda, error y éxito
        if (this.options.help) {
            const help = document.createElement('div');
            help.className = 'input-help';
            help.textContent = this.options.help;
            container.appendChild(help);
        }

        if (this.options.error) {
            const error = document.createElement('div');
            error.className = 'input-error';
            error.textContent = this.options.error;
            container.appendChild(error);
        }

        if (this.options.success) {
            const success = document.createElement('div');
            success.className = 'input-success';
            success.textContent = this.options.success;
            container.appendChild(success);
        }

        // Event listeners
        if (this.options.onChange) {
            input.addEventListener('input', this.options.onChange);
        }
        if (this.options.onFocus) {
            input.addEventListener('focus', this.options.onFocus);
        }
        if (this.options.onBlur) {
            input.addEventListener('blur', this.options.onBlur);
        }

        return container;
    }

    /**
     * Crear input simple
     * @param {string} type - Tipo del input
     * @param {string} placeholder - Placeholder
     * @param {string} label - Label
     * @returns {HTMLElement} - Elemento del input
     */
    static create(type, placeholder, label = '') {
        return new Input({ type, placeholder, label }).render();
    }

    /**
     * Crear input con icono
     * @param {string} type - Tipo del input
     * @param {string} icon - Icono
     * @param {string} placeholder - Placeholder
     * @param {string} label - Label
     * @returns {HTMLElement} - Elemento del input
     */
    static createWithIcon(type, icon, placeholder, label = '') {
        return new Input({ type, icon, placeholder, label }).render();
    }

    /**
     * Crear input de búsqueda
     * @param {string} placeholder - Placeholder
     * @param {Function} onSearch - Función de búsqueda
     * @returns {HTMLElement} - Elemento del input
     */
    static createSearch(placeholder = 'Buscar...', onSearch = null) {
        return new Input({
            type: 'search',
            icon: 'fas fa-search',
            placeholder,
            onChange: onSearch
        }).render();
    }

    /**
     * Crear input de contraseña
     * @param {string} placeholder - Placeholder
     * @param {string} label - Label
     * @returns {HTMLElement} - Elemento del input
     */
    static createPassword(placeholder = 'Contraseña', label = 'Contraseña') {
        const input = new Input({
            type: 'password',
            icon: 'fas fa-lock',
            placeholder,
            label
        }).render();

        // Agregar botón de mostrar/ocultar contraseña
        const toggleButton = document.createElement('button');
        toggleButton.type = 'button';
        toggleButton.className = 'password-toggle';
        toggleButton.innerHTML = '<i class="fas fa-eye"></i>';

        toggleButton.addEventListener('click', () => {
            const inputElement = input.querySelector('input');
            if (inputElement.type === 'password') {
                inputElement.type = 'text';
                toggleButton.innerHTML = '<i class="fas fa-eye-slash"></i>';
            } else {
                inputElement.type = 'password';
                toggleButton.innerHTML = '<i class="fas fa-eye"></i>';
            }
        });

        const wrapper = input.querySelector('.input-wrapper');
        wrapper.appendChild(toggleButton);

        return input;
    }
}

// Exportar para uso global
window.Input = Input;
