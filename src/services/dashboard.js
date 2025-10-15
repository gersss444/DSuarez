// Dashboard y reportes
class DashboardManager {
    constructor() {
        this.stats = {
            totalPatients: 0,
            todayAppointments: 0,
            monthlyRevenue: 0,
            lowStockItems: 0
        };
        this.charts = {};
        this.init();
    }

    async init() {
        await this.loadDashboardData();
        this.setupEventListeners();
    }

    // Cargar datos del dashboard
    async loadDashboardData() {
        try {
            Utils.showLoading('dashboard-section');
            
            // Cargar datos en paralelo
            const [patients, appointments, payments, inventory] = await Promise.all([
                PatientDB.getAll(),
                AppointmentDB.getToday(),
                PaymentDB.getByMonth(new Date().getFullYear(), new Date().getMonth() + 1),
                InventoryDB.getLowStock()
            ]);

            // Calcular estadísticas
            this.stats.totalPatients = patients.length;
            this.stats.todayAppointments = appointments.length;
            this.stats.monthlyRevenue = payments.reduce((sum, payment) => sum + parseFloat(payment.amount), 0);
            this.stats.lowStockItems = inventory.length;

            // Actualizar UI
            this.updateStats();
            this.renderUpcomingAppointments(appointments);
            this.renderWhatsAppReminders(appointments);
            this.renderCharts(payments, patients);

        } catch (error) {
            console.error('Error al cargar datos del dashboard:', error);
            authManager.showNotification('Error al cargar datos del dashboard', 'error');
        } finally {
            Utils.hideLoading('dashboard-section');
        }
    }

    // Configurar event listeners
    setupEventListeners() {
        // Botón actualizar dashboard
        const refreshBtn = document.getElementById('refresh-dashboard');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                this.loadDashboardData();
            });
        }
    }

    // Actualizar estadísticas
    updateStats() {
        const totalPatientsEl = document.getElementById('total-patients');
        const todayAppointmentsEl = document.getElementById('today-appointments');
        const monthlyRevenueEl = document.getElementById('monthly-revenue');
        const lowStockItemsEl = document.getElementById('low-stock-items');

        if (totalPatientsEl) totalPatientsEl.textContent = this.stats.totalPatients;
        if (todayAppointmentsEl) todayAppointmentsEl.textContent = this.stats.todayAppointments;
        if (monthlyRevenueEl) monthlyRevenueEl.textContent = Utils.formatCurrency(this.stats.monthlyRevenue);
        if (lowStockItemsEl) lowStockItemsEl.textContent = this.stats.lowStockItems;
    }

    // Renderizar próximas citas
    renderUpcomingAppointments(appointments) {
        const container = document.getElementById('upcoming-appointments');
        if (!container) return;

        // Ordenar por hora
        const sortedAppointments = appointments
            .filter(apt => apt.status === 'scheduled')
            .sort((a, b) => a.appointment_time.localeCompare(b.appointment_time))
            .slice(0, 5);

        if (sortedAppointments.length === 0) {
            container.innerHTML = '<p class="no-data">No hay citas programadas para hoy</p>';
            return;
        }

        container.innerHTML = sortedAppointments.map(appointment => {
            // Para localStorage, los datos pueden no tener la relación patients
            let patientName = 'Paciente no encontrado';
            if (appointment.patients) {
                patientName = Utils.formatFullName(appointment.patients.first_name, appointment.patients.last_name);
            } else if (appointment.patient_name) {
                patientName = appointment.patient_name;
            }
            
            const appointmentTime = Utils.formatTime(appointment.appointment_time);

            return `
                <div class="appointment-item">
                    <div class="appointment-time">${appointmentTime}</div>
                    <div class="appointment-patient">${patientName}</div>
                    <div class="appointment-type">${appointment.appointment_type || appointment.treatment || 'Consulta'}</div>
                </div>
            `;
        }).join('');
    }

    // Renderizar recordatorios WhatsApp
    renderWhatsAppReminders(appointments) {
        const container = document.getElementById('whatsapp-reminders');
        if (!container) return;

        // Filtrar citas que necesitan recordatorio (próximas 24 horas)
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = tomorrow.toISOString().split('T')[0];

        const reminderAppointments = appointments.filter(apt => 
            apt.appointment_date === tomorrowStr && apt.status === 'scheduled'
        );

        if (reminderAppointments.length === 0) {
            container.innerHTML = '<p class="no-data">No hay citas que requieran recordatorio</p>';
            return;
        }

        container.innerHTML = reminderAppointments.map(appointment => {
            // Para localStorage, los datos pueden no tener la relación patients
            let patientName = 'Paciente no encontrado';
            if (appointment.patients) {
                patientName = Utils.formatFullName(appointment.patients.first_name, appointment.patients.last_name);
            } else if (appointment.patient_name) {
                patientName = appointment.patient_name;
            }
            
            const appointmentTime = Utils.formatTime(appointment.appointment_time);
            const appointmentDate = Utils.formatDate(appointment.appointment_date);

            return `
                <div class="reminder-item">
                    <div class="reminder-patient">${patientName}</div>
                    <div class="reminder-details">
                        <span class="reminder-date">${appointmentDate}</span>
                        <span class="reminder-time">${appointmentTime}</span>
                    </div>
                    <div class="reminder-actions">
                        <button class="btn btn-sm btn-success" onclick="dashboardManager.sendWhatsAppReminder('${appointment.id}')">
                            <i class="fas fa-paper-plane"></i> Enviar
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Renderizar gráficos
    renderCharts(payments, patients) {
        this.renderRevenueChart(payments);
        this.renderPatientsChart(patients);
    }

    // Gráfico de ingresos mensuales
    renderRevenueChart(payments) {
        const ctx = document.getElementById('revenue-chart');
        if (!ctx) return;

        // Agrupar pagos por día del mes
        const dailyRevenue = {};
        payments.forEach(payment => {
            const day = new Date(payment.payment_date).getDate();
            if (!dailyRevenue[day]) {
                dailyRevenue[day] = 0;
            }
            dailyRevenue[day] += parseFloat(payment.amount);
        });

        // Crear datos para el gráfico
        const labels = [];
        const data = [];
        const currentMonth = new Date().getMonth() + 1;
        const currentYear = new Date().getFullYear();
        const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();

        for (let day = 1; day <= daysInMonth; day++) {
            labels.push(`${day}/${currentMonth}`);
            data.push(dailyRevenue[day] || 0);
        }

        // Destruir gráfico existente si existe
        if (this.charts.revenue) {
            this.charts.revenue.destroy();
        }

        this.charts.revenue = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Ingresos Diarios',
                    data: data,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    // Gráfico de distribución de pacientes
    renderPatientsChart(patients) {
        const ctx = document.getElementById('patients-chart');
        if (!ctx) return;

        // Agrupar pacientes por edad
        const ageGroups = {
            '0-18': 0,
            '19-35': 0,
            '36-50': 0,
            '51-65': 0,
            '65+': 0
        };

        patients.forEach(patient => {
            const age = Utils.calculateAge(patient.birth_date);
            if (age !== null) {
                if (age <= 18) ageGroups['0-18']++;
                else if (age <= 35) ageGroups['19-35']++;
                else if (age <= 50) ageGroups['36-50']++;
                else if (age <= 65) ageGroups['51-65']++;
                else ageGroups['65+']++;
            }
        });

        const labels = Object.keys(ageGroups);
        const data = Object.values(ageGroups);
        const colors = ['#667eea', '#28a745', '#ffc107', '#dc3545', '#6c757d'];

        // Destruir gráfico existente si existe
        if (this.charts.patients) {
            this.charts.patients.destroy();
        }

        this.charts.patients = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: colors,
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    // Enviar recordatorio WhatsApp
    async sendWhatsAppReminder(appointmentId) {
        try {
            // Simular envío de WhatsApp
            const appointment = await AppointmentDB.getAll();
            const targetAppointment = appointment.find(apt => apt.id === appointmentId);
            
            if (!targetAppointment) {
                throw new Error('Cita no encontrada');
            }

            // Manejar diferentes estructuras de datos
            let patientName = 'Paciente';
            let patientPhone = '';
            
            if (targetAppointment.patients) {
                patientName = Utils.formatFullName(targetAppointment.patients.first_name, targetAppointment.patients.last_name);
                patientPhone = targetAppointment.patients.phone || '';
            } else if (targetAppointment.patient_name) {
                patientName = targetAppointment.patient_name;
                patientPhone = targetAppointment.patient_phone || '';
            }
            
            const appointmentDate = Utils.formatDate(targetAppointment.appointment_date);
            const appointmentTime = Utils.formatTime(targetAppointment.appointment_time);

            // Generar mensaje
            const message = WHATSAPP_CONFIG.messageTemplate
                .replace('{name}', patientName)
                .replace('{date}', appointmentDate)
                .replace('{time}', appointmentTime);

            // Simular envío (en una implementación real, aquí se integraría con la API de WhatsApp)
            console.log('Mensaje WhatsApp:', message);
            console.log('Teléfono:', patientPhone);

            authManager.showNotification('Recordatorio enviado por WhatsApp', 'success');

            // En una implementación real, aquí se haría la llamada a la API de WhatsApp
            // await sendWhatsAppMessage(patient.phone, message);

        } catch (error) {
            console.error('Error al enviar recordatorio:', error);
            authManager.showNotification('Error al enviar recordatorio', 'error');
        }
    }
}

// Gestión de reportes
class ReportsManager {
    constructor() {
        this.init();
    }

    async init() {
        await this.loadReportsSection();
    }

    // Cargar sección de reportes
    async loadReportsSection() {
        const container = document.getElementById('reports-section');
        if (!container) return;

        container.innerHTML = `
            <div class="section-header">
                <h2>Reportes y Análisis</h2>
                <div class="section-actions">
                    <button id="generate-report-btn" class="btn btn-primary">
                        <i class="fas fa-chart-bar"></i> Generar Reporte
                    </button>
                </div>
            </div>

            <div class="reports-grid">
                <div class="report-card">
                    <div class="report-header">
                        <h3><i class="fas fa-users"></i> Reporte de Pacientes</h3>
                    </div>
                    <div class="report-content">
                        <p>Análisis demográfico y estadísticas de pacientes</p>
                        <button class="btn btn-secondary" onclick="reportsManager.generatePatientReport()">
                            Generar Reporte
                        </button>
                    </div>
                </div>

                <div class="report-card">
                    <div class="report-header">
                        <h3><i class="fas fa-calendar"></i> Reporte de Citas</h3>
                    </div>
                    <div class="report-content">
                        <p>Estadísticas de citas y tratamientos</p>
                        <button class="btn btn-secondary" onclick="reportsManager.generateAppointmentReport()">
                            Generar Reporte
                        </button>
                    </div>
                </div>

                <div class="report-card">
                    <div class="report-header">
                        <h3><i class="fas fa-dollar-sign"></i> Reporte Financiero</h3>
                    </div>
                    <div class="report-content">
                        <p>Análisis de ingresos y pagos</p>
                        <button class="btn btn-secondary" onclick="reportsManager.generateFinancialReport()">
                            Generar Reporte
                        </button>
                    </div>
                </div>

                <div class="report-card">
                    <div class="report-header">
                        <h3><i class="fas fa-boxes"></i> Reporte de Inventario</h3>
                    </div>
                    <div class="report-content">
                        <p>Estado del inventario y consumo</p>
                        <button class="btn btn-secondary" onclick="reportsManager.generateInventoryReport()">
                            Generar Reporte
                        </button>
                    </div>
                </div>
            </div>

            <div class="reports-results" id="reports-results">
                <!-- Los resultados de los reportes se mostrarán aquí -->
            </div>
        `;
    }

    // Generar reporte de pacientes
    async generatePatientReport() {
        try {
            const patients = await PatientDB.getAll();
            
            // Análisis demográfico
            const genderDistribution = this.analyzeGenderDistribution(patients);
            const ageDistribution = this.analyzeAgeDistribution(patients);
            const insuranceDistribution = this.analyzeInsuranceDistribution(patients);

            const reportContent = `
                <div class="report-result">
                    <h3>Reporte de Pacientes</h3>
                    <div class="report-stats">
                        <div class="stat-item">
                            <h4>Total de Pacientes</h4>
                            <span class="stat-value">${patients.length}</span>
                        </div>
                        <div class="stat-item">
                            <h4>Distribución por Género</h4>
                            <div class="distribution">
                                ${Object.entries(genderDistribution).map(([gender, count]) => `
                                    <div class="dist-item">
                                        <span class="dist-label">${gender}:</span>
                                        <span class="dist-value">${count}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        <div class="stat-item">
                            <h4>Distribución por Edad</h4>
                            <div class="distribution">
                                ${Object.entries(ageDistribution).map(([ageGroup, count]) => `
                                    <div class="dist-item">
                                        <span class="dist-label">${ageGroup}:</span>
                                        <span class="dist-value">${count}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        <div class="stat-item">
                            <h4>Distribución por Seguro</h4>
                            <div class="distribution">
                                ${Object.entries(insuranceDistribution).map(([insurance, count]) => `
                                    <div class="dist-item">
                                        <span class="dist-label">${insurance}:</span>
                                        <span class="dist-value">${count}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            `;

            this.displayReportResult(reportContent);
        } catch (error) {
            console.error('Error al generar reporte de pacientes:', error);
            authManager.showNotification('Error al generar reporte de pacientes', 'error');
        }
    }

    // Generar reporte de citas
    async generateAppointmentReport() {
        try {
            const appointments = await AppointmentDB.getAll();
            
            const statusDistribution = this.analyzeAppointmentStatus(appointments);
            const typeDistribution = this.analyzeAppointmentTypes(appointments);
            const monthlyTrends = this.analyzeMonthlyTrends(appointments);

            const reportContent = `
                <div class="report-result">
                    <h3>Reporte de Citas</h3>
                    <div class="report-stats">
                        <div class="stat-item">
                            <h4>Total de Citas</h4>
                            <span class="stat-value">${appointments.length}</span>
                        </div>
                        <div class="stat-item">
                            <h4>Distribución por Estado</h4>
                            <div class="distribution">
                                ${Object.entries(statusDistribution).map(([status, count]) => `
                                    <div class="dist-item">
                                        <span class="dist-label">${APP_STATES.appointments[status] || status}:</span>
                                        <span class="dist-value">${count}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        <div class="stat-item">
                            <h4>Tipos de Tratamiento</h4>
                            <div class="distribution">
                                ${Object.entries(typeDistribution).map(([type, count]) => `
                                    <div class="dist-item">
                                        <span class="dist-label">${type}:</span>
                                        <span class="dist-value">${count}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            `;

            this.displayReportResult(reportContent);
        } catch (error) {
            console.error('Error al generar reporte de citas:', error);
            authManager.showNotification('Error al generar reporte de citas', 'error');
        }
    }

    // Generar reporte financiero
    async generateFinancialReport() {
        try {
            const payments = await PaymentDB.getAll();
            const completedPayments = payments.filter(p => p.status === 'completed');
            
            const totalRevenue = completedPayments.reduce((sum, payment) => sum + parseFloat(payment.amount), 0);
            const methodDistribution = this.analyzePaymentMethods(completedPayments);
            const monthlyRevenue = this.analyzeMonthlyRevenue(completedPayments);

            const reportContent = `
                <div class="report-result">
                    <h3>Reporte Financiero</h3>
                    <div class="report-stats">
                        <div class="stat-item">
                            <h4>Ingresos Totales</h4>
                            <span class="stat-value">${Utils.formatCurrency(totalRevenue)}</span>
                        </div>
                        <div class="stat-item">
                            <h4>Pagos Completados</h4>
                            <span class="stat-value">${completedPayments.length}</span>
                        </div>
                        <div class="stat-item">
                            <h4>Distribución por Método</h4>
                            <div class="distribution">
                                ${Object.entries(methodDistribution).map(([method, data]) => `
                                    <div class="dist-item">
                                        <span class="dist-label">${method}:</span>
                                        <span class="dist-value">${data.count} (${Utils.formatCurrency(data.amount)})</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            `;

            this.displayReportResult(reportContent);
        } catch (error) {
            console.error('Error al generar reporte financiero:', error);
            authManager.showNotification('Error al generar reporte financiero', 'error');
        }
    }

    // Generar reporte de inventario
    async generateInventoryReport() {
        try {
            const inventory = await InventoryDB.getAll();
            const lowStockItems = await InventoryDB.getLowStock();
            
            const categoryDistribution = this.analyzeInventoryCategories(inventory);
            const statusDistribution = this.analyzeInventoryStatus(inventory);

            const reportContent = `
                <div class="report-result">
                    <h3>Reporte de Inventario</h3>
                    <div class="report-stats">
                        <div class="stat-item">
                            <h4>Total de Productos</h4>
                            <span class="stat-value">${inventory.length}</span>
                        </div>
                        <div class="stat-item">
                            <h4>Productos con Stock Bajo</h4>
                            <span class="stat-value">${lowStockItems.length}</span>
                        </div>
                        <div class="stat-item">
                            <h4>Distribución por Categoría</h4>
                            <div class="distribution">
                                ${Object.entries(categoryDistribution).map(([category, count]) => `
                                    <div class="dist-item">
                                        <span class="dist-label">${category}:</span>
                                        <span class="dist-value">${count}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        <div class="stat-item">
                            <h4>Estado del Inventario</h4>
                            <div class="distribution">
                                ${Object.entries(statusDistribution).map(([status, count]) => `
                                    <div class="dist-item">
                                        <span class="dist-label">${APP_STATES.inventory[status] || status}:</span>
                                        <span class="dist-value">${count}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            `;

            this.displayReportResult(reportContent);
        } catch (error) {
            console.error('Error al generar reporte de inventario:', error);
            authManager.showNotification('Error al generar reporte de inventario', 'error');
        }
    }

    // Mostrar resultado del reporte
    displayReportResult(content) {
        const resultsContainer = document.getElementById('reports-results');
        if (resultsContainer) {
            resultsContainer.innerHTML = content;
        }
    }

    // Métodos de análisis
    analyzeGenderDistribution(patients) {
        const distribution = { 'Masculino': 0, 'Femenino': 0, 'Otro': 0, 'No especificado': 0 };
        patients.forEach(patient => {
            const gender = patient.gender;
            if (gender === 'M') distribution['Masculino']++;
            else if (gender === 'F') distribution['Femenino']++;
            else if (gender === 'O') distribution['Otro']++;
            else distribution['No especificado']++;
        });
        return distribution;
    }

    analyzeAgeDistribution(patients) {
        const distribution = { '0-18': 0, '19-35': 0, '36-50': 0, '51-65': 0, '65+': 0 };
        patients.forEach(patient => {
            const age = Utils.calculateAge(patient.birth_date);
            if (age !== null) {
                if (age <= 18) distribution['0-18']++;
                else if (age <= 35) distribution['19-35']++;
                else if (age <= 50) distribution['36-50']++;
                else if (age <= 65) distribution['51-65']++;
                else distribution['65+']++;
            }
        });
        return distribution;
    }

    analyzeInsuranceDistribution(patients) {
        const distribution = {};
        patients.forEach(patient => {
            const insurance = patient.insurance || 'Sin seguro';
            distribution[insurance] = (distribution[insurance] || 0) + 1;
        });
        return distribution;
    }

    analyzeAppointmentStatus(appointments) {
        const distribution = {};
        appointments.forEach(appointment => {
            const status = appointment.status;
            distribution[status] = (distribution[status] || 0) + 1;
        });
        return distribution;
    }

    analyzeAppointmentTypes(appointments) {
        const distribution = {};
        appointments.forEach(appointment => {
            const type = appointment.appointment_type || 'No especificado';
            distribution[type] = (distribution[type] || 0) + 1;
        });
        return distribution;
    }

    analyzePaymentMethods(payments) {
        const distribution = {};
        payments.forEach(payment => {
            const method = payment.payment_method || 'No especificado';
            if (!distribution[method]) {
                distribution[method] = { count: 0, amount: 0 };
            }
            distribution[method].count++;
            distribution[method].amount += parseFloat(payment.amount);
        });
        return distribution;
    }

    analyzeInventoryCategories(inventory) {
        const distribution = {};
        inventory.forEach(item => {
            const category = item.category || 'Sin categoría';
            distribution[category] = (distribution[category] || 0) + 1;
        });
        return distribution;
    }

    analyzeInventoryStatus(inventory) {
        const distribution = { 'Disponible': 0, 'Stock Bajo': 0, 'Agotado': 0 };
        inventory.forEach(item => {
            if (item.quantity === 0) distribution['Agotado']++;
            else if (item.quantity <= item.min_stock) distribution['Stock Bajo']++;
            else distribution['Disponible']++;
        });
        return distribution;
    }

    analyzeMonthlyTrends(appointments) {
        // Implementación simplificada
        return {};
    }

    analyzeMonthlyRevenue(payments) {
        // Implementación simplificada
        return {};
    }
}

// Funciones para cargar secciones
function loadDashboard() {
    if (!window.dashboardManager) {
        window.dashboardManager = new DashboardManager();
    }
}

function loadReportsSection() {
    if (!window.reportsManager) {
        window.reportsManager = new ReportsManager();
    }
}

// Exportar funciones globales
window.loadDashboard = loadDashboard;
window.loadReportsSection = loadReportsSection;
window.dashboardManager = null;
window.reportsManager = null;
