// Gestión de citas médicas
class AppointmentManager {
    constructor() {
        this.appointments = [];
        this.patients = [];
        this.currentPage = 1;
        this.itemsPerPage = APP_CONFIG.itemsPerPage;
        this.searchTerm = '';
        this.filterDate = '';
        this.filterStatus = '';
        this.init();
    }

    async init() {
        await this.loadData();
        this.setupEventListeners();
    }

    // Cargar datos necesarios
    async loadData() {
        try {
            Utils.showLoading('appointments-section');
            const [appointments, patients] = await Promise.all([
                AppointmentDB.getAll(),
                PatientDB.getAll()
            ]);
            
            // Enriquecer citas con datos de pacientes
            this.appointments = appointments.map(appointment => {
                const patient = patients.find(p => p.id === appointment.patient_id);
                return {
                    ...appointment,
                    patients: patient || null
                };
            });
            
            this.patients = patients;
            this.renderAppointments();
        } catch (error) {
            console.error('Error al cargar datos:', error);
            if (window.notificationService) {
                window.notificationService.error('Error al cargar citas: ' + error.message);
            } else {
                console.error('Error al cargar citas:', error);
            }
        } finally {
            Utils.hideLoading('appointments-section');
        }
    }

    // Configurar event listeners
    setupEventListeners() {
        // Búsqueda de citas
        const searchInput = document.getElementById('appointment-search');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this.searchTerm = e.target.value;
                this.currentPage = 1;
                this.renderAppointments();
            }, 300));
        }

        // Filtro por fecha
        const dateFilter = document.getElementById('date-filter');
        if (dateFilter) {
            dateFilter.addEventListener('change', (e) => {
                this.filterDate = e.target.value;
                this.currentPage = 1;
                this.renderAppointments();
            });
        }

        // Filtro por estado
        const statusFilter = document.getElementById('status-filter');
        if (statusFilter) {
            statusFilter.addEventListener('change', (e) => {
                this.filterStatus = e.target.value;
                this.currentPage = 1;
                this.renderAppointments();
            });
        }

        // Botón agregar cita
        const addAppointmentBtn = document.getElementById('add-appointment-btn');
        if (addAppointmentBtn) {
            addAppointmentBtn.addEventListener('click', () => {
                this.showAppointmentModal();
            });
        }
    }

    // Renderizar lista de citas
    renderAppointments() {
        const container = document.getElementById('appointments-section');
        if (!container) return;

        // Filtrar citas
        let filteredAppointments = this.appointments;

        if (this.searchTerm) {
            filteredAppointments = filteredAppointments.filter(appointment => {
                const patient = appointment.patients;
                const patientName = `${patient?.first_name || ''} ${patient?.last_name || ''}`.toLowerCase();
                return patientName.includes(this.searchTerm.toLowerCase()) ||
                       appointment.appointment_type?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                       appointment.notes?.toLowerCase().includes(this.searchTerm.toLowerCase());
            });
        }

        if (this.filterDate) {
            filteredAppointments = filteredAppointments.filter(appointment => 
                appointment.appointment_date === this.filterDate
            );
        }

        if (this.filterStatus) {
            filteredAppointments = filteredAppointments.filter(appointment => 
                appointment.status === this.filterStatus
            );
        }

        // Ordenar por fecha y hora
        filteredAppointments.sort((a, b) => {
            const dateA = new Date(`${a.appointment_date} ${a.appointment_time}`);
            const dateB = new Date(`${b.appointment_date} ${b.appointment_time}`);
            return dateA - dateB;
        });

        // Paginación
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const paginatedAppointments = filteredAppointments.slice(startIndex, endIndex);

        container.innerHTML = `
            <div class="section-header">
                <h2>Gestión de Citas</h2>
                <div class="section-actions">
                    <div class="filters-container">
                        <input type="text" id="appointment-search" placeholder="Buscar citas..." class="search-input">
                        <input type="date" id="date-filter" class="filter-input" placeholder="Filtrar por fecha">
                        <select id="status-filter" class="filter-input">
                            <option value="">Todos los estados</option>
                            <option value="scheduled">Programada</option>
                            <option value="completed">Completada</option>
                            <option value="cancelled">Cancelada</option>
                        </select>
                    </div>
                    <button id="add-appointment-btn" class="btn btn-primary">
                        <i class="fas fa-plus"></i> Nueva Cita
                    </button>
                </div>
            </div>

            <div class="table-container">
                <div class="table-header">
                    <h3>Lista de Citas (${filteredAppointments.length})</h3>
                    <div class="table-actions">
                        <button id="calendar-view-btn" class="btn btn-secondary">
                            <i class="fas fa-calendar"></i> Vista Calendario
                        </button>
                        <button id="export-appointments-btn" class="btn btn-secondary">
                            <i class="fas fa-download"></i> Exportar
                        </button>
                    </div>
                </div>
                
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Hora</th>
                                <th>Paciente</th>
                                <th>Tipo</th>
                                <th>Estado</th>
                                <th>Doctor</th>
                                <th>Notas</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${paginatedAppointments.map(appointment => this.renderAppointmentRow(appointment)).join('')}
                        </tbody>
                    </table>
                </div>

                ${this.renderPagination(filteredAppointments.length)}
            </div>
        `;

        // Reconfigurar event listeners
        this.setupEventListeners();
        this.setupTableEventListeners();
    }

    // Renderizar fila de cita
    renderAppointmentRow(appointment) {
        const patient = appointment.patients;
        const patientName = patient ? Utils.formatFullName(patient.first_name, patient.last_name) : 'Paciente no encontrado';
        const appointmentDate = Utils.formatDate(appointment.appointment_date);
        const appointmentTime = Utils.formatTime(appointment.appointment_time);
        const statusText = APP_STATES.appointments[appointment.status] || appointment.status;
        const statusClass = appointment.status;

        return `
            <tr>
                <td>${appointmentDate}</td>
                <td>${appointmentTime}</td>
                <td>
                    <div class="patient-info">
                        <strong>${patientName}</strong>
                        ${patient?.phone ? `<br><small>${patient.phone}</small>` : ''}
                    </div>
                </td>
                <td>${appointment.appointment_type || '-'}</td>
                <td><span class="status ${statusClass}">${statusText}</span></td>
                <td>${appointment.doctors?.name || '-'}</td>
                <td>${appointment.notes ? appointment.notes.substring(0, 50) + '...' : '-'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="appointmentManager.viewAppointment('${appointment.id}')">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="appointmentManager.editAppointment('${appointment.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        ${appointment.status === 'scheduled' ? `
                            <button class="btn btn-sm btn-success" onclick="appointmentManager.completeAppointment('${appointment.id}')">
                                <i class="fas fa-check"></i>
                            </button>
                        ` : ''}
                        <button class="btn btn-sm btn-danger" onclick="appointmentManager.cancelAppointment('${appointment.id}')">
                            <i class="fas fa-times"></i>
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
                        onclick="appointmentManager.goToPage(${this.currentPage - 1})">
                    <i class="fas fa-chevron-left"></i>
                </button>
                
                <span class="page-info">
                    Página ${this.currentPage} de ${totalPages}
                </span>
                
                <button class="btn btn-sm" ${this.currentPage === totalPages ? 'disabled' : ''} 
                        onclick="appointmentManager.goToPage(${this.currentPage + 1})">
                    <i class="fas fa-chevron-right"></i>
                </button>
            </div>
        `;
    }

    // Configurar event listeners de la tabla
    setupTableEventListeners() {
        // Vista calendario
        const calendarBtn = document.getElementById('calendar-view-btn');
        if (calendarBtn) {
            calendarBtn.addEventListener('click', () => {
                this.showCalendarView();
            });
        }

        // Exportar citas
        const exportBtn = document.getElementById('export-appointments-btn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportAppointments();
            });
        }
    }

    // Ir a página específica
    goToPage(page) {
        const totalPages = Math.ceil(this.appointments.length / this.itemsPerPage);
        if (page >= 1 && page <= totalPages) {
            this.currentPage = page;
            this.renderAppointments();
        }
    }

    // Mostrar modal de cita
    showAppointmentModal(appointment = null) {
        const isEdit = appointment !== null;
        const title = isEdit ? 'Editar Cita' : 'Nueva Cita';

        const formContent = `
            <div class="form-row">
                <div class="form-group">
                    <label for="patient_id">Paciente *</label>
                    <select id="patient_id" name="patient_id" required>
                        <option value="">Seleccionar paciente...</option>
                        ${this.patients.map(patient => `
                            <option value="${patient.id}" ${appointment?.patient_id === patient.id ? 'selected' : ''}>
                                ${Utils.formatFullName(patient.first_name, patient.last_name)}
                            </option>
                        `).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label for="doctor_id">Doctor</label>
                    <select id="doctor_id" name="doctor_id">
                        <option value="">Seleccionar doctor...</option>
                        <option value="doctor" ${appointment?.doctor_id === 'doctor' ? 'selected' : ''}>Dr. Juan Pérez</option>
                    </select>
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="appointment_date">Fecha *</label>
                    <input type="date" id="appointment_date" name="appointment_date" required 
                           value="${appointment?.appointment_date || ''}">
                </div>
                <div class="form-group">
                    <label for="appointment_time">Hora *</label>
                    <input type="time" id="appointment_time" name="appointment_time" required 
                           value="${appointment?.appointment_time || ''}">
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="appointment_type">Tipo de Tratamiento</label>
                    <select id="appointment_type" name="appointment_type">
                        <option value="">Seleccionar...</option>
                        <option value="consulta" ${appointment?.appointment_type === 'consulta' ? 'selected' : ''}>Consulta</option>
                        <option value="limpieza" ${appointment?.appointment_type === 'limpieza' ? 'selected' : ''}>Limpieza</option>
                        <option value="extraccion" ${appointment?.appointment_type === 'extraccion' ? 'selected' : ''}>Extracción</option>
                        <option value="empaste" ${appointment?.appointment_type === 'empaste' ? 'selected' : ''}>Empaste</option>
                        <option value="ortodoncia" ${appointment?.appointment_type === 'ortodoncia' ? 'selected' : ''}>Ortodoncia</option>
                        <option value="cirugia" ${appointment?.appointment_type === 'cirugia' ? 'selected' : ''}>Cirugía</option>
                        <option value="otros" ${appointment?.appointment_type === 'otros' ? 'selected' : ''}>Otros</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="status">Estado</label>
                    <select id="status" name="status">
                        <option value="scheduled" ${appointment?.status === 'scheduled' ? 'selected' : ''}>Programada</option>
                        <option value="completed" ${appointment?.status === 'completed' ? 'selected' : ''}>Completada</option>
                        <option value="cancelled" ${appointment?.status === 'cancelled' ? 'selected' : ''}>Cancelada</option>
                    </select>
                </div>
            </div>
            
            <div class="form-group">
                <label for="notes">Notas</label>
                <textarea id="notes" name="notes" rows="4">${appointment?.notes || ''}</textarea>
            </div>
        `;

        modalManager.form(title, formContent, (formData) => {
            this.saveAppointment(appointment?.id, formData);
        });
    }

    // Guardar cita
    async saveAppointment(appointmentId = null, formData) {
        try {
            const appointmentData = {
                patient_id: formData.get('patient_id'),
                doctor_id: formData.get('doctor_id'),
                appointment_date: formData.get('appointment_date'),
                appointment_time: formData.get('appointment_time'),
                appointment_type: formData.get('appointment_type'),
                status: formData.get('status') || 'scheduled',
                notes: formData.get('notes'),
                updated_at: new Date().toISOString()
            };

            // Validaciones
            if (!appointmentData.patient_id || !appointmentData.appointment_date || !appointmentData.appointment_time) {
                throw new Error('Paciente, fecha y hora son obligatorios');
            }

            // Verificar disponibilidad (simplificado)
            const existingAppointment = this.appointments.find(apt => 
                apt.appointment_date === appointmentData.appointment_date &&
                apt.appointment_time === appointmentData.appointment_time &&
                apt.id !== appointmentId &&
                apt.status !== 'cancelled'
            );

            if (existingAppointment) {
                throw new Error('Ya existe una cita en esa fecha y hora');
            }

            let savedAppointment;
            if (appointmentId) {
                savedAppointment = await AppointmentDB.update(appointmentId, appointmentData);
                authManager.showNotification('Cita actualizada correctamente', 'success');
            } else {
                savedAppointment = await AppointmentDB.create(appointmentData);
                authManager.showNotification('Cita creada correctamente', 'success');
            }

            // Actualizar lista
            await this.loadData();
            modalManager.close();

        } catch (error) {
            console.error('Error al guardar cita:', error);
            authManager.showNotification('Error al guardar cita: ' + error.message, 'error');
        }
    }

    // Ver cita
    viewAppointment(appointmentId) {
        const appointment = this.appointments.find(apt => apt.id === appointmentId);
        if (!appointment) return;

        const patient = appointment.patients;
        const patientName = patient ? Utils.formatFullName(patient.first_name, patient.last_name) : 'Paciente no encontrado';
        const appointmentDate = Utils.formatDate(appointment.appointment_date);
        const appointmentTime = Utils.formatTime(appointment.appointment_time);
        const statusText = APP_STATES.appointments[appointment.status] || appointment.status;

        const content = `
            <div class="modal-header">
                <h3>Detalles de la Cita</h3>
                <button class="modal-close" onclick="modalManager.close()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <div class="appointment-details">
                <div class="appointment-header">
                    <h2>Cita del ${appointmentDate}</h2>
                    <div class="appointment-actions">
                        <button class="btn btn-primary" onclick="appointmentManager.editAppointment('${appointment.id}')">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        ${appointment.status === 'scheduled' ? `
                            <button class="btn btn-success" onclick="appointmentManager.completeAppointment('${appointment.id}')">
                                <i class="fas fa-check"></i> Completar
                            </button>
                        ` : ''}
                    </div>
                </div>
                
                <div class="details-grid">
                    <div class="detail-section">
                        <h4>Información de la Cita</h4>
                        <div class="detail-item">
                            <label>Fecha:</label>
                            <span>${appointmentDate}</span>
                        </div>
                        <div class="detail-item">
                            <label>Hora:</label>
                            <span>${appointmentTime}</span>
                        </div>
                        <div class="detail-item">
                            <label>Tipo de tratamiento:</label>
                            <span>${appointment.appointment_type || 'No especificado'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Estado:</label>
                            <span class="status ${appointment.status}">${statusText}</span>
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h4>Información del Paciente</h4>
                        <div class="detail-item">
                            <label>Nombre:</label>
                            <span>${patientName}</span>
                        </div>
                        <div class="detail-item">
                            <label>Teléfono:</label>
                            <span>${patient?.phone || 'No especificado'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Email:</label>
                            <span>${patient?.email || 'No especificado'}</span>
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h4>Información Médica</h4>
                        <div class="detail-item">
                            <label>Doctor:</label>
                            <span>${appointment.doctors?.name || 'No asignado'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Notas:</label>
                            <span>${appointment.notes || 'Sin notas'}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        modalManager.show(content);
    }

    // Editar cita
    editAppointment(appointmentId) {
        const appointment = this.appointments.find(apt => apt.id === appointmentId);
        if (appointment) {
            modalManager.close();
            setTimeout(() => {
                this.showAppointmentModal(appointment);
            }, 300);
        }
    }

    // Completar cita
    async completeAppointment(appointmentId) {
        try {
            await AppointmentDB.update(appointmentId, { 
                status: 'completed',
                updated_at: new Date().toISOString()
            });
            
            authManager.showNotification('Cita completada correctamente', 'success');
            await this.loadData();
        } catch (error) {
            console.error('Error al completar cita:', error);
            authManager.showNotification('Error al completar cita', 'error');
        }
    }

    // Cancelar cita
    async cancelAppointment(appointmentId) {
        modalManager.confirm(
            '¿Está seguro de que desea cancelar esta cita?',
            async () => {
                try {
                    await AppointmentDB.update(appointmentId, { 
                        status: 'cancelled',
                        updated_at: new Date().toISOString()
                    });
                    
                    authManager.showNotification('Cita cancelada correctamente', 'success');
                    await this.loadData();
                } catch (error) {
                    console.error('Error al cancelar cita:', error);
                    authManager.showNotification('Error al cancelar cita', 'error');
                }
            }
        );
    }

    // Mostrar vista calendario
    showCalendarView() {
        const content = `
            <div class="modal-header">
                <h3>Vista Calendario</h3>
                <button class="modal-close" onclick="modalManager.close()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div id="calendar-container">
                    <div class="calendar-grid">
                        ${this.renderCalendar()}
                    </div>
                </div>
            </div>
        `;

        modalManager.show(content, { size: 'large' });
    }

    // Renderizar calendario
    renderCalendar() {
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        
        const firstDay = new Date(currentYear, currentMonth, 1);
        const lastDay = new Date(currentYear, currentMonth + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDay = firstDay.getDay();

        let calendarHTML = `
            <div class="calendar-header">
                <h4>${Utils.getMonthName(today)} ${currentYear}</h4>
            </div>
            <div class="calendar-days">
                <div class="day-header">Dom</div>
                <div class="day-header">Lun</div>
                <div class="day-header">Mar</div>
                <div class="day-header">Mié</div>
                <div class="day-header">Jue</div>
                <div class="day-header">Vie</div>
                <div class="day-header">Sáb</div>
            </div>
            <div class="calendar-body">
        `;

        // Días vacíos al inicio
        for (let i = 0; i < startingDay; i++) {
            calendarHTML += '<div class="calendar-day empty"></div>';
        }

        // Días del mes
        for (let day = 1; day <= daysInMonth; day++) {
            const date = `${currentYear}-${(currentMonth + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
            const dayAppointments = this.appointments.filter(apt => apt.appointment_date === date);
            
            calendarHTML += `
                <div class="calendar-day ${day === today.getDate() ? 'today' : ''}" data-date="${date}">
                    <div class="day-number">${day}</div>
                    <div class="day-appointments">
                        ${dayAppointments.map(apt => `
                            <div class="appointment-dot ${apt.status}" title="${apt.patients?.first_name} ${apt.patients?.last_name} - ${Utils.formatTime(apt.appointment_time)}"></div>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        calendarHTML += '</div></div>';
        return calendarHTML;
    }

    // Exportar citas
    exportAppointments() {
        try {
            const exportData = this.appointments.map(appointment => ({
                'Fecha': Utils.formatDate(appointment.appointment_date),
                'Hora': Utils.formatTime(appointment.appointment_time),
                'Paciente': appointment.patients ? Utils.formatFullName(appointment.patients.first_name, appointment.patients.last_name) : '',
                'Teléfono': appointment.patients?.phone || '',
                'Tipo': appointment.appointment_type || '',
                'Estado': APP_STATES.appointments[appointment.status] || appointment.status,
                'Doctor': appointment.doctors?.name || '',
                'Notas': appointment.notes || ''
            }));

            Utils.exportToCSV(exportData, `citas_${Utils.formatDate(new Date(), 'YYYY-MM-DD')}.csv`);
            authManager.showNotification('Citas exportadas correctamente', 'success');
        } catch (error) {
            console.error('Error al exportar citas:', error);
            authManager.showNotification('Error al exportar citas', 'error');
        }
    }
}

// Función para cargar sección de citas
function loadAppointmentsSection() {
    if (!window.appointmentManager) {
        window.appointmentManager = new AppointmentManager();
    }
}

// Exportar funciones globales
window.loadAppointmentsSection = loadAppointmentsSection;
window.appointmentManager = null;
