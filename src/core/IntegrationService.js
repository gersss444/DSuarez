/**
 * Servicio de Integración para Dentis Suarez
 * Demuestra cómo usar todos los servicios core juntos
 */

class IntegrationService {
    constructor() {
        this.services = {
            state: window.stateManager,
            validator: window.validatorService,
            sanitizer: window.sanitizerService,
            notification: window.notificationService,
            modal: window.modalManager,
            auth: window.authManager,
            router: window.router,
            utils: window.utils
        };
        this.init();
    }

    init() {
        console.log('🔗 IntegrationService inicializado');
        this.setupGlobalHelpers();
    }

    /**
     * Configurar helpers globales para facilitar el uso
     */
    setupGlobalHelpers() {
        // Helper para crear paciente
        window.createPatient = (data) => this.createPatient(data);
        
        // Helper para crear cita
        window.createAppointment = (data) => this.createAppointment(data);
        
        // Helper para mostrar notificación rápida
        window.notify = (type, title, message, options) => {
            return this.services.notification.show(type, title, message, options);
        };
        
        // Helper para validar datos
        window.validate = (schema, data) => {
            return this.services.validator.validate(schema, data);
        };
        
        // Helper para sanitizar datos
        window.sanitize = (data, schema) => {
            return this.services.sanitizer.sanitizeObject(data, schema);
        };
    }

    /**
     * Crear paciente con validación y sanitización completa
     * @param {Object} patientData - Datos del paciente
     * @returns {Promise<Object>} - Resultado de la operación
     */
    async createPatient(patientData) {
        try {
            // 1. Sanitizar datos de entrada
            const sanitizedData = this.services.sanitizer.sanitizePatientData(patientData);
            
            // 2. Validar datos
            const validation = this.services.validator.validate('patient', sanitizedData);
            
            if (!validation.isValid) {
                const errorMessages = validation.errors.map(error => error.message).join('\n');
                this.services.notification.error('Error de Validación', errorMessages, {
                    actions: [
                        {
                            id: 'retry',
                            text: 'Reintentar',
                            callback: () => this.createPatient(patientData)
                        }
                    ]
                });
                return { success: false, errors: validation.errors };
            }

            // 3. Mostrar loading
            this.services.notification.info('Creando Paciente', 'Procesando datos del paciente...', {
                persistent: true
            });

            // 4. Simular guardado (en una implementación real sería una llamada a API)
            await this.simulateSave('patient', sanitizedData);

            // 5. Actualizar estado global
            const currentPatients = this.services.state.getState('data.patients') || [];
            const newPatient = {
                ...sanitizedData,
                id: this.services.utils.generateId('patient'),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            this.services.state.setState('data.patients', [...currentPatients, newPatient]);

            // 6. Mostrar éxito
            this.services.notification.success('Paciente Creado', 
                `Paciente ${newPatient.name} creado exitosamente`, {
                actions: [
                    {
                        id: 'view',
                        text: 'Ver Paciente',
                        callback: () => this.viewPatient(newPatient.id)
                    },
                    {
                        id: 'create_appointment',
                        text: 'Crear Cita',
                        callback: () => this.createAppointmentForPatient(newPatient.id)
                    }
                ]
            });

            return { success: true, data: newPatient };

        } catch (error) {
            this.services.notification.error('Error', 
                `Error al crear paciente: ${error.message}`, {
                actions: [
                    {
                        id: 'report',
                        text: 'Reportar Error',
                        callback: () => this.reportError(error)
                    }
                ]
            });
            
            return { success: false, error: error.message };
        }
    }

    /**
     * Crear cita con validación completa
     * @param {Object} appointmentData - Datos de la cita
     * @returns {Promise<Object>} - Resultado de la operación
     */
    async createAppointment(appointmentData) {
        try {
            // 1. Sanitizar datos
            const sanitizedData = this.services.sanitizer.sanitizeAppointmentData(appointmentData);
            
            // 2. Validar datos
            const validation = this.services.validator.validate('appointment', sanitizedData);
            
            if (!validation.isValid) {
                const errorMessages = validation.errors.map(error => error.message).join('\n');
                this.services.notification.error('Error de Validación', errorMessages);
                return { success: false, errors: validation.errors };
            }

            // 3. Verificar disponibilidad
            const isAvailable = await this.checkAvailability(sanitizedData.date, sanitizedData.time);
            if (!isAvailable) {
                this.services.notification.warning('Horario No Disponible', 
                    'El horario seleccionado no está disponible', {
                    actions: [
                        {
                            id: 'select_other',
                            text: 'Seleccionar Otro',
                            callback: () => this.showAvailabilityModal(sanitizedData)
                        }
                    ]
                });
                return { success: false, error: 'Horario no disponible' };
            }

            // 4. Mostrar loading
            this.services.notification.info('Creando Cita', 'Programando cita...', {
                persistent: true
            });

            // 5. Simular guardado
            await this.simulateSave('appointment', sanitizedData);

            // 6. Actualizar estado
            const currentAppointments = this.services.state.getState('data.appointments') || [];
            const newAppointment = {
                ...sanitizedData,
                id: this.services.utils.generateId('appointment'),
                status: 'scheduled',
                createdAt: new Date().toISOString()
            };
            
            this.services.state.setState('data.appointments', [...currentAppointments, newAppointment]);

            // 7. Mostrar éxito
            this.services.notification.success('Cita Programada', 
                `Cita programada para ${this.services.utils.formatDate(newAppointment.date)}`, {
                actions: [
                    {
                        id: 'view_calendar',
                        text: 'Ver Calendario',
                        callback: () => this.services.router.navigateTo('appointments')
                    },
                    {
                        id: 'send_reminder',
                        text: 'Enviar Recordatorio',
                        callback: () => this.sendReminder(newAppointment.id)
                    }
                ]
            });

            return { success: true, data: newAppointment };

        } catch (error) {
            this.services.notification.error('Error', 
                `Error al crear cita: ${error.message}`);
            return { success: false, error: error.message };
        }
    }

    /**
     * Crear cita para un paciente específico
     * @param {string} patientId - ID del paciente
     */
    createAppointmentForPatient(patientId) {
        const patients = this.services.state.getState('data.patients') || [];
        const patient = patients.find(p => p.id === patientId);
        
        if (!patient) {
            this.services.notification.error('Error', 'Paciente no encontrado');
            return;
        }

        // Mostrar modal para crear cita
        this.services.modal.custom('Crear Cita', `
            <div class="form-group">
                <label>Paciente:</label>
                <input type="text" value="${patient.name}" readonly class="form-control">
            </div>
            <div class="form-group">
                <label>Fecha:</label>
                <input type="date" id="appointment-date" class="form-control" required>
            </div>
            <div class="form-group">
                <label>Hora:</label>
                <input type="time" id="appointment-time" class="form-control" required>
            </div>
            <div class="form-group">
                <label>Tipo de Cita:</label>
                <select id="appointment-type" class="form-control" required>
                    <option value="consulta">Consulta</option>
                    <option value="limpieza">Limpieza</option>
                    <option value="extraccion">Extracción</option>
                    <option value="ortodoncia">Ortodoncia</option>
                    <option value="cirugia">Cirugía</option>
                    <option value="otro">Otro</option>
                </select>
            </div>
            <div class="form-group">
                <label>Duración (minutos):</label>
                <input type="number" id="appointment-duration" value="60" min="15" max="480" class="form-control" required>
            </div>
            <div class="form-group">
                <label>Notas:</label>
                <textarea id="appointment-notes" class="form-control" rows="3"></textarea>
            </div>
        `, {
            confirmText: 'Crear Cita',
            cancelText: 'Cancelar',
            onConfirm: () => {
                const formData = {
                    patientId: patientId,
                    date: document.getElementById('appointment-date').value,
                    time: document.getElementById('appointment-time').value,
                    type: document.getElementById('appointment-type').value,
                    duration: parseInt(document.getElementById('appointment-duration').value),
                    notes: document.getElementById('appointment-notes').value
                };
                
                this.createAppointment(formData);
            }
        });
    }

    /**
     * Ver paciente
     * @param {string} patientId - ID del paciente
     */
    viewPatient(patientId) {
        const patients = this.services.state.getState('data.patients') || [];
        const patient = patients.find(p => p.id === patientId);
        
        if (!patient) {
            this.services.notification.error('Error', 'Paciente no encontrado');
            return;
        }

        this.services.modal.info('Información del Paciente', `
            <div class="patient-info">
                <h4>${patient.name}</h4>
                <p><strong>Email:</strong> ${patient.email || 'No especificado'}</p>
                <p><strong>Teléfono:</strong> ${patient.phone}</p>
                <p><strong>Fecha de Nacimiento:</strong> ${this.services.utils.formatDate(patient.birthDate)}</p>
                <p><strong>Dirección:</strong> ${patient.address || 'No especificada'}</p>
                ${patient.notes ? `<p><strong>Notas:</strong> ${patient.notes}</p>` : ''}
                <p><strong>Creado:</strong> ${this.services.utils.formatDate(patient.createdAt)}</p>
            </div>
        `, {
            actions: [
                {
                    id: 'edit',
                    text: 'Editar',
                    callback: () => this.editPatient(patientId)
                },
                {
                    id: 'create_appointment',
                    text: 'Crear Cita',
                    callback: () => this.createAppointmentForPatient(patientId)
                }
            ]
        });
    }

    /**
     * Simular guardado de datos
     * @param {string} type - Tipo de dato
     * @param {Object} data - Datos a guardar
     */
    async simulateSave(type, data) {
        // Simular delay de red
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
        
        // Simular error ocasional
        if (Math.random() < 0.1) {
            throw new Error('Error de conexión simulado');
        }
        
        console.log(`💾 Datos guardados: ${type}`, data);
    }

    /**
     * Verificar disponibilidad
     * @param {string} date - Fecha
     * @param {string} time - Hora
     * @returns {Promise<boolean>} - True si está disponible
     */
    async checkAvailability(date, time) {
        // Simular verificación de disponibilidad
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Simular que algunos horarios no están disponibles
        const unavailableTimes = ['09:00', '14:00', '16:30'];
        return !unavailableTimes.includes(time);
    }

    /**
     * Mostrar modal de disponibilidad
     * @param {Object} appointmentData - Datos de la cita
     */
    showAvailabilityModal(appointmentData) {
        this.services.modal.info('Horarios Disponibles', `
            <p>Los siguientes horarios están disponibles para ${this.services.utils.formatDate(appointmentData.date)}:</p>
            <ul>
                <li>09:30</li>
                <li>10:00</li>
                <li>11:00</li>
                <li>15:00</li>
                <li>17:00</li>
            </ul>
        `, {
            actions: [
                {
                    id: 'select_time',
                    text: 'Seleccionar Horario',
                    callback: () => {
                        // Implementar selector de horario
                        this.services.notification.info('Funcionalidad', 'Selector de horario en desarrollo');
                    }
                }
            ]
        });
    }

    /**
     * Enviar recordatorio
     * @param {string} appointmentId - ID de la cita
     */
    sendReminder(appointmentId) {
        this.services.notification.success('Recordatorio Enviado', 
            'Se ha enviado un recordatorio al paciente', {
            actions: [
                {
                    id: 'view_appointment',
                    text: 'Ver Cita',
                    callback: () => this.viewAppointment(appointmentId)
                }
            ]
        });
    }

    /**
     * Ver cita
     * @param {string} appointmentId - ID de la cita
     */
    viewAppointment(appointmentId) {
        const appointments = this.services.state.getState('data.appointments') || [];
        const appointment = appointments.find(a => a.id === appointmentId);
        
        if (!appointment) {
            this.services.notification.error('Error', 'Cita no encontrada');
            return;
        }

        this.services.modal.info('Detalles de la Cita', `
            <div class="appointment-info">
                <p><strong>Fecha:</strong> ${this.services.utils.formatDate(appointment.date)}</p>
                <p><strong>Hora:</strong> ${appointment.time}</p>
                <p><strong>Duración:</strong> ${appointment.duration} minutos</p>
                <p><strong>Tipo:</strong> ${appointment.type}</p>
                <p><strong>Estado:</strong> ${appointment.status}</p>
                ${appointment.notes ? `<p><strong>Notas:</strong> ${appointment.notes}</p>` : ''}
            </div>
        `);
    }

    /**
     * Reportar error
     * @param {Error} error - Error a reportar
     */
    reportError(error) {
        if (window.errorManager) {
            window.errorManager.handleError({
                type: 'user_reported',
                message: error.message,
                stack: error.stack,
                timestamp: new Date()
            });
        }
        
        this.services.notification.success('Error Reportado', 
            'El error ha sido reportado al equipo de desarrollo');
    }

    /**
     * Obtener estadísticas del sistema
     * @returns {Object} - Estadísticas
     */
    getSystemStats() {
        return {
            patients: this.services.state.getState('data.patients')?.length || 0,
            appointments: this.services.state.getState('data.appointments')?.length || 0,
            notifications: this.services.notification.getStats(),
            state: this.services.state.getStats(),
            performance: this.services.state.getPerformanceMetrics()
        };
    }
}

// Crear instancia global
window.integrationService = new IntegrationService();

// Exportar para uso global
window.IntegrationService = IntegrationService;

console.log('🔗 IntegrationService cargado y listo');
