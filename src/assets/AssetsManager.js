/**
 * Assets Manager para Dentis Suarez
 * Maneja imágenes, iconos y recursos estáticos
 */

class AssetsManager {
    constructor() {
        this.images = new Map();
        this.icons = new Map();
        this.fonts = new Map();
        this.init();
    }

    init() {
        this.loadDefaultAssets();
    }

    /**
     * Cargar assets por defecto
     */
    loadDefaultAssets() {
        // Iconos del sistema
        this.icons.set('logo', 'fas fa-tooth');
        this.icons.set('user', 'fas fa-user');
        this.icons.set('calendar', 'fas fa-calendar');
        this.icons.set('chart', 'fas fa-chart-line');
        this.icons.set('settings', 'fas fa-cog');
        this.icons.set('logout', 'fas fa-sign-out-alt');
        this.icons.set('add', 'fas fa-plus');
        this.icons.set('edit', 'fas fa-edit');
        this.icons.set('delete', 'fas fa-trash');
        this.icons.set('save', 'fas fa-save');
        this.icons.set('cancel', 'fas fa-times');
        this.icons.set('search', 'fas fa-search');
        this.icons.set('filter', 'fas fa-filter');
        this.icons.set('export', 'fas fa-download');
        this.icons.set('import', 'fas fa-upload');
        this.icons.set('print', 'fas fa-print');
        this.icons.set('email', 'fas fa-envelope');
        this.icons.set('phone', 'fas fa-phone');
        this.icons.set('location', 'fas fa-map-marker-alt');
        this.icons.set('time', 'fas fa-clock');
        this.icons.set('money', 'fas fa-dollar-sign');
        this.icons.set('check', 'fas fa-check');
        this.icons.set('warning', 'fas fa-exclamation-triangle');
        this.icons.set('error', 'fas fa-times-circle');
        this.icons.set('info', 'fas fa-info-circle');
        this.icons.set('success', 'fas fa-check-circle');

        // Imágenes placeholder
        this.images.set('logo-placeholder', 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMzIiIGN5PSIzMiIgcj0iMzIiIGZpbGw9IiMwRUE1RTkiLz4KPHBhdGggZD0iTTI0IDI0SDQwVjQwSDI0VjI0WiIgZmlsbD0id2hpdGUiLz4KPC9zdmc+');
        this.images.set('user-placeholder', 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiNGM0Y0RjYiLz4KPGNpcmNsZSBjeD0iMjAiIGN5PSIxNiIgcj0iNiIgZmlsbD0iIzZCNzI4MCIvLz4KPHBhdGggZD0iTTEwIDM0QzEwIDI5LjU4MTcgMTMuNTgxNyAyNiAxOCAyNkgyMkMyNi40MTgzIDI2IDMwIDI5LjU4MTcgMzAgMzQiIGZpbGw9IiM2QjcyODAiLz4KPC9zdmc+');
        this.images.set('chart-placeholder', 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzAwIiBoZWlnaHQ9IjIwMCIgdmlld0JveD0iMCAwIDMwMCAyMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yMCAxNDBMMjAgMTQwTDUwIDEyMEw4MCAxMDBMMTEwIDgwTDE0MCA2MEwxNzAgNDBMMjAwIDIwTDIzMCA0MEwyNjAgNjBMMjgwIDgwIiBzdHJva2U9IiMwRUE1RTkiIHN0cm9rZS13aWR0aD0iMyIgZmlsbD0ibm9uZSIvPgo8L3N2Zz4K');
    }

    /**
     * Obtener icono
     * @param {string} key - Clave del icono
     * @returns {string} - Clase CSS del icono
     */
    getIcon(key) {
        return this.icons.get(key) || 'fas fa-question';
    }

    /**
     * Obtener imagen
     * @param {string} key - Clave de la imagen
     * @returns {string} - URL de la imagen
     */
    getImage(key) {
        return this.images.get(key) || this.images.get('logo-placeholder');
    }

    /**
     * Agregar icono personalizado
     * @param {string} key - Clave del icono
     * @param {string} iconClass - Clase CSS del icono
     */
    addIcon(key, iconClass) {
        this.icons.set(key, iconClass);
    }

    /**
     * Agregar imagen personalizada
     * @param {string} key - Clave de la imagen
     * @param {string} imageUrl - URL de la imagen
     */
    addImage(key, imageUrl) {
        this.images.set(key, imageUrl);
    }

    /**
     * Precargar imagen
     * @param {string} imageUrl - URL de la imagen
     * @returns {Promise} - Promise de carga
     */
    preloadImage(imageUrl) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = imageUrl;
        });
    }

    /**
     * Obtener todos los iconos disponibles
     * @returns {Object} - Objeto con todos los iconos
     */
    getAllIcons() {
        return Object.fromEntries(this.icons);
    }

    /**
     * Obtener todas las imágenes disponibles
     * @returns {Object} - Objeto con todas las imágenes
     */
    getAllImages() {
        return Object.fromEntries(this.images);
    }
}

// Crear instancia global
window.assets = new AssetsManager();

// Exportar para uso global
window.AssetsManager = AssetsManager;
