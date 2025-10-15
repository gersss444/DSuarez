/**
 * Página de Dashboard para Dentis Suarez
 * Panel principal con estadísticas y resumen
 */

class DashboardPage {
    constructor() {
        this.stats = {
            totalPatients: 0,
            todayAppointments: 0,
            monthlyRevenue: 0,
            lowStockItems: 0
        };
        this.init();
    }

    init() {
        this.loadStats();
        this.createDashboardContent();
        this.setupEventListeners();
    }

    /**
     * Cargar estadísticas
     */
    async loadStats() {
        try {
            // Simular carga de datos
            await new Promise(resolve => setTimeout(resolve, 500));

            this.stats = {
                totalPatients: 156,
                todayAppointments: 8,
                monthlyRevenue: 12500,
                lowStockItems: 3
            };

            this.updateStatsDisplay();
        } catch (error) {
            console.error('Error al cargar estadísticas:', error);
        }
    }

    /**
     * Crear contenido del dashboard
     */
    createDashboardContent() {
        const dashboardSection = document.getElementById('dashboard-section');
        if (!dashboardSection) return;

        dashboardSection.innerHTML = `
            <div class="section-header">
                <div class="header-content">
                    <h1>Dashboard</h1>
                    <p>Resumen general de la clínica dental</p>
                </div>
                <div class="header-actions">
                    <button class="btn-secondary" onclick="dashboardPage.refreshData()">
                        <i class="fas fa-sync-alt"></i>
                        Actualizar
                    </button>
                </div>
            </div>

            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon">
                        <i class="fas fa-users"></i>
                    </div>
                    <div class="stat-content">
                        <div class="stat-number" id="total-patients">${this.stats.totalPatients}</div>
                        <div class="stat-label">Pacientes Totales</div>
                        <div class="stat-change positive">
                            <i class="fas fa-arrow-up"></i>
                            +12% este mes
                        </div>
                    </div>
                </div>

                <div class="stat-card">
                    <div class="stat-icon">
                        <i class="fas fa-calendar-check"></i>
                    </div>
                    <div class="stat-content">
                        <div class="stat-number" id="today-appointments">${this.stats.todayAppointments}</div>
                        <div class="stat-label">Citas Hoy</div>
                        <div class="stat-change positive">
                            <i class="fas fa-arrow-up"></i>
                            +2 desde ayer
                        </div>
                    </div>
                </div>

                <div class="stat-card">
                    <div class="stat-icon">
                        <i class="fas fa-dollar-sign"></i>
                    </div>
                    <div class="stat-content">
                        <div class="stat-number" id="monthly-revenue">${window.utils?.formatCurrency(this.stats.monthlyRevenue) || '$12,500'}</div>
                        <div class="stat-label">Ingresos del Mes</div>
                        <div class="stat-change positive">
                            <i class="fas fa-arrow-up"></i>
                            +8% vs mes anterior
                        </div>
                    </div>
                </div>

                <div class="stat-card">
                    <div class="stat-icon">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <div class="stat-content">
                        <div class="stat-number" id="low-stock-items">${this.stats.lowStockItems}</div>
                        <div class="stat-label">Stock Bajo</div>
                        <div class="stat-change negative">
                            <i class="fas fa-arrow-down"></i>
                            Requiere atención
                        </div>
                    </div>
                </div>
            </div>

            <div class="dashboard-content">
                <div class="charts-section">
                    <div class="chart-card">
                        <div class="chart-header">
                            <h3>Ingresos Mensuales</h3>
                            <div class="chart-controls">
                                <select class="chart-period">
                                    <option value="6months">Últimos 6 meses</option>
                                    <option value="12months">Último año</option>
                                </select>
                            </div>
                        </div>
                        <div class="chart-content">
                            <canvas id="revenue-chart"></canvas>
                        </div>
                    </div>

                    <div class="chart-card">
                        <div class="chart-header">
                            <h3>Citas por Tipo</h3>
                            <div class="chart-controls">
                                <button class="chart-toggle active">Gráfico</button>
                                <button class="chart-toggle">Tabla</button>
                            </div>
                        </div>
                        <div class="chart-content">
                            <canvas id="appointments-chart"></canvas>
                        </div>
                    </div>
                </div>

                <div class="lists-section">
                    <div class="list-card">
                        <div class="list-header">
                            <h3>Próximas Citas</h3>
                            <div class="list-actions">
                                <button class="list-action" title="Ver todas">
                                    <i class="fas fa-external-link-alt"></i>
                                </button>
                            </div>
                        </div>
                        <div class="list-content">
                            <div class="appointments-list" id="upcoming-appointments">
                                <!-- Citas se cargarán aquí -->
                            </div>
                        </div>
                    </div>

                    <div class="list-card">
                        <div class="list-header">
                            <h3>Recordatorios</h3>
                            <div class="list-actions">
                                <button class="list-action" title="Ver todos">
                                    <i class="fas fa-external-link-alt"></i>
                                </button>
                            </div>
                        </div>
                        <div class="list-content">
                            <div class="reminders-list" id="reminders-list">
                                <!-- Recordatorios se cargarán aquí -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="quick-actions-section">
                <h3>Acciones Rápidas</h3>
                <div class="quick-actions-grid">
                    <a href="#" class="quick-action" onclick="dashboardPage.navigateTo('patients')">
                        <div class="action-icon">
                            <i class="fas fa-user-plus"></i>
                        </div>
                        <div class="action-label">Nuevo Paciente</div>
                    </a>
                    <a href="#" class="quick-action" onclick="dashboardPage.navigateTo('appointments')">
                        <div class="action-icon">
                            <i class="fas fa-calendar-plus"></i>
                        </div>
                        <div class="action-label">Nueva Cita</div>
                    </a>
                    <a href="#" class="quick-action" onclick="dashboardPage.navigateTo('inventory')">
                        <div class="action-icon">
                            <i class="fas fa-box"></i>
                        </div>
                        <div class="action-label">Inventario</div>
                    </a>
                    <a href="#" class="quick-action" onclick="dashboardPage.navigateTo('reports')">
                        <div class="action-icon">
                            <i class="fas fa-chart-bar"></i>
                        </div>
                        <div class="action-label">Reportes</div>
                    </a>
                </div>
            </div>
        `;
    }

    /**
     * Configurar event listeners
     */
    setupEventListeners() {
        // Cargar gráficos después de que se renderice el contenido
        setTimeout(() => {
            this.loadCharts();
            this.loadUpcomingAppointments();
            this.loadReminders();
        }, 100);
    }

    /**
     * Actualizar display de estadísticas
     */
    updateStatsDisplay() {
        const elements = {
            'total-patients': this.stats.totalPatients,
            'today-appointments': this.stats.todayAppointments,
            'monthly-revenue': window.utils?.formatCurrency(this.stats.monthlyRevenue) || '$12,500',
            'low-stock-items': this.stats.lowStockItems
        };

        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
    }

    /**
     * Cargar gráficos
     */
    loadCharts() {
        this.loadRevenueChart();
        this.loadAppointmentsChart();
    }

    /**
     * Cargar gráfico de ingresos
     */
    loadRevenueChart() {
        const canvas = document.getElementById('revenue-chart');
        if (!canvas || typeof Chart === 'undefined') return;

        const ctx = canvas.getContext('2d');
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
                datasets: [{
                    label: 'Ingresos',
                    data: [8500, 9200, 10800, 11200, 11800, 12500],
                    borderColor: '#0ea5e9',
                    backgroundColor: 'rgba(14, 165, 233, 0.1)',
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

    /**
     * Cargar gráfico de citas
     */
    loadAppointmentsChart() {
        const canvas = document.getElementById('appointments-chart');
        if (!canvas || typeof Chart === 'undefined') return;

        const ctx = canvas.getContext('2d');
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Consulta', 'Limpieza', 'Tratamiento', 'Revisión'],
                datasets: [{
                    data: [45, 25, 20, 10],
                    backgroundColor: [
                        '#0ea5e9',
                        '#10b981',
                        '#f59e0b',
                        '#ef4444'
                    ]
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

    /**
     * Cargar próximas citas
     */
    loadUpcomingAppointments() {
        const container = document.getElementById('upcoming-appointments');
        if (!container) return;

        const appointments = [
            { time: '09:00', patient: 'Juan Pérez', type: 'Consulta' },
            { time: '10:30', patient: 'María García', type: 'Limpieza' },
            { time: '11:15', patient: 'Carlos López', type: 'Tratamiento' },
            { time: '14:00', patient: 'Ana Martínez', type: 'Revisión' }
        ];

        container.innerHTML = appointments.map(apt => `
            <div class="appointment-item">
                <div class="appointment-time">${apt.time}</div>
                <div class="appointment-patient">${apt.patient}</div>
                <div class="appointment-type">${apt.type}</div>
            </div>
        `).join('');
    }

    /**
     * Cargar recordatorios
     */
    loadReminders() {
        const container = document.getElementById('reminders-list');
        if (!container) return;

        const reminders = [
            { patient: 'Pedro Sánchez', type: 'Seguimiento', date: 'Hoy' },
            { patient: 'Laura Ruiz', type: 'Recordatorio', date: 'Mañana' },
            { patient: 'Miguel Torres', type: 'Cita pendiente', date: 'En 2 días' }
        ];

        container.innerHTML = reminders.map(rem => `
            <div class="reminder-item">
                <div class="reminder-patient">${rem.patient}</div>
                <div class="reminder-details">${rem.type}</div>
                <div class="reminder-date">${rem.date}</div>
            </div>
        `).join('');
    }

    /**
     * Refrescar datos
     */
    async refreshData() {
        const button = document.querySelector('.btn-secondary');
        if (button) {
            button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Actualizando...';
            button.disabled = true;
        }

        await this.loadStats();
        this.loadUpcomingAppointments();
        this.loadReminders();

        if (button) {
            button.innerHTML = '<i class="fas fa-sync-alt"></i> Actualizar';
            button.disabled = false;
        }

        window.modalManager?.success('Éxito', 'Datos actualizados correctamente');
    }

    /**
     * Navegar a sección
     * @param {string} section - Sección a navegar
     */
    navigateTo(section) {
        // Implementar navegación
        console.log(`Navegando a: ${section}`);
    }
}

// Crear instancia global
window.dashboardPage = new DashboardPage();

// Exportar para uso global
window.DashboardPage = DashboardPage;
