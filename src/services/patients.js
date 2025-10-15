// Gestión de pacientes
class PatientManager {
    constructor() {
        this.patients = [];
        this.currentPage = 1;
        this.itemsPerPage = APP_CONFIG.itemsPerPage;
        this.searchTerm = '';
        this.init();
    }

    async init() {
        await this.loadPatients();
        this.setupEventListeners();
    }

    // Cargar pacientes desde la base de datos
    async loadPatients() {
        try {
            Utils.showLoading('patients-section');
            this.patients = await PatientDB.getAll();
            this.renderPatients();
        } catch (error) {
            console.error('Error al cargar pacientes:', error);
            authManager.showNotification('Error al cargar pacientes', 'error');
        } finally {
            Utils.hideLoading('patients-section');
        }
    }

    // Configurar event listeners
    setupEventListeners() {
        // Búsqueda de pacientes
        const searchInput = document.getElementById('patient-search');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this.searchTerm = e.target.value;
                this.currentPage = 1;
                this.renderPatients();
            }, 300));
        }

        // Botón agregar paciente
        const addPatientBtn = document.getElementById('add-patient-btn');
        if (addPatientBtn) {
            addPatientBtn.addEventListener('click', () => {
                this.showPatientModal();
            });
        }
    }

    // Renderizar lista de pacientes
    renderPatients() {
        const container = document.getElementById('patients-section');
        if (!container) return;

        // Filtrar pacientes
        const filteredPatients = this.searchTerm 
            ? this.patients.filter(patient => 
                `${patient.first_name} ${patient.last_name}`.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                patient.phone?.includes(this.searchTerm) ||
                patient.email?.toLowerCase().includes(this.searchTerm.toLowerCase())
              )
            : this.patients;

        // Paginación
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const paginatedPatients = filteredPatients.slice(startIndex, endIndex);

        container.innerHTML = `
            <div class="section-header">
                <h2>Gestión de Pacientes</h2>
                <div class="section-actions">
                    <div class="search-container">
                        <input type="text" id="patient-search" placeholder="Buscar pacientes..." class="search-input">
                        <i class="fas fa-search search-icon"></i>
                    </div>
                    <button id="add-patient-btn" class="btn btn-primary">
                        <i class="fas fa-plus"></i> Nuevo Paciente
                    </button>
                </div>
            </div>

            <div class="table-container">
                <div class="table-header">
                    <h3>Lista de Pacientes (${filteredPatients.length})</h3>
                    <div class="table-actions">
                        <button id="export-patients-btn" class="btn btn-secondary">
                            <i class="fas fa-download"></i> Exportar
                        </button>
                    </div>
                </div>
                
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Nombre</th>
                                <th>Teléfono</th>
                                <th>Email</th>
                                <th>Edad</th>
                                <th>Seguro</th>
                                <th>Fecha Registro</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${paginatedPatients.map(patient => this.renderPatientRow(patient)).join('')}
                        </tbody>
                    </table>
                </div>

                ${this.renderPagination(filteredPatients.length)}
            </div>
        `;

        // Reconfigurar event listeners
        this.setupEventListeners();
        this.setupTableEventListeners();
    }

    // Renderizar fila de paciente
    renderPatientRow(patient) {
        const age = Utils.calculateAge(patient.birth_date);
        const fullName = Utils.formatFullName(patient.first_name, patient.last_name);
        const registrationDate = Utils.formatDate(patient.created_at);

        return `
            <tr>
                <td>
                    <div class="patient-info">
                        <strong>${fullName}</strong>
                        ${patient.gender ? `<span class="gender-badge">${patient.gender}</span>` : ''}
                    </div>
                </td>
                <td>${patient.phone || '-'}</td>
                <td>${patient.email || '-'}</td>
                <td>${age ? `${age} años` : '-'}</td>
                <td>${patient.insurance || '-'}</td>
                <td>${registrationDate}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="patientManager.viewPatient('${patient.id}')">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="patientManager.editPatient('${patient.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="patientManager.deletePatient('${patient.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    // Renderizar paginación
    renderPagination(totalItems) {
        const totalPages = Math.ceil(totalItems / this.itemsPerPage);
        if (totalPages <= 1) return '';

        return `
            <div class="pagination">
                <button class="btn btn-sm" ${this.currentPage === 1 ? 'disabled' : ''} 
                        onclick="patientManager.goToPage(${this.currentPage - 1})">
                    <i class="fas fa-chevron-left"></i>
                </button>
                
                <span class="page-info">
                    Página ${this.currentPage} de ${totalPages}
                </span>
                
                <button class="btn btn-sm" ${this.currentPage === totalPages ? 'disabled' : ''} 
                        onclick="patientManager.goToPage(${this.currentPage + 1})">
                    <i class="fas fa-chevron-right"></i>
                </button>
            </div>
        `;
    }

    // Configurar event listeners de la tabla
    setupTableEventListeners() {
        // Exportar pacientes
        const exportBtn = document.getElementById('export-patients-btn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportPatients();
            });
        }
    }

    // Ir a página específica
    goToPage(page) {
        const totalPages = Math.ceil(this.patients.length / this.itemsPerPage);
        if (page >= 1 && page <= totalPages) {
            this.currentPage = page;
            this.renderPatients();
        }
    }

    // Mostrar modal de paciente
    showPatientModal(patient = null) {
        const modal = document.getElementById('modal-overlay');
        const modalContent = document.getElementById('modal-content');
        
        const isEdit = patient !== null;
        const title = isEdit ? 'Editar Paciente' : 'Nuevo Paciente';

        modalContent.innerHTML = `
            <div class="modal-header">
                <h3>${title}</h3>
                <button class="modal-close" onclick="closeModal()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <form id="patient-form" class="patient-form">
                <div class="form-row">
                    <div class="form-group">
                        <label for="first_name">Nombre *</label>
                        <input type="text" id="first_name" name="first_name" required 
                               value="${patient?.first_name || ''}">
                    </div>
                    <div class="form-group">
                        <label for="last_name">Apellido *</label>
                        <input type="text" id="last_name" name="last_name" required 
                               value="${patient?.last_name || ''}">
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="phone">Teléfono</label>
                        <input type="tel" id="phone" name="phone" 
                               value="${patient?.phone || ''}">
                    </div>
                    <div class="form-group">
                        <label for="email">Email</label>
                        <input type="email" id="email" name="email" 
                               value="${patient?.email || ''}">
                    </div>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="birth_date">Fecha de Nacimiento</label>
                        <input type="date" id="birth_date" name="birth_date" 
                               value="${patient?.birth_date || ''}">
                    </div>
                    <div class="form-group">
                        <label for="gender">Género</label>
                        <select id="gender" name="gender">
                            <option value="">Seleccionar...</option>
                            <option value="M" ${patient?.gender === 'M' ? 'selected' : ''}>Masculino</option>
                            <option value="F" ${patient?.gender === 'F' ? 'selected' : ''}>Femenino</option>
                            <option value="O" ${patient?.gender === 'O' ? 'selected' : ''}>Otro</option>
                        </select>
                    </div>
                </div>
                
                <div class="form-group">
                    <label for="address">Dirección</label>
                    <textarea id="address" name="address" rows="3">${patient?.address || ''}</textarea>
                </div>
                
                <div class="form-group">
                    <label for="emergency_contact">Contacto de Emergencia</label>
                    <textarea id="emergency_contact" name="emergency_contact" rows="2">${patient?.emergency_contact || ''}</textarea>
                </div>
                
                <div class="form-row">
                    <div class="form-group">
                        <label for="allergies">Alergias</label>
                        <textarea id="allergies" name="allergies" rows="2">${patient?.allergies || ''}</textarea>
                    </div>
                    <div class="form-group">
                        <label for="insurance">Seguro Médico</label>
                        <input type="text" id="insurance" name="insurance" 
                               value="${patient?.insurance || ''}">
                    </div>
                </div>
                
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="closeModal()">
                        Cancelar
                    </button>
                    <button type="submit" class="btn btn-primary">
                        ${isEdit ? 'Actualizar' : 'Guardar'}
                    </button>
                </div>
            </form>
        `;

        modal.classList.add('active');

        // Configurar formulario
        const form = document.getElementById('patient-form');
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.savePatient(patient?.id);
        });
    }

    // Guardar paciente
    async savePatient(patientId = null) {
        try {
            const form = document.getElementById('patient-form');
            const formData = new FormData(form);
            
            const patientData = {
                first_name: formData.get('first_name'),
                last_name: formData.get('last_name'),
                phone: formData.get('phone'),
                email: formData.get('email'),
                birth_date: formData.get('birth_date'),
                gender: formData.get('gender'),
                address: formData.get('address'),
                emergency_contact: formData.get('emergency_contact'),
                allergies: formData.get('allergies'),
                insurance: formData.get('insurance'),
                updated_at: new Date().toISOString()
            };

            // Validaciones
            if (!patientData.first_name || !patientData.last_name) {
                throw new Error('Nombre y apellido son obligatorios');
            }

            if (patientData.email && !Utils.isValidEmail(patientData.email)) {
                throw new Error('Email inválido');
            }

            if (patientData.phone && !Utils.isValidPhone(patientData.phone)) {
                throw new Error('Teléfono inválido');
            }

            let savedPatient;
            if (patientId) {
                savedPatient = await PatientDB.update(patientId, patientData);
                authManager.showNotification('Paciente actualizado correctamente', 'success');
            } else {
                savedPatient = await PatientDB.create(patientData);
                authManager.showNotification('Paciente creado correctamente', 'success');
            }

            // Actualizar lista
            await this.loadPatients();
            closeModal();

        } catch (error) {
            console.error('Error al guardar paciente:', error);
            authManager.showNotification('Error al guardar paciente: ' + error.message, 'error');
        }
    }

    // Ver paciente
    async viewPatient(patientId) {
        try {
            const patient = await PatientDB.getById(patientId);
            this.showPatientDetails(patient);
        } catch (error) {
            console.error('Error al obtener paciente:', error);
            authManager.showNotification('Error al cargar paciente', 'error');
        }
    }

    // Mostrar detalles del paciente
    showPatientDetails(patient) {
        const modal = document.getElementById('modal-overlay');
        const modalContent = document.getElementById('modal-content');
        
        const age = Utils.calculateAge(patient.birth_date);
        const fullName = Utils.formatFullName(patient.first_name, patient.last_name);
        const registrationDate = Utils.formatDate(patient.created_at);

        modalContent.innerHTML = `
            <div class="modal-header">
                <h3>Detalles del Paciente</h3>
                <button class="modal-close" onclick="closeModal()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <div class="patient-details">
                <div class="patient-header">
                    <h2>${fullName}</h2>
                    <div class="patient-actions">
                        <button class="btn btn-primary" onclick="patientManager.editPatient('${patient.id}')">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button class="btn btn-secondary" onclick="patientManager.viewAppointments('${patient.id}')">
                            <i class="fas fa-calendar"></i> Ver Citas
                        </button>
                    </div>
                </div>
                
                <div class="details-grid">
                    <div class="detail-section">
                        <h4>Información Personal</h4>
                        <div class="detail-item">
                            <label>Nombre completo:</label>
                            <span>${fullName}</span>
                        </div>
                        <div class="detail-item">
                            <label>Fecha de nacimiento:</label>
                            <span>${Utils.formatDate(patient.birth_date)} ${age ? `(${age} años)` : ''}</span>
                        </div>
                        <div class="detail-item">
                            <label>Género:</label>
                            <span>${patient.gender || 'No especificado'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Dirección:</label>
                            <span>${patient.address || 'No especificada'}</span>
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h4>Contacto</h4>
                        <div class="detail-item">
                            <label>Teléfono:</label>
                            <span>${patient.phone || 'No especificado'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Email:</label>
                            <span>${patient.email || 'No especificado'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Contacto de emergencia:</label>
                            <span>${patient.emergency_contact || 'No especificado'}</span>
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h4>Información Médica</h4>
                        <div class="detail-item">
                            <label>Alergias:</label>
                            <span>${patient.allergies || 'Ninguna'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Seguro médico:</label>
                            <span>${patient.insurance || 'No especificado'}</span>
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
                            <span>${Utils.formatDate(patient.updated_at)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        modal.classList.add('active');
    }

    // Editar paciente
    editPatient(patientId) {
        const patient = this.patients.find(p => p.id === patientId);
        if (patient) {
            closeModal();
            setTimeout(() => {
                this.showPatientModal(patient);
            }, 300);
        }
    }

    // Eliminar paciente
    async deletePatient(patientId) {
        if (!confirm('¿Está seguro de que desea eliminar este paciente?')) {
            return;
        }

        try {
            await PatientDB.delete(patientId);
            authManager.showNotification('Paciente eliminado correctamente', 'success');
            await this.loadPatients();
        } catch (error) {
            console.error('Error al eliminar paciente:', error);
            authManager.showNotification('Error al eliminar paciente', 'error');
        }
    }

    // Ver citas del paciente
    viewAppointments(patientId) {
        // Implementar navegación a citas con filtro por paciente
        navigateToSection('appointments');
        // Aquí se podría implementar un filtro específico para el paciente
    }

    // Exportar pacientes
    exportPatients() {
        try {
            const exportData = this.patients.map(patient => ({
                'Nombre': Utils.formatFullName(patient.first_name, patient.last_name),
                'Teléfono': patient.phone || '',
                'Email': patient.email || '',
                'Fecha de Nacimiento': Utils.formatDate(patient.birth_date),
                'Género': patient.gender || '',
                'Dirección': patient.address || '',
                'Contacto de Emergencia': patient.emergency_contact || '',
                'Alergias': patient.allergies || '',
                'Seguro': patient.insurance || '',
                'Fecha de Registro': Utils.formatDate(patient.created_at)
            }));

            Utils.exportToCSV(exportData, `pacientes_${Utils.formatDate(new Date(), 'YYYY-MM-DD')}.csv`);
            authManager.showNotification('Pacientes exportados correctamente', 'success');
        } catch (error) {
            console.error('Error al exportar pacientes:', error);
            authManager.showNotification('Error al exportar pacientes', 'error');
        }
    }
}

// Función para cargar sección de pacientes
function loadPatientsSection() {
    if (!window.patientManager) {
        window.patientManager = new PatientManager();
    }
}

// Función para cerrar modal
function closeModal() {
    const modal = document.getElementById('modal-overlay');
    modal.classList.remove('active');
}

// Exportar funciones globales
window.loadPatientsSection = loadPatientsSection;
window.closeModal = closeModal;
window.patientManager = null;
