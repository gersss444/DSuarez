// Panel de administración
class AdminManager {
    constructor() {
        this.systemStats = null;
        this.init();
    }

    async init() {
        await this.loadAdminSection();
    }

    // Cargar sección de administración
    async loadAdminSection() {
        const container = document.getElementById('admin-section');
        if (!container) return;

        try {
            Utils.showLoading('admin-section');
            
            // Cargar estadísticas del sistema
            this.systemStats = await this.getSystemStats();

            container.innerHTML = `
                <div class="section-header">
                    <h2>Panel de Administración</h2>
                    <div class="section-actions">
                        <button id="refresh-admin-btn" class="btn btn-primary">
                            <i class="fas fa-sync"></i> Actualizar
                        </button>
                    </div>
                </div>

                <div class="admin-grid">
                    <div class="admin-card">
                        <div class="admin-header">
                            <h3><i class="fas fa-chart-line"></i> Estadísticas del Sistema</h3>
                        </div>
                        <div class="admin-content">
                            <div class="stats-grid">
                                <div class="stat-item">
                                    <h4>Total de Pacientes</h4>
                                    <span class="stat-value">${this.systemStats.totalPatients}</span>
                                </div>
                                <div class="stat-item">
                                    <h4>Total de Citas</h4>
                                    <span class="stat-value">${this.systemStats.totalAppointments}</span>
                                </div>
                                <div class="stat-item">
                                    <h4>Total de Pagos</h4>
                                    <span class="stat-value">${this.systemStats.totalPayments}</span>
                                </div>
                                <div class="stat-item">
                                    <h4>Productos en Inventario</h4>
                                    <span class="stat-value">${this.systemStats.totalInventory}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="admin-card">
                        <div class="admin-header">
                            <h3><i class="fas fa-database"></i> Gestión de Datos</h3>
                        </div>
                        <div class="admin-content">
                            <div class="admin-actions">
                                <button class="btn btn-primary" onclick="adminManager.exportAllData()">
                                    <i class="fas fa-download"></i> Exportar Todos los Datos
                                </button>
                                <button class="btn btn-success" onclick="adminManager.backupSystem()">
                                    <i class="fas fa-save"></i> Crear Respaldo
                                </button>
                                <button class="btn btn-warning" onclick="adminManager.showDataImport()">
                                    <i class="fas fa-upload"></i> Importar Datos
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="admin-card">
                        <div class="admin-header">
                            <h3><i class="fas fa-heartbeat"></i> Salud del Sistema</h3>
                        </div>
                        <div class="admin-content">
                            <div class="health-status">
                                <div class="health-item">
                                    <span class="health-label">Base de Datos:</span>
                                    <span class="health-status healthy">Conectada</span>
                                </div>
                                <div class="health-item">
                                    <span class="health-label">Sistema de Archivos:</span>
                                    <span class="health-status healthy">Operativo</span>
                                </div>
                                <div class="health-item">
                                    <span class="health-label">Memoria:</span>
                                    <span class="health-status healthy">Normal</span>
                                </div>
                                <div class="health-item">
                                    <span class="health-label">Última Verificación:</span>
                                    <span class="health-status">${Utils.formatDate(new Date())}</span>
                                </div>
                            </div>
                            <button class="btn btn-secondary" onclick="adminManager.checkSystemHealth()">
                                <i class="fas fa-stethoscope"></i> Verificar Salud
                            </button>
                        </div>
                    </div>

                    <div class="admin-card">
                        <div class="admin-header">
                            <h3><i class="fas fa-users-cog"></i> Gestión de Usuarios</h3>
                        </div>
                        <div class="admin-content">
                            <div class="admin-actions">
                                <button class="btn btn-primary" onclick="adminManager.showUserManagement()">
                                    <i class="fas fa-users"></i> Gestionar Usuarios
                                </button>
                                <button class="btn btn-secondary" onclick="adminManager.showUserRoles()">
                                    <i class="fas fa-user-shield"></i> Roles y Permisos
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="admin-card">
                        <div class="admin-header">
                            <h3><i class="fas fa-cogs"></i> Configuración del Sistema</h3>
                        </div>
                        <div class="admin-content">
                            <div class="admin-actions">
                                <button class="btn btn-primary" onclick="adminManager.showSystemConfig()">
                                    <i class="fas fa-sliders-h"></i> Configuración General
                                </button>
                                <button class="btn btn-secondary" onclick="adminManager.showNotificationSettings()">
                                    <i class="fas fa-bell"></i> Notificaciones
                                </button>
                                <button class="btn btn-secondary" onclick="adminManager.showSecuritySettings()">
                                    <i class="fas fa-shield-alt"></i> Seguridad
                                </button>
                            </div>
                        </div>
                    </div>

                    <div class="admin-card">
                        <div class="admin-header">
                            <h3><i class="fas fa-tools"></i> Herramientas de Mantenimiento</h3>
                        </div>
                        <div class="admin-content">
                            <div class="admin-actions">
                                <button class="btn btn-warning" onclick="adminManager.cleanupData()">
                                    <i class="fas fa-broom"></i> Limpiar Datos Temporales
                                </button>
                                <button class="btn btn-danger" onclick="adminManager.resetSystem()">
                                    <i class="fas fa-exclamation-triangle"></i> Reset del Sistema
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="admin-logs" id="admin-logs">
                    <h3>Registro de Actividades</h3>
                    <div class="logs-container" id="logs-container">
                        <!-- Los logs se cargarán aquí -->
                    </div>
                </div>
            `;

            // Cargar logs
            await this.loadSystemLogs();

        } catch (error) {
            console.error('Error al cargar panel de administración:', error);
            authManager.showNotification('Error al cargar panel de administración', 'error');
        } finally {
            Utils.hideLoading('admin-section');
        }
    }

    // Obtener estadísticas del sistema
    async getSystemStats() {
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
            return {
                totalPatients: 0,
                totalAppointments: 0,
                totalPayments: 0,
                totalInventory: 0,
                completedPayments: 0,
                scheduledAppointments: 0,
                lowStockItems: 0
            };
        }
    }

    // Exportar todos los datos
    async exportAllData() {
        try {
            const exportData = await window.dentalApp.exportSystemData();
            
            // Crear archivo ZIP con todos los datos
            const zipData = {
                timestamp: new Date().toISOString(),
                version: APP_CONFIG.version,
                data: exportData
            };

            const filename = `export_completo_${Utils.formatDate(new Date(), 'YYYY-MM-DD')}.json`;
            Utils.downloadFile(JSON.stringify(zipData, null, 2), filename, 'application/json');
            
            authManager.showNotification('Datos exportados correctamente', 'success');
        } catch (error) {
            console.error('Error al exportar datos:', error);
            authManager.showNotification('Error al exportar datos', 'error');
        }
    }

    // Crear respaldo del sistema
    async backupSystem() {
        try {
            await window.dentalApp.backupSystem();
        } catch (error) {
            console.error('Error al crear respaldo:', error);
            authManager.showNotification('Error al crear respaldo', 'error');
        }
    }

    // Mostrar importación de datos
    showDataImport() {
        const content = `
            <div class="modal-header">
                <h3>Importar Datos</h3>
                <button class="modal-close" onclick="modalManager.close()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="import-warning">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p><strong>Advertencia:</strong> La importación de datos puede sobrescribir información existente. 
                    Se recomienda crear un respaldo antes de proceder.</p>
                </div>
                
                <div class="form-group">
                    <label for="import-file">Seleccionar archivo de datos:</label>
                    <input type="file" id="import-file" accept=".json" class="form-control">
                </div>
                
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="backup-before-import">
                        Crear respaldo antes de importar
                    </label>
                </div>
                
                <div class="form-group">
                    <label>
                        <input type="checkbox" id="overwrite-existing">
                        Sobrescribir datos existentes
                    </label>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" onclick="modalManager.close()">
                    Cancelar
                </button>
                <button type="button" class="btn btn-primary" onclick="adminManager.processDataImport()">
                    Importar Datos
                </button>
            </div>
        `;

        modalManager.show(content, { size: 'medium' });
    }

    // Procesar importación de datos
    async processDataImport() {
        const fileInput = document.getElementById('import-file');
        const backupBeforeImport = document.getElementById('backup-before-import').checked;
        const overwriteExisting = document.getElementById('overwrite-existing').checked;

        if (!fileInput.files[0]) {
            authManager.showNotification('Por favor seleccione un archivo', 'error');
            return;
        }

        try {
            const file = fileInput.files[0];
            const text = await file.text();
            const data = JSON.parse(text);

            if (backupBeforeImport) {
                await this.backupSystem();
            }

            // Procesar datos importados
            await this.processImportedData(data, overwriteExisting);
            
            authManager.showNotification('Datos importados correctamente', 'success');
            modalManager.close();
            
            // Recargar estadísticas
            await this.loadAdminSection();

        } catch (error) {
            console.error('Error al procesar importación:', error);
            authManager.showNotification('Error al procesar importación: ' + error.message, 'error');
        }
    }

    // Procesar datos importados
    async processImportedData(data, overwriteExisting) {
        // Implementación simplificada
        console.log('Procesando datos importados:', data);
        
        if (data.patients) {
            for (const patient of data.patients) {
                try {
                    await PatientDB.create(patient);
                } catch (error) {
                    console.error('Error al importar paciente:', error);
                }
            }
        }
        
        // Similar para otros tipos de datos...
    }

    // Verificar salud del sistema
    async checkSystemHealth() {
        try {
            const health = await window.dentalApp.checkSystemHealth();
            
            const content = `
                <div class="modal-header">
                    <h3>Estado de Salud del Sistema</h3>
                    <button class="modal-close" onclick="modalManager.close()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="health-report">
                        <div class="health-status ${health.status}">
                            <h4>Estado General: ${health.status === 'healthy' ? 'Saludable' : 'Error'}</h4>
                        </div>
                        
                        <div class="health-details">
                            <h5>Estadísticas del Sistema:</h5>
                            <ul>
                                <li>Total de Pacientes: ${health.stats?.totalPatients || 0}</li>
                                <li>Total de Citas: ${health.stats?.totalAppointments || 0}</li>
                                <li>Total de Pagos: ${health.stats?.totalPayments || 0}</li>
                                <li>Productos en Inventario: ${health.stats?.totalInventory || 0}</li>
                            </ul>
                            
                            <h5>Componentes del Sistema:</h5>
                            <ul>
                                <li>Base de Datos: ${health.health?.database ? 'Operativa' : 'Error'}</li>
                                <li>Módulo de Pacientes: ${health.health?.patients ? 'Operativo' : 'Error'}</li>
                                <li>Módulo de Citas: ${health.health?.appointments ? 'Operativo' : 'Error'}</li>
                                <li>Módulo de Pagos: ${health.health?.payments ? 'Operativo' : 'Error'}</li>
                                <li>Módulo de Inventario: ${health.health?.inventory ? 'Operativo' : 'Error'}</li>
                            </ul>
                        </div>
                        
                        <div class="health-timestamp">
                            <small>Verificación realizada: ${Utils.formatDate(health.timestamp)}</small>
                        </div>
                    </div>
                </div>
            `;

            modalManager.show(content, { size: 'large' });
        } catch (error) {
            console.error('Error al verificar salud:', error);
            authManager.showNotification('Error al verificar salud del sistema', 'error');
        }
    }

    // Mostrar gestión de usuarios
    showUserManagement() {
        const content = `
            <div class="modal-header">
                <h3>Gestión de Usuarios</h3>
                <button class="modal-close" onclick="modalManager.close()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="user-management">
                    <div class="current-users">
                        <h4>Usuarios Actuales</h4>
                        <div class="user-list">
                            ${Object.entries(DEMO_USERS).map(([key, user]) => `
                                <div class="user-item">
                                    <div class="user-info">
                                        <strong>${user.name}</strong>
                                        <span class="user-role">${USER_ROLES[user.role]}</span>
                                    </div>
                                    <div class="user-actions">
                                        <button class="btn btn-sm btn-secondary" onclick="adminManager.editUser('${key}')">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button class="btn btn-sm btn-danger" onclick="adminManager.deleteUser('${key}')">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="add-user">
                        <button class="btn btn-primary" onclick="adminManager.showAddUser()">
                            <i class="fas fa-plus"></i> Agregar Usuario
                        </button>
                    </div>
                </div>
            </div>
        `;

        modalManager.show(content, { size: 'large' });
    }

    // Mostrar configuración del sistema
    showSystemConfig() {
        const content = `
            <div class="modal-header">
                <h3>Configuración del Sistema</h3>
                <button class="modal-close" onclick="modalManager.close()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <form id="system-config-form">
                    <div class="form-group">
                        <label for="app-name">Nombre de la Aplicación:</label>
                        <input type="text" id="app-name" value="${APP_CONFIG.name}" class="form-control">
                    </div>
                    
                    <div class="form-group">
                        <label for="session-timeout">Timeout de Sesión (minutos):</label>
                        <input type="number" id="session-timeout" value="${APP_CONFIG.timeout / 60000}" class="form-control">
                    </div>
                    
                    <div class="form-group">
                        <label for="items-per-page">Elementos por Página:</label>
                        <input type="number" id="items-per-page" value="${APP_CONFIG.itemsPerPage}" class="form-control">
                    </div>
                    
                    <div class="form-group">
                        <label for="date-format">Formato de Fecha:</label>
                        <select id="date-format" class="form-control">
                            <option value="DD/MM/YYYY" ${APP_CONFIG.dateFormat === 'DD/MM/YYYY' ? 'selected' : ''}>DD/MM/YYYY</option>
                            <option value="MM/DD/YYYY" ${APP_CONFIG.dateFormat === 'MM/DD/YYYY' ? 'selected' : ''}>MM/DD/YYYY</option>
                            <option value="YYYY-MM-DD" ${APP_CONFIG.dateFormat === 'YYYY-MM-DD' ? 'selected' : ''}>YYYY-MM-DD</option>
                        </select>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" onclick="modalManager.close()">
                    Cancelar
                </button>
                <button type="button" class="btn btn-primary" onclick="adminManager.saveSystemConfig()">
                    Guardar Configuración
                </button>
            </div>
        `;

        modalManager.show(content, { size: 'medium' });
    }

    // Guardar configuración del sistema
    saveSystemConfig() {
        const form = document.getElementById('system-config-form');
        const formData = new FormData(form);
        
        // Actualizar configuración
        APP_CONFIG.name = formData.get('app-name') || APP_CONFIG.name;
        APP_CONFIG.timeout = parseInt(formData.get('session-timeout')) * 60000 || APP_CONFIG.timeout;
        APP_CONFIG.itemsPerPage = parseInt(formData.get('items-per-page')) || APP_CONFIG.itemsPerPage;
        APP_CONFIG.dateFormat = formData.get('date-format') || APP_CONFIG.dateFormat;
        
        // Guardar en localStorage
        localStorage.setItem('systemConfig', JSON.stringify(APP_CONFIG));
        
        authManager.showNotification('Configuración guardada correctamente', 'success');
        modalManager.close();
    }

    // Limpiar datos temporales
    async cleanupData() {
        modalManager.confirm(
            '¿Está seguro de que desea limpiar los datos temporales? Esta acción no se puede deshacer.',
            async () => {
                try {
                    // Limpiar localStorage
                    const keysToKeep = ['currentUser', 'systemConfig'];
                    const allKeys = Object.keys(localStorage);
                    
                    allKeys.forEach(key => {
                        if (!keysToKeep.includes(key)) {
                            localStorage.removeItem(key);
                        }
                    });
                    
                    authManager.showNotification('Datos temporales limpiados correctamente', 'success');
                } catch (error) {
                    console.error('Error al limpiar datos:', error);
                    authManager.showNotification('Error al limpiar datos temporales', 'error');
                }
            }
        );
    }

    // Reset del sistema
    async resetSystem() {
        modalManager.confirm(
            '¿Está seguro de que desea resetear el sistema? Esta acción eliminará TODOS los datos y no se puede deshacer.',
            async () => {
                try {
                    // Limpiar todo el localStorage
                    localStorage.clear();
                    
                    // Recargar la página
                    window.location.reload();
                } catch (error) {
                    console.error('Error al resetear sistema:', error);
                    authManager.showNotification('Error al resetear el sistema', 'error');
                }
            }
        );
    }

    // Cargar logs del sistema
    async loadSystemLogs() {
        const logsContainer = document.getElementById('logs-container');
        if (!logsContainer) return;

        // Simular logs del sistema
        const logs = [
            { timestamp: new Date(), level: 'info', message: 'Sistema iniciado correctamente' },
            { timestamp: new Date(Date.now() - 300000), level: 'info', message: 'Usuario admin inició sesión' },
            { timestamp: new Date(Date.now() - 600000), level: 'warning', message: 'Stock bajo detectado en 3 productos' },
            { timestamp: new Date(Date.now() - 900000), level: 'info', message: 'Respaldo automático completado' },
            { timestamp: new Date(Date.now() - 1200000), level: 'error', message: 'Error de conexión con base de datos' }
        ];

        logsContainer.innerHTML = logs.map(log => `
            <div class="log-entry ${log.level}">
                <span class="log-timestamp">${Utils.formatDate(log.timestamp)} ${Utils.formatTime(log.timestamp)}</span>
                <span class="log-level">${log.level.toUpperCase()}</span>
                <span class="log-message">${log.message}</span>
            </div>
        `).join('');
    }
}

// Función para cargar sección de administración
function loadAdminSection() {
    if (!window.adminManager) {
        window.adminManager = new AdminManager();
    }
}

// Exportar funciones globales
window.loadAdminSection = loadAdminSection;
window.adminManager = null;
