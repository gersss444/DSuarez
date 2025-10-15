// Gestión de pagos
class PaymentManager {
    constructor() {
        this.payments = [];
        this.appointments = [];
        this.currentPage = 1;
        this.itemsPerPage = APP_CONFIG.itemsPerPage;
        this.searchTerm = '';
        this.filterStatus = '';
        this.filterMethod = '';
        this.filterDateFrom = '';
        this.filterDateTo = '';
        this.init();
    }

    async init() {
        await this.loadData();
        this.setupEventListeners();
    }

    // Cargar datos necesarios
    async loadData() {
        try {
            Utils.showLoading('payments-section');
            const [payments, appointments] = await Promise.all([
                PaymentDB.getAll(),
                AppointmentDB.getAll()
            ]);
            
            // Obtener pacientes para enriquecer las citas
            const patients = await PatientDB.getAll();
            
            // Enriquecer pagos con datos de citas y pacientes
            this.payments = payments.map(payment => {
                const appointment = appointments.find(a => a.id === payment.appointment_id);
                const patient = appointment ? patients.find(p => p.id === appointment.patient_id) : null;
                
                return {
                    ...payment,
                    appointments: appointment ? {
                        ...appointment,
                        patients: patient
                    } : null
                };
            });
            
            this.appointments = appointments;
            this.renderPayments();
        } catch (error) {
            console.error('Error al cargar datos:', error);
            if (window.notificationService) {
                window.notificationService.error('Error al cargar pagos: ' + error.message);
            } else {
                console.error('Error al cargar pagos:', error);
            }
        } finally {
            Utils.hideLoading('payments-section');
        }
    }

    // Configurar event listeners
    setupEventListeners() {
        // Búsqueda de pagos
        const searchInput = document.getElementById('payment-search');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this.searchTerm = e.target.value;
                this.currentPage = 1;
                this.renderPayments();
            }, 300));
        }

        // Filtros
        const statusFilter = document.getElementById('status-filter');
        if (statusFilter) {
            statusFilter.addEventListener('change', (e) => {
                this.filterStatus = e.target.value;
                this.currentPage = 1;
                this.renderPayments();
            });
        }

        const methodFilter = document.getElementById('method-filter');
        if (methodFilter) {
            methodFilter.addEventListener('change', (e) => {
                this.filterMethod = e.target.value;
                this.currentPage = 1;
                this.renderPayments();
            });
        }

        const dateFromFilter = document.getElementById('date-from-filter');
        if (dateFromFilter) {
            dateFromFilter.addEventListener('change', (e) => {
                this.filterDateFrom = e.target.value;
                this.currentPage = 1;
                this.renderPayments();
            });
        }

        const dateToFilter = document.getElementById('date-to-filter');
        if (dateToFilter) {
            dateToFilter.addEventListener('change', (e) => {
                this.filterDateTo = e.target.value;
                this.currentPage = 1;
                this.renderPayments();
            });
        }

        // Botón agregar pago
        const addPaymentBtn = document.getElementById('add-payment-btn');
        if (addPaymentBtn) {
            addPaymentBtn.addEventListener('click', () => {
                this.showPaymentModal();
            });
        }
    }

    // Renderizar lista de pagos
    renderPayments() {
        const container = document.getElementById('payments-section');
        if (!container) return;

        // Filtrar pagos
        let filteredPayments = this.payments;

        if (this.searchTerm) {
            filteredPayments = filteredPayments.filter(payment => {
                const appointment = payment.appointments;
                const patient = appointment?.patients;
                const patientName = patient ? `${patient.first_name} ${patient.last_name}` : '';
                return patientName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                       payment.receipt_number?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                       payment.payment_method?.toLowerCase().includes(this.searchTerm.toLowerCase());
            });
        }

        if (this.filterStatus) {
            filteredPayments = filteredPayments.filter(payment => 
                payment.status === this.filterStatus
            );
        }

        if (this.filterMethod) {
            filteredPayments = filteredPayments.filter(payment => 
                payment.payment_method === this.filterMethod
            );
        }

        if (this.filterDateFrom) {
            filteredPayments = filteredPayments.filter(payment => 
                payment.payment_date >= this.filterDateFrom
            );
        }

        if (this.filterDateTo) {
            filteredPayments = filteredPayments.filter(payment => 
                payment.payment_date <= this.filterDateTo
            );
        }

        // Ordenar por fecha de pago
        filteredPayments.sort((a, b) => new Date(b.payment_date) - new Date(a.payment_date));

        // Paginación
        const startIndex = (this.currentPage - 1) * this.itemsPerPage;
        const endIndex = startIndex + this.itemsPerPage;
        const paginatedPayments = filteredPayments.slice(startIndex, endIndex);

        container.innerHTML = `
            <div class="section-header">
                <h2>Gestión de Pagos</h2>
                <div class="section-actions">
                    <div class="filters-container">
                        <input type="text" id="payment-search" placeholder="Buscar pagos..." class="search-input">
                        <select id="status-filter" class="filter-input">
                            <option value="">Todos los estados</option>
                            <option value="pending" ${this.filterStatus === 'pending' ? 'selected' : ''}>Pendiente</option>
                            <option value="completed" ${this.filterStatus === 'completed' ? 'selected' : ''}>Completado</option>
                            <option value="failed" ${this.filterStatus === 'failed' ? 'selected' : ''}>Fallido</option>
                        </select>
                        <select id="method-filter" class="filter-input">
                            <option value="">Todos los métodos</option>
                            <option value="efectivo" ${this.filterMethod === 'efectivo' ? 'selected' : ''}>Efectivo</option>
                            <option value="tarjeta" ${this.filterMethod === 'tarjeta' ? 'selected' : ''}>Tarjeta</option>
                            <option value="transferencia" ${this.filterMethod === 'transferencia' ? 'selected' : ''}>Transferencia</option>
                        </select>
                        <input type="date" id="date-from-filter" class="filter-input" placeholder="Desde">
                        <input type="date" id="date-to-filter" class="filter-input" placeholder="Hasta">
                    </div>
                    <button id="add-payment-btn" class="btn btn-primary">
                        <i class="fas fa-plus"></i> Nuevo Pago
                    </button>
                </div>
            </div>

            <div class="table-container">
                <div class="table-header">
                    <h3>Lista de Pagos (${filteredPayments.length})</h3>
                    <div class="table-actions">
                        <button id="monthly-report-btn" class="btn btn-secondary">
                            <i class="fas fa-chart-line"></i> Reporte Mensual
                        </button>
                        <button id="export-payments-btn" class="btn btn-secondary">
                            <i class="fas fa-download"></i> Exportar
                        </button>
                    </div>
                </div>
                
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Fecha</th>
                                <th>Paciente</th>
                                <th>Cita</th>
                                <th>Monto</th>
                                <th>Método</th>
                                <th>Estado</th>
                                <th>Recibo</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${paginatedPayments.map(payment => this.renderPaymentRow(payment)).join('')}
                        </tbody>
                    </table>
                </div>

                ${this.renderPagination(filteredPayments.length)}
            </div>
        `;

        // Reconfigurar event listeners
        this.setupEventListeners();
        this.setupTableEventListeners();
    }

    // Renderizar fila de pago
    renderPaymentRow(payment) {
        const appointment = payment.appointments;
        const patient = appointment?.patients;
        const patientName = patient ? Utils.formatFullName(patient.first_name, patient.last_name) : 'Paciente no encontrado';
        const appointmentDate = appointment ? Utils.formatDate(appointment.appointment_date) : '-';
        const paymentDate = Utils.formatDate(payment.payment_date);
        const amount = Utils.formatCurrency(payment.amount);
        const statusText = APP_STATES.payments[payment.status] || payment.status;
        const statusClass = payment.status;

        return `
            <tr>
                <td>${paymentDate}</td>
                <td>
                    <div class="patient-info">
                        <strong>${patientName}</strong>
                        ${patient?.phone ? `<br><small>${patient.phone}</small>` : ''}
                    </div>
                </td>
                <td>${appointmentDate}</td>
                <td><strong>${amount}</strong></td>
                <td>${payment.payment_method || '-'}</td>
                <td><span class="status ${statusClass}">${statusText}</span></td>
                <td>${payment.receipt_number || '-'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="paymentManager.viewPayment('${payment.id}')">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-secondary" onclick="paymentManager.editPayment('${payment.id}')">
                            <i class="fas fa-edit"></i>
                        </button>
                        ${payment.status === 'pending' ? `
                            <button class="btn btn-sm btn-success" onclick="paymentManager.completePayment('${payment.id}')">
                                <i class="fas fa-check"></i>
                            </button>
                        ` : ''}
                        <button class="btn btn-sm btn-danger" onclick="paymentManager.deletePayment('${payment.id}')">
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
                        onclick="paymentManager.goToPage(${this.currentPage - 1})">
                    <i class="fas fa-chevron-left"></i>
                </button>
                
                <span class="page-info">
                    Página ${this.currentPage} de ${totalPages}
                </span>
                
                <button class="btn btn-sm" ${this.currentPage === totalPages ? 'disabled' : ''} 
                        onclick="paymentManager.goToPage(${this.currentPage + 1})">
                    <i class="fas fa-chevron-right"></i>
                </button>
            </div>
        `;
    }

    // Configurar event listeners de la tabla
    setupTableEventListeners() {
        // Reporte mensual
        const monthlyReportBtn = document.getElementById('monthly-report-btn');
        if (monthlyReportBtn) {
            monthlyReportBtn.addEventListener('click', () => {
                this.showMonthlyReport();
            });
        }

        // Exportar pagos
        const exportBtn = document.getElementById('export-payments-btn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.exportPayments();
            });
        }
    }

    // Ir a página específica
    goToPage(page) {
        const totalPages = Math.ceil(this.payments.length / this.itemsPerPage);
        if (page >= 1 && page <= totalPages) {
            this.currentPage = page;
            this.renderPayments();
        }
    }

    // Mostrar modal de pago
    showPaymentModal(payment = null) {
        const isEdit = payment !== null;
        const title = isEdit ? 'Editar Pago' : 'Nuevo Pago';

        // Filtrar citas disponibles (solo las que no tienen pago completado)
        const availableAppointments = this.appointments.filter(apt => 
            apt.status === 'completed' && 
            (!isEdit || apt.id === payment?.appointment_id)
        );

        const formContent = `
            <div class="form-row">
                <div class="form-group">
                    <label for="appointment_id">Cita *</label>
                    <select id="appointment_id" name="appointment_id" required>
                        <option value="">Seleccionar cita...</option>
                        ${availableAppointments.map(appointment => {
                            const patient = appointment.patients;
                            const patientName = patient ? Utils.formatFullName(patient.first_name, patient.last_name) : 'Paciente no encontrado';
                            const appointmentDate = Utils.formatDate(appointment.appointment_date);
                            return `
                                <option value="${appointment.id}" ${payment?.appointment_id === appointment.id ? 'selected' : ''}>
                                    ${patientName} - ${appointmentDate}
                                </option>
                            `;
                        }).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label for="amount">Monto *</label>
                    <input type="number" id="amount" name="amount" step="0.01" min="0" required 
                           value="${payment?.amount || ''}">
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="payment_date">Fecha de Pago *</label>
                    <input type="date" id="payment_date" name="payment_date" required 
                           value="${payment?.payment_date || Utils.getToday()}">
                </div>
                <div class="form-group">
                    <label for="payment_method">Método de Pago *</label>
                    <select id="payment_method" name="payment_method" required>
                        <option value="">Seleccionar método...</option>
                        <option value="efectivo" ${payment?.payment_method === 'efectivo' ? 'selected' : ''}>Efectivo</option>
                        <option value="tarjeta" ${payment?.payment_method === 'tarjeta' ? 'selected' : ''}>Tarjeta</option>
                        <option value="transferencia" ${payment?.payment_method === 'transferencia' ? 'selected' : ''}>Transferencia</option>
                    </select>
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="status">Estado</label>
                    <select id="status" name="status">
                        <option value="pending" ${payment?.status === 'pending' ? 'selected' : ''}>Pendiente</option>
                        <option value="completed" ${payment?.status === 'completed' ? 'selected' : ''}>Completado</option>
                        <option value="failed" ${payment?.status === 'failed' ? 'selected' : ''}>Fallido</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="receipt_number">Número de Recibo</label>
                    <input type="text" id="receipt_number" name="receipt_number" 
                           value="${payment?.receipt_number || Utils.generateReceiptNumber()}" readonly>
                </div>
            </div>
        `;

        modalManager.form(title, formContent, (formData) => {
            this.savePayment(payment?.id, formData);
        });
    }

    // Guardar pago
    async savePayment(paymentId = null, formData) {
        try {
            const paymentData = {
                appointment_id: formData.get('appointment_id'),
                amount: parseFloat(formData.get('amount')),
                payment_date: formData.get('payment_date'),
                payment_method: formData.get('payment_method'),
                status: formData.get('status') || 'pending',
                receipt_number: formData.get('receipt_number'),
                updated_at: new Date().toISOString()
            };

            // Validaciones
            if (!paymentData.appointment_id || !paymentData.amount || !paymentData.payment_date || !paymentData.payment_method) {
                throw new Error('Todos los campos son obligatorios');
            }

            if (paymentData.amount <= 0) {
                throw new Error('El monto debe ser mayor a 0');
            }

            let savedPayment;
            if (paymentId) {
                savedPayment = await PaymentDB.update(paymentId, paymentData);
                authManager.showNotification('Pago actualizado correctamente', 'success');
            } else {
                savedPayment = await PaymentDB.create(paymentData);
                authManager.showNotification('Pago registrado correctamente', 'success');
            }

            // Actualizar lista
            await this.loadData();
            modalManager.close();

        } catch (error) {
            console.error('Error al guardar pago:', error);
            authManager.showNotification('Error al guardar pago: ' + error.message, 'error');
        }
    }

    // Ver pago
    viewPayment(paymentId) {
        const payment = this.payments.find(p => p.id === paymentId);
        if (!payment) return;

        const appointment = payment.appointments;
        const patient = appointment?.patients;
        const patientName = patient ? Utils.formatFullName(patient.first_name, patient.last_name) : 'Paciente no encontrado';
        const appointmentDate = appointment ? Utils.formatDate(appointment.appointment_date) : '-';
        const paymentDate = Utils.formatDate(payment.payment_date);
        const amount = Utils.formatCurrency(payment.amount);
        const statusText = APP_STATES.payments[payment.status] || payment.status;

        const content = `
            <div class="modal-header">
                <h3>Detalles del Pago</h3>
                <button class="modal-close" onclick="modalManager.close()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <div class="payment-details">
                <div class="payment-header">
                    <h2>Pago del ${paymentDate}</h2>
                    <div class="payment-actions">
                        <button class="btn btn-primary" onclick="paymentManager.editPayment('${payment.id}')">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        ${payment.status === 'pending' ? `
                            <button class="btn btn-success" onclick="paymentManager.completePayment('${payment.id}')">
                                <i class="fas fa-check"></i> Completar
                            </button>
                        ` : ''}
                    </div>
                </div>
                
                <div class="details-grid">
                    <div class="detail-section">
                        <h4>Información del Pago</h4>
                        <div class="detail-item">
                            <label>Monto:</label>
                            <span class="amount">${amount}</span>
                        </div>
                        <div class="detail-item">
                            <label>Fecha de pago:</label>
                            <span>${paymentDate}</span>
                        </div>
                        <div class="detail-item">
                            <label>Método de pago:</label>
                            <span>${payment.payment_method || 'No especificado'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Estado:</label>
                            <span class="status ${payment.status}">${statusText}</span>
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h4>Información de la Cita</h4>
                        <div class="detail-item">
                            <label>Paciente:</label>
                            <span>${patientName}</span>
                        </div>
                        <div class="detail-item">
                            <label>Fecha de cita:</label>
                            <span>${appointmentDate}</span>
                        </div>
                        <div class="detail-item">
                            <label>Tipo de tratamiento:</label>
                            <span>${appointment?.appointment_type || 'No especificado'}</span>
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h4>Información del Recibo</h4>
                        <div class="detail-item">
                            <label>Número de recibo:</label>
                            <span>${payment.receipt_number || 'No generado'}</span>
                        </div>
                        <div class="detail-item">
                            <label>Fecha de registro:</label>
                            <span>${Utils.formatDate(payment.created_at)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        modalManager.show(content);
    }

    // Editar pago
    editPayment(paymentId) {
        const payment = this.payments.find(p => p.id === paymentId);
        if (payment) {
            modalManager.close();
            setTimeout(() => {
                this.showPaymentModal(payment);
            }, 300);
        }
    }

    // Completar pago
    async completePayment(paymentId) {
        try {
            await PaymentDB.update(paymentId, { 
                status: 'completed',
                updated_at: new Date().toISOString()
            });
            
            authManager.showNotification('Pago completado correctamente', 'success');
            await this.loadData();
        } catch (error) {
            console.error('Error al completar pago:', error);
            authManager.showNotification('Error al completar pago', 'error');
        }
    }

    // Eliminar pago
    async deletePayment(paymentId) {
        modalManager.confirm(
            '¿Está seguro de que desea eliminar este pago?',
            async () => {
                try {
                    await PaymentDB.delete(paymentId);
                    authManager.showNotification('Pago eliminado correctamente', 'success');
                    await this.loadData();
                } catch (error) {
                    console.error('Error al eliminar pago:', error);
                    authManager.showNotification('Error al eliminar pago', 'error');
                }
            }
        );
    }

    // Mostrar reporte mensual
    async showMonthlyReport() {
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear();
        const currentMonth = currentDate.getMonth() + 1;

        try {
            const monthlyPayments = await PaymentDB.getByMonth(currentYear, currentMonth);
            const totalAmount = monthlyPayments.reduce((sum, payment) => sum + parseFloat(payment.amount), 0);
            const completedPayments = monthlyPayments.filter(p => p.status === 'completed');
            const pendingPayments = monthlyPayments.filter(p => p.status === 'pending');

            const content = `
                <div class="modal-header">
                    <h3>Reporte Mensual - ${Utils.getMonthName(currentDate)} ${currentYear}</h3>
                    <button class="modal-close" onclick="modalManager.close()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="monthly-stats">
                        <div class="stat-item">
                            <h4>Total de Pagos</h4>
                            <span class="stat-value">${monthlyPayments.length}</span>
                        </div>
                        <div class="stat-item">
                            <h4>Ingresos Totales</h4>
                            <span class="stat-value">${Utils.formatCurrency(totalAmount)}</span>
                        </div>
                        <div class="stat-item">
                            <h4>Pagos Completados</h4>
                            <span class="stat-value">${completedPayments.length}</span>
                        </div>
                        <div class="stat-item">
                            <h4>Pagos Pendientes</h4>
                            <span class="stat-value">${pendingPayments.length}</span>
                        </div>
                    </div>
                    
                    <div class="payments-breakdown">
                        <h4>Desglose por Método de Pago</h4>
                        <div class="breakdown-list">
                            ${this.getPaymentMethodBreakdown(monthlyPayments).map(item => `
                                <div class="breakdown-item">
                                    <span class="method">${item.method}</span>
                                    <span class="count">${item.count} pagos</span>
                                    <span class="amount">${Utils.formatCurrency(item.amount)}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            `;

            modalManager.show(content, { size: 'large' });
        } catch (error) {
            console.error('Error al generar reporte mensual:', error);
            authManager.showNotification('Error al generar reporte mensual', 'error');
        }
    }

    // Obtener desglose por método de pago
    getPaymentMethodBreakdown(payments) {
        const breakdown = {};
        
        payments.forEach(payment => {
            const method = payment.payment_method || 'No especificado';
            if (!breakdown[method]) {
                breakdown[method] = { count: 0, amount: 0 };
            }
            breakdown[method].count++;
            breakdown[method].amount += parseFloat(payment.amount);
        });

        return Object.entries(breakdown).map(([method, data]) => ({
            method,
            count: data.count,
            amount: data.amount
        }));
    }

    // Exportar pagos
    exportPayments() {
        try {
            const exportData = this.payments.map(payment => ({
                'Fecha': Utils.formatDate(payment.payment_date),
                'Paciente': payment.appointments?.patients ? Utils.formatFullName(payment.appointments.patients.first_name, payment.appointments.patients.last_name) : '',
                'Cita': payment.appointments ? Utils.formatDate(payment.appointments.appointment_date) : '',
                'Monto': payment.amount,
                'Método': payment.payment_method || '',
                'Estado': APP_STATES.payments[payment.status] || payment.status,
                'Recibo': payment.receipt_number || '',
                'Fecha Registro': Utils.formatDate(payment.created_at)
            }));

            Utils.exportToCSV(exportData, `pagos_${Utils.formatDate(new Date(), 'YYYY-MM-DD')}.csv`);
            authManager.showNotification('Pagos exportados correctamente', 'success');
        } catch (error) {
            console.error('Error al exportar pagos:', error);
            authManager.showNotification('Error al exportar pagos', 'error');
        }
    }
}

// Función para cargar sección de pagos
function loadPaymentsSection() {
    if (!window.paymentManager) {
        window.paymentManager = new PaymentManager();
    }
}

// Exportar funciones globales
window.loadPaymentsSection = loadPaymentsSection;
window.paymentManager = null;
