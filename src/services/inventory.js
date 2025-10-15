// Gestión de inventario
class InventoryManager {
    constructor() {
        this.inventory = [];
        this.currentPage = 1;
        this.itemsPerPage = APP_CONFIG.itemsPerPage;
        this.searchTerm = '';
        this.filterCategory = '';
        this.filterStatus = '';
        this.init();
    }

    async init() {
        await this.loadInventory();
        this.setupEventListeners();
    }

    // Cargar inventario desde la base de datos
    async loadInventory() {
        try {
            Utils.showLoading('inventory-section');
            this.inventory = await InventoryDB.getAll();
            this.renderInventory();
        } catch (error) {
            console.error('Error al cargar inventario:', error);
            authManager.showNotification('Error al cargar inventario', 'error');
        } finally {
            Utils.hideLoading('inventory-section');
        }
    }

    // Configurar event listeners
    setupEventListeners() {
        // Búsqueda de inventario
        const searchInput = document.getElementById('inventory-search');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this.searchTerm = e.target.value;
                this.currentPage = 1;
                this.renderInventory();
            }, 300));
        }

        // Filtro por categoría
        const categoryFilter = document.getElementById('category-filter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.filterCategory = e.target.value;
                this.currentPage = 1;
                this.renderInventory();
            });
        }

        // Filtro por estado
        const statusFilter = document.getElementById('status-filter');
        if (statusFilter) {
            statusFilter.addEventListener('change', (e) => {
                this.filterStatus = e.target.value;
                this.currentPage = 1;
                this.renderInventory();
            });
        }

        // Botón agregar item
        const addItemBtn = document.getElementById('add-item-btn');
        if (addItemBtn) {
            addItemBtn.addEventListener('click', () => {
                this.showItemModal();
            });
        }
    }

    // Renderizar lista de inventario
    renderInventory() {
        const container = document.getElementById('inventory-section');
        if (!container) return;

        // Filtrar inventario
        let filteredInventory = this.inventory;

        if (this.searchTerm) {
            filteredInventory = filteredInventory.filter(item => 
                item.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                item.category?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                item.supplier?.toLowerCase().includes(this.searchTerm.toLowerCase())
            );
        }

        if (this.filterCategory) {
            filteredInventory = filteredInventory.filter(item => 
                item.category === this.filterCategory
            );
        }

        if (this.filterStatus) {
            filteredInventory = filteredInventory.filter(item => {
                if (this.filterStatus === 'low') {
                    return item.quantity <= item.min_stock && item.quantity > 0;
                } else if (this.filterStatus === 'out') {
                    return item.quantity === 0;
                } else if (this.filterStatus === 'available') {
                    return item.quantity > item.min_stock;
                }
                return true;
            });
        }

        // Paginación
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const paginatedInventory = filteredInventory.slice(startIndex, endIndex);

        // Obtener categorías únicas
        const categories = [...new Set(this.inventory.map(item => item.category).filter(Boolean))];

        // Calcular estadísticas
        const stats = this.calculateInventoryStats(filteredInventory);
        
        container.innerHTML = `
            <div class="section-header">
                <h2><i class="fas fa-boxes"></i> Gestión de Inventario</h2>
                <div class="section-actions">
                    <div class="filters-container">
                        <input type="text" id="inventory-search" placeholder="Buscar productos..." class="search-input">
                        <select id="category-filter" class="filter-input">
                            <option value="">Todas las categorías</option>
                            ${categories.map(category => `
                                <option value="${category}" ${this.filterCategory === category ? 'selected' : ''}>
                                    ${category}
                                </option>
                            `).join('')}
                        </select>
                        <select id="status-filter" class="filter-input">
                            <option value="">Todos los estados</option>
                            <option value="available" ${this.filterStatus === 'available' ? 'selected' : ''}>Disponible</option>
                            <option value="low" ${this.filterStatus === 'low' ? 'selected' : ''}>Stock Bajo</option>
                            <option value="out" ${this.filterStatus === 'out' ? 'selected' : ''}>Agotado</option>
                        </select>
                    </div>
                    <button id="add-item-btn" class="btn btn-primary">
                        <i class="fas fa-plus"></i> Nuevo Producto
                    </button>
                </div>
            </div>

            <!-- Estadísticas del Inventario -->
            <div class="inventory-stats">
                <div class="stat-card">
                    <div class="stat-icon">
                        <i class="fas fa-boxes"></i>
                    </div>
                    <div class="stat-content">
                        <h3>${stats.totalItems}</h3>
                        <p>Total Productos</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon available">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <div class="stat-content">
                        <h3>${stats.availableItems}</h3>
                        <p>Disponibles</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon warning">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <div class="stat-content">
                        <h3>${stats.lowStockItems}</h3>
                        <p>Stock Bajo</p>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon danger">
                        <i class="fas fa-times-circle"></i>
                    </div>
                    <div class="stat-content">
                        <h3>${stats.outOfStockItems}</h3>
                        <p>Agotados</p>
                    </div>
                </div>
            </div>

            <div class="table-container">
                <div class="table-header">
                    <h3>Inventario (${filteredInventory.length})</h3>
                    <div class="table-actions">
                        <button id="low-stock-alert-btn" class="btn btn-warning">
                            <i class="fas fa-exclamation-triangle"></i> Stock Bajo
                        </button>
                        <button id="bulk-update-btn" class="btn btn-info">
                            <i class="fas fa-edit"></i> Actualización Masiva
                        </button>
                        <button id="export-inventory-btn" class="btn btn-secondary">
                            <i class="fas fa-download"></i> Exportar
                        </button>
                    </div>
                </div>
                
                <div class="table-responsive">
                    <table class="table inventory-table">
                        <thead>
                            <tr>
                                <th>
                                    <input type="checkbox" id="select-all-items" class="checkbox-input">
                                </th>
                                <th>Producto</th>
                                <th>Categoría</th>
                                <th>Cantidad</th>
                                <th>Stock Mínimo</th>
                                <th>Estado</th>
                                <th>Proveedor</th>
                                <th>Precio Unit.</th>
                                <th>Fecha Registro</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${paginatedInventory.map(item => this.renderItemRow(item)).join('')}
                        </tbody>
                    </table>
                </div>

                ${this.renderPagination(filteredInventory.length)}
            </div>
        `;

        // Reconfigurar event listeners
        this.setupEventListeners();
        this.setupTableEventListeners();
    }

    // Renderizar fila de item
    renderItemRow(item) {
        const status = this.getItemStatus(item);
        const statusText = APP_STATES.inventory[status] || status;
        const registrationDate = Utils.formatDate(item.created_at);
        const unitPrice = item.unit_price ? Utils.formatCurrency(item.unit_price) : '-';

        return `
            <tr class="${status === 'low' || status === 'out' ? 'alert-row' : ''}">
                <td>
                    <input type="checkbox" class="item-checkbox" data-item-id="${item.id}">
                </td>
                <td>
                    <div class="item-info">
                        <strong>${item.name}</strong>
                        ${item.notes ? `<br><small>${item.notes.substring(0, 50)}...</small>` : ''}
                    </div>
                </td>
                <td>
                    <span class="category-badge">${item.category || 'Sin categoría'}</span>
                </td>
                <td>
                    <div class="quantity-display">
                        <span class="quantity ${status}">${item.quantity}</span>
                        ${item.quantity <= item.min_stock ? '<i class="fas fa-exclamation-triangle warning-icon"></i>' : ''}
                    </div>
                </td>
                <td>${item.min_stock}</td>
                <td><span class="status ${status}">${statusText}</span></td>
                <td>${item.supplier || '-'}</td>
                <td>${unitPrice}</td>
                <td>${registrationDate}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="inventoryManager.viewItem('${item.id}')" title="Ver detalles">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="inventoryManager.editItem('${item.id}')" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-success" onclick="inventoryManager.adjustStock('${item.id}')" title="Ajustar stock">
                            <i class="fas fa-plus-minus"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="inventoryManager.deleteItem('${item.id}')" title="Eliminar">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    // Obtener estado del item
    getItemStatus(item) {
        if (item.quantity === 0) return 'out';
        if (item.quantity <= item.min_stock) return 'low';
        return 'available';
    }

    // Renderizar paginación
    renderPagination(totalItems) {
        const totalPages = Math.ceil(totalItems / this.itemsPerPage);
        if (totalPages <= 1) return '';

        return `
            <div class="pagination">
                <button class="btn btn-sm" ${this.currentPage === 1 ? 'disabled' : ''} 
                        onclick="inventoryManager.goToPage(${this.currentPage - 1})">
                    <i class="fas fa-chevron-left"></i>
                </button>
                
                <span class="page-info">
                    Página ${this.currentPage} de ${totalPages}
                </span>
                
                <button class="btn btn-sm" ${this.currentPage === totalPages ? 'disabled' : ''} 
                        onclick="inventoryManager.goToPage(${this.currentPage + 1})">
                    <i class="fas fa-chevron-right"></i>
                </button>
            </div>
        `;
    }

    // Configurar event listeners de la tabla
    setupTableEventListeners() {
        // Alerta de stock bajo
        const lowStockBtn = document.getElementById('low-stock-alert-btn');
        if (lowStockBtn) {
            lowStockBtn.addEventListener('click', () => {
                this.showLowStockAlert();
            });
        }

        // Actualización masiva
        const bulkUpdateBtn = document.getElementById('bulk-update-btn');
        if (bulkUpdateBtn) {
            bulkUpdateBtn.addEventListener('click', () => {
                this.showBulkUpdateModal();
            });
        }

        // Exportar inventario
        const exportBtn = document.getElementById('export-inventory-btn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportInventory();
            });
        }

        // Seleccionar todos los items
        const selectAllCheckbox = document.getElementById('select-all-items');
        if (selectAllCheckbox) {
            selectAllCheckbox.addEventListener('change', (e) => {
                const checkboxes = document.querySelectorAll('.item-checkbox');
                checkboxes.forEach(checkbox => {
                    checkbox.checked = e.target.checked;
                });
            });
        }

        // Checkboxes individuales
        const itemCheckboxes = document.querySelectorAll('.item-checkbox');
        itemCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateSelectAllState();
            });
        });
    }

    // Ir a página específica
    goToPage(page) {
        const totalPages = Math.ceil(this.inventory.length / this.itemsPerPage);
        if (page >= 1 && page <= totalPages) {
            this.currentPage = page;
            this.renderInventory();
        }
    }

    // Mostrar modal de item
    showItemModal(item = null) {
        const isEdit = item !== null;
        const title = isEdit ? 'Editar Producto' : 'Nuevo Producto';

        const formContent = `
            <div class="form-row">
                <div class="form-group">
                    <label for="name" class="required">Nombre del Producto</label>
                    <input type="text" id="name" name="name" required 
                           value="${item?.name || ''}" placeholder="Ingrese el nombre del producto">
                </div>
                <div class="form-group">
                    <label for="category">Categoría</label>
                    <select id="category" name="category">
                        <option value="">Seleccionar categoría...</option>
                        <option value="medicamentos" ${item?.category === 'medicamentos' ? 'selected' : ''}>Medicamentos</option>
                        <option value="instrumentos" ${item?.category === 'instrumentos' ? 'selected' : ''}>Instrumentos</option>
                        <option value="materiales" ${item?.category === 'materiales' ? 'selected' : ''}>Materiales</option>
                        <option value="equipos" ${item?.category === 'equipos' ? 'selected' : ''}>Equipos</option>
                        <option value="consumibles" ${item?.category === 'consumibles' ? 'selected' : ''}>Consumibles</option>
                        <option value="otros" ${item?.category === 'otros' ? 'selected' : ''}>Otros</option>
                    </select>
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="quantity" class="required">Cantidad Actual</label>
                    <input type="number" id="quantity" name="quantity" min="0" required 
                           value="${item?.quantity || 0}" placeholder="0">
                </div>
                <div class="form-group">
                    <label for="min_stock" class="required">Stock Mínimo</label>
                    <input type="number" id="min_stock" name="min_stock" min="0" required 
                           value="${item?.min_stock || 0}" placeholder="0">
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="supplier">Proveedor</label>
                    <input type="text" id="supplier" name="supplier" 
                           value="${item?.supplier || ''}" placeholder="Nombre del proveedor">
                </div>
                <div class="form-group">
                    <label for="status">Estado</label>
                    <select id="status" name="status">
                        <option value="available" ${item?.status === 'available' ? 'selected' : ''}>Disponible</option>
                        <option value="low" ${item?.status === 'low' ? 'selected' : ''}>Stock Bajo</option>
                        <option value="out" ${item?.status === 'out' ? 'selected' : ''}>Agotado</option>
                    </select>
                </div>
            </div>
            
            <div class="form-group">
                <label for="notes">Notas</label>
                <textarea id="notes" name="notes" rows="3" placeholder="Notas adicionales sobre el producto">${item?.notes || ''}</textarea>
            </div>
        `;

        modalManager.form(title, formContent, (formData) => {
            this.saveItem(item?.id, formData);
        });
    }

    // Guardar item
    async saveItem(itemId = null, formData) {
        try {
            const itemData = {
                name: formData.get('name'),
                category: formData.get('category'),
                quantity: parseInt(formData.get('quantity')),
                min_stock: parseInt(formData.get('min_stock')),
                supplier: formData.get('supplier'),
                status: formData.get('status') || 'available',
                notes: formData.get('notes'),
                updated_at: new Date().toISOString()
            };

            // Validaciones
            if (!itemData.name || itemData.quantity < 0 || itemData.min_stock < 0) {
                throw new Error('Nombre, cantidad y stock mínimo son obligatorios');
            }

            // Actualizar estado basado en cantidad
            if (itemData.quantity === 0) {
                itemData.status = 'out';
            } else if (itemData.quantity <= itemData.min_stock) {
                itemData.status = 'low';
            } else {
                itemData.status = 'available';
            }

            let savedItem;
            if (itemId) {
                savedItem = await InventoryDB.update(itemId, itemData);
                authManager.showNotification('Producto actualizado correctamente', 'success');
            } else {
                savedItem = await InventoryDB.create(itemData);
                authManager.showNotification('Producto creado correctamente', 'success');
            }

            // Actualizar lista
            await this.loadInventory();
            modalManager.close();

        } catch (error) {
            console.error('Error al guardar producto:', error);
            authManager.showNotification('Error al guardar producto: ' + error.message, 'error');
        }
    }

    // Ver item
    viewItem(itemId) {
        const item = this.inventory.find(i => i.id === itemId);
        if (!item) return;

        const status = this.getItemStatus(item);
        const statusText = APP_STATES.inventory[status] || status;
        const registrationDate = Utils.formatDate(item.created_at);

        const content = `
            <div class="modal-header">
                <h3>Detalles del Producto</h3>
                <button class="modal-close" onclick="modalManager.close()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <div class="item-details">
                <div class="item-header">
                    <h2>${item.name}</h2>
                    <div class="item-actions">
                        <button class="btn btn-primary" onclick="inventoryManager.editItem('${item.id}')">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button class="btn btn-success" onclick="inventoryManager.adjustStock('${item.id}')">
                            <i class="fas fa-plus-minus"></i> Ajustar Stock
                        </button>
                    </div>
                </div>
                
                <div class="details-grid">
                    <div class="detail-section">
                        <h4>Información del Producto</h4>
                        <div class="detail-item">
                            <label>Nombre:</label>
                            <span>${item.name}</span>
                        </div>
                        <div class="detail-item">
                            <label>Categoría:</label>
                            <span>${item.category || 'No especificada'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Cantidad actual:</label>
                            <span class="quantity ${status}">${item.quantity}</span>
                        </div>
                        <div class="detail-item">
                            <label>Stock mínimo:</label>
                            <span>${item.min_stock}</span>
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h4>Estado y Proveedor</h4>
                        <div class="detail-item">
                            <label>Estado:</label>
                            <span class="status ${status}">${statusText}</span>
                        </div>
                        <div class="detail-item">
                            <label>Proveedor:</label>
                            <span>${item.supplier || 'No especificado'}</span>
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h4>Información del Sistema</h4>
                        <div class="detail-item">
                            <label>Fecha de registro:</label>
                            <span>${registrationDate}</span>
                        </div>
                        <div class="detail-item">
                            <label>Última actualización:</label>
                            <span>${Utils.formatDate(item.updated_at)}</span>
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h4>Notas</h4>
                        <div class="detail-item">
                            <label>Notas:</label>
                            <span>${item.notes || 'Sin notas'}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        modalManager.show(content);
    }

    // Editar item
    editItem(itemId) {
        const item = this.inventory.find(i => i.id === itemId);
        if (item) {
            modalManager.close();
            setTimeout(() => {
                this.showItemModal(item);
            }, 300);
        }
    }

    // Ajustar stock
    adjustStock(itemId) {
        const item = this.inventory.find(i => i.id === itemId);
        if (!item) return;

        const formContent = `
            <div class="form-group">
                <label>Cantidad Actual: <strong>${item.quantity}</strong></label>
            </div>
            <div class="form-group">
                <label for="adjustment_type">Tipo de Ajuste</label>
                <select id="adjustment_type" name="adjustment_type" required>
                    <option value="">Seleccionar...</option>
                    <option value="add">Agregar Stock</option>
                    <option value="subtract">Reducir Stock</option>
                    <option value="set">Establecer Cantidad</option>
                </select>
            </div>
            <div class="form-group">
                <label for="adjustment_quantity">Cantidad</label>
                <input type="number" id="adjustment_quantity" name="adjustment_quantity" min="0" required>
            </div>
            <div class="form-group">
                <label for="adjustment_reason">Motivo del Ajuste</label>
                <textarea id="adjustment_reason" name="adjustment_reason" rows="2" placeholder="Ej: Compra, Uso, Corrección..."></textarea>
            </div>
        `;

        modalManager.form('Ajustar Stock', formContent, (formData) => {
            this.processStockAdjustment(itemId, formData);
        });
    }

    // Procesar ajuste de stock
    async processStockAdjustment(itemId, formData) {
        try {
            const adjustmentType = formData.get('adjustment_type');
            const adjustmentQuantity = parseInt(formData.get('adjustment_quantity'));
            const reason = formData.get('adjustment_reason');

            if (!adjustmentType || adjustmentQuantity < 0) {
                throw new Error('Tipo de ajuste y cantidad son obligatorios');
            }

            const item = this.inventory.find(i => i.id === itemId);
            let newQuantity = item.quantity;

            switch (adjustmentType) {
                case 'add':
                    newQuantity += adjustmentQuantity;
                    break;
                case 'subtract':
                    newQuantity = Math.max(0, newQuantity - adjustmentQuantity);
                    break;
                case 'set':
                    newQuantity = adjustmentQuantity;
                    break;
            }

            await InventoryDB.update(itemId, {
                quantity: newQuantity,
                updated_at: new Date().toISOString()
            });

            authManager.showNotification(`Stock ajustado correctamente. Nueva cantidad: ${newQuantity}`, 'success');
            await this.loadInventory();
            modalManager.close();

        } catch (error) {
            console.error('Error al ajustar stock:', error);
            authManager.showNotification('Error al ajustar stock: ' + error.message, 'error');
        }
    }

    // Eliminar item
    async deleteItem(itemId) {
        modalManager.confirm(
            '¿Está seguro de que desea eliminar este producto del inventario?',
            async () => {
                try {
                    await InventoryDB.delete(itemId);
                    authManager.showNotification('Producto eliminado correctamente', 'success');
                    await this.loadInventory();
                } catch (error) {
                    console.error('Error al eliminar producto:', error);
                    authManager.showNotification('Error al eliminar producto', 'error');
                }
            }
        );
    }

    // Mostrar alerta de stock bajo
    async showLowStockAlert() {
        try {
            const lowStockItems = this.inventory.filter(item => 
                item.quantity <= item.min_stock && item.quantity > 0
            );
            
            if (lowStockItems.length === 0) {
                modalManager.info('Stock Bajo', 'No hay productos con stock bajo en este momento.');
                return;
            }

            const content = `
                <div class="modal-header">
                    <h3><i class="fas fa-exclamation-triangle"></i> Alertas de Stock Bajo</h3>
                    <button class="modal-close" onclick="modalManager.close()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="low-stock-list">
                        ${lowStockItems.map(item => `
                            <div class="low-stock-item">
                                <div class="item-info">
                                    <strong>${item.name}</strong>
                                    <span class="category">${item.category || 'Sin categoría'}</span>
                                </div>
                                <div class="stock-info">
                                    <span class="current-stock">${item.quantity}</span>
                                    <span class="min-stock">/ ${item.min_stock}</span>
                                </div>
                                <div class="item-actions">
                                    <button class="btn btn-sm btn-success" onclick="inventoryManager.adjustStock('${item.id}')">
                                        <i class="fas fa-plus"></i> Reponer
                                    </button>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;

            modalManager.show(content, { size: 'large' });
        } catch (error) {
            console.error('Error al cargar stock bajo:', error);
            authManager.showNotification('Error al cargar alertas de stock', 'error');
        }
    }

    // Calcular estadísticas del inventario
    calculateInventoryStats(items) {
        const stats = {
            totalItems: items.length,
            availableItems: 0,
            lowStockItems: 0,
            outOfStockItems: 0
        };

        items.forEach(item => {
            const status = this.getItemStatus(item);
            switch (status) {
                case 'available':
                    stats.availableItems++;
                    break;
                case 'low':
                    stats.lowStockItems++;
                    break;
                case 'out':
                    stats.outOfStockItems++;
                    break;
            }
        });

        return stats;
    }

    // Actualizar estado del checkbox "Seleccionar todo"
    updateSelectAllState() {
        const selectAllCheckbox = document.getElementById('select-all-items');
        const itemCheckboxes = document.querySelectorAll('.item-checkbox');
        
        if (selectAllCheckbox && itemCheckboxes.length > 0) {
            const checkedCount = document.querySelectorAll('.item-checkbox:checked').length;
            selectAllCheckbox.checked = checkedCount === itemCheckboxes.length;
            selectAllCheckbox.indeterminate = checkedCount > 0 && checkedCount < itemCheckboxes.length;
        }
    }

    // Mostrar modal de actualización masiva
    showBulkUpdateModal() {
        const selectedItems = this.getSelectedItems();
        
        if (selectedItems.length === 0) {
            if (window.notificationService) {
                window.notificationService.warning('Selecciona al menos un producto para actualizar');
            }
            return;
        }

        const formContent = `
            <div class="form-group">
                <label>Productos seleccionados: <strong>${selectedItems.length}</strong></label>
            </div>
            <div class="form-group">
                <label for="bulk-operation">Operación</label>
                <select id="bulk-operation" name="bulk-operation" required>
                    <option value="">Seleccionar operación...</option>
                    <option value="add-stock">Agregar Stock</option>
                    <option value="subtract-stock">Reducir Stock</option>
                    <option value="set-min-stock">Establecer Stock Mínimo</option>
                    <option value="update-supplier">Actualizar Proveedor</option>
                    <option value="update-category">Actualizar Categoría</option>
                </select>
            </div>
            <div class="form-group">
                <label for="bulk-value">Valor</label>
                <input type="text" id="bulk-value" name="bulk-value" placeholder="Ingresa el valor...">
            </div>
            <div class="form-group">
                <label for="bulk-reason">Motivo</label>
                <textarea id="bulk-reason" name="bulk-reason" rows="2" placeholder="Motivo de la actualización masiva..."></textarea>
            </div>
        `;

        modalManager.form('Actualización Masiva', formContent, (formData) => {
            this.processBulkUpdate(formData, selectedItems);
        });
    }

    // Obtener items seleccionados
    getSelectedItems() {
        const selectedCheckboxes = document.querySelectorAll('.item-checkbox:checked');
        return Array.from(selectedCheckboxes).map(checkbox => {
            const itemId = checkbox.dataset.itemId;
            return this.inventory.find(item => item.id === itemId);
        }).filter(Boolean);
    }

    // Procesar actualización masiva
    async processBulkUpdate(formData, selectedItems) {
        try {
            const operation = formData.get('bulk-operation');
            const value = formData.get('bulk-value');
            const reason = formData.get('bulk-reason');

            if (!operation || !value) {
                throw new Error('Operación y valor son obligatorios');
            }

            let updatedCount = 0;
            const errors = [];

            for (const item of selectedItems) {
                try {
                    let updateData = { updated_at: new Date().toISOString() };

                    switch (operation) {
                        case 'add-stock':
                            updateData.quantity = item.quantity + parseInt(value);
                            break;
                        case 'subtract-stock':
                            updateData.quantity = Math.max(0, item.quantity - parseInt(value));
                            break;
                        case 'set-min-stock':
                            updateData.min_stock = parseInt(value);
                            break;
                        case 'update-supplier':
                            updateData.supplier = value;
                            break;
                        case 'update-category':
                            updateData.category = value;
                            break;
                    }

                    await InventoryDB.update(item.id, updateData);
                    updatedCount++;
                } catch (error) {
                    errors.push(`${item.name}: ${error.message}`);
                }
            }

            if (updatedCount > 0) {
                if (window.notificationService) {
                    window.notificationService.success(`${updatedCount} productos actualizados correctamente`);
                }
                await this.loadInventory();
                modalManager.close();
            }

            if (errors.length > 0) {
                if (window.notificationService) {
                    window.notificationService.error(`Errores en ${errors.length} productos: ${errors.join(', ')}`);
                }
            }

        } catch (error) {
            console.error('Error en actualización masiva:', error);
            if (window.notificationService) {
                window.notificationService.error('Error en actualización masiva: ' + error.message);
            }
        }
    }

    // Exportar inventario
    exportInventory() {
        try {
            const exportData = this.inventory.map(item => ({
                'Producto': item.name,
                'Categoría': item.category || '',
                'Cantidad': item.quantity,
                'Stock Mínimo': item.min_stock,
                'Estado': APP_STATES.inventory[this.getItemStatus(item)],
                'Proveedor': item.supplier || '',
                'Precio Unitario': item.unit_price || '',
                'Notas': item.notes || '',
                'Fecha de Registro': Utils.formatDate(item.created_at)
            }));

            Utils.exportToCSV(exportData, `inventario_${Utils.formatDate(new Date(), 'YYYY-MM-DD')}.csv`);
            if (window.notificationService) {
                window.notificationService.success('Inventario exportado correctamente');
            }
        } catch (error) {
            console.error('Error al exportar inventario:', error);
            if (window.notificationService) {
                window.notificationService.error('Error al exportar inventario');
            }
        }
    }
}

// Función para cargar sección de inventario
function loadInventorySection() {
    if (!window.inventoryManager) {
        window.inventoryManager = new InventoryManager();
    }
}

// Exportar funciones globales
window.loadInventorySection = loadInventorySection;
window.inventoryManager = null;
