/**
 * Componente Card para Dentis Suarez
 * Tarjeta reutilizable con múltiples variantes
 */

class Card {
    constructor(options = {}) {
        this.options = {
            title: '',
            subtitle: '',
            content: '',
            footer: '',
            type: 'default', // default, elevated, outlined, filled
            size: 'medium', // small, medium, large
            clickable: false,
            onClick: null,
            className: '',
            ...options
        };
    }

    /**
     * Renderizar tarjeta
     * @returns {HTMLElement} - Elemento de la tarjeta
     */
    render() {
        const card = document.createElement('div');
        
        // Clases base
        const classes = [
            'card',
            `card-${this.options.type}`,
            `card-${this.options.size}`,
            this.options.className
        ];

        if (this.options.clickable) classes.push('card-clickable');

        card.className = classes.join(' ');

        // Contenido de la tarjeta
        card.innerHTML = this._createContent();

        // Event listeners
        if (this.options.onClick) {
            card.addEventListener('click', this.options.onClick);
            card.style.cursor = 'pointer';
        }

        return card;
    }

    /**
     * Crear contenido de la tarjeta
     * @returns {string} - HTML del contenido
     */
    _createContent() {
        const title = this.options.title ? `<div class="card-header"><h3 class="card-title">${this.options.title}</h3></div>` : '';
        const subtitle = this.options.subtitle ? `<div class="card-subtitle">${this.options.subtitle}</div>` : '';
        const content = this.options.content ? `<div class="card-body">${this.options.content}</div>` : '';
        const footer = this.options.footer ? `<div class="card-footer">${this.options.footer}</div>` : '';

        return `${title}${subtitle}${content}${footer}`;
    }

    /**
     * Crear tarjeta simple
     * @param {string} title - Título de la tarjeta
     * @param {string} content - Contenido de la tarjeta
     * @returns {HTMLElement} - Elemento de la tarjeta
     */
    static create(title, content) {
        return new Card({ title, content }).render();
    }

    /**
     * Crear tarjeta con estadísticas
     * @param {string} title - Título de la tarjeta
     * @param {string} value - Valor principal
     * @param {string} subtitle - Subtítulo
     * @param {string} icon - Icono
     * @returns {HTMLElement} - Elemento de la tarjeta
     */
    static createStat(title, value, subtitle = '', icon = '') {
        const content = `
            <div class="stat-content">
                ${icon ? `<div class="stat-icon"><i class="${icon}"></i></div>` : ''}
                <div class="stat-info">
                    <div class="stat-value">${value}</div>
                    <div class="stat-label">${title}</div>
                    ${subtitle ? `<div class="stat-subtitle">${subtitle}</div>` : ''}
                </div>
            </div>
        `;
        
        return new Card({ content, type: 'elevated' }).render();
    }

    /**
     * Crear tarjeta de información
     * @param {string} title - Título de la tarjeta
     * @param {string} description - Descripción
     * @param {string} icon - Icono
     * @returns {HTMLElement} - Elemento de la tarjeta
     */
    static createInfo(title, description, icon = 'fas fa-info-circle') {
        const content = `
            <div class="info-content">
                <div class="info-icon"><i class="${icon}"></i></div>
                <div class="info-text">
                    <h4>${title}</h4>
                    <p>${description}</p>
                </div>
            </div>
        `;
        
        return new Card({ content, type: 'outlined' }).render();
    }
}

// Exportar para uso global
window.Card = Card;
