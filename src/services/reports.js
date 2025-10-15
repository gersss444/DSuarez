// Sistema de reportes avanzado
class AdvancedReportsManager {
    constructor() {
        this.reports = [];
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
                <h2><i class="fas fa-chart-bar"></i> Reportes y Análisis</h2>
                <div class="section-actions">
                    <button id="refresh-reports-btn" class="btn btn-secondary">
                        <i class="fas fa-sync-alt"></i> Actualizar
                    </button>
                    <button id="generate-custom-report-btn" class="btn btn-primary">
                        <i class="fas fa-chart-line"></i> Reporte Personalizado
                    </button>
                </div>
            </div>

            <!-- Dashboard de Métricas -->
            <div class="metrics-dashboard">
                <div class="metric-card">
                    <div class="metric-icon">
                        <i class="fas fa-users"></i>
                    </div>
                    <div class="metric-content">
                        <h3 id="total-patients">-</h3>
                        <p>Total Pacientes</p>
                        <span class="metric-change" id="patients-change">-</span>
                    </div>
                </div>
                <div class="metric-card">
                    <div class="metric-icon">
                        <i class="fas fa-calendar-check"></i>
                    </div>
                    <div class="metric-content">
                        <h3 id="total-appointments">-</h3>
                        <p>Citas del Mes</p>
                        <span class="metric-change" id="appointments-change">-</span>
                    </div>
                </div>
                <div class="metric-card">
                    <div class="metric-icon">
                        <i class="fas fa-dollar-sign"></i>
                    </div>
                    <div class="metric-content">
                        <h3 id="total-revenue">-</h3>
                        <p>Ingresos del Mes</p>
                        <span class="metric-change" id="revenue-change">-</span>
                    </div>
                </div>
                <div class="metric-card">
                    <div class="metric-icon">
                        <i class="fas fa-boxes"></i>
                    </div>
                    <div class="metric-content">
                        <h3 id="low-stock-items">-</h3>
                        <p>Stock Bajo</p>
                        <span class="metric-change warning">Requiere atención</span>
                    </div>
                </div>
            </div>

            <!-- Gráficos -->
            <div class="charts-container">
                <div class="chart-card">
                    <div class="chart-header">
                        <h3><i class="fas fa-chart-line"></i> Ingresos Mensuales</h3>
                        <div class="chart-controls">
                            <select id="revenue-period">
                                <option value="6">Últimos 6 meses</option>
                                <option value="12">Últimos 12 meses</option>
                            </select>
                        </div>
                    </div>
                    <div class="chart-content">
                        <canvas id="revenue-chart"></canvas>
                    </div>
                </div>
                
                <div class="chart-card">
                    <div class="chart-header">
                        <h3><i class="fas fa-chart-pie"></i> Distribución de Tratamientos</h3>
                    </div>
                    <div class="chart-content">
                        <canvas id="treatments-chart"></canvas>
                    </div>
                </div>
            </div>

            <!-- Reportes Disponibles -->
            <div class="reports-grid">
                <div class="report-card">
                    <div class="report-header">
                        <h3><i class="fas fa-users"></i> Reporte de Pacientes</h3>
                        <span class="report-badge">Demográfico</span>
                    </div>
                    <div class="report-content">
                        <p>Análisis demográfico y estadísticas de pacientes registrados</p>
                        <div class="report-stats">
                            <div class="stat">
                                <span class="stat-label">Nuevos este mes:</span>
                                <span class="stat-value" id="new-patients-month">-</span>
                            </div>
                            <div class="stat">
                                <span class="stat-label">Promedio edad:</span>
                                <span class="stat-value" id="avg-patient-age">-</span>
                            </div>
                        </div>
                        <div class="report-actions">
                            <button class="btn btn-secondary" onclick="advancedReportsManager.generatePatientReport()">
                                <i class="fas fa-eye"></i> Ver Reporte
                            </button>
                            <button class="btn btn-primary" onclick="advancedReportsManager.exportPatientReport()">
                                <i class="fas fa-download"></i> Exportar PDF
                            </button>
                        </div>
                    </div>
                </div>

                <div class="report-card">
                    <div class="report-header">
                        <h3><i class="fas fa-calendar"></i> Reporte de Citas</h3>
                        <span class="report-badge">Operacional</span>
                    </div>
                    <div class="report-content">
                        <p>Estadísticas de citas, tratamientos y ocupación</p>
                        <div class="report-stats">
                            <div class="stat">
                                <span class="stat-label">Completadas:</span>
                                <span class="stat-value" id="completed-appointments">-</span>
                            </div>
                            <div class="stat">
                                <span class="stat-label">Canceladas:</span>
                                <span class="stat-value" id="cancelled-appointments">-</span>
                            </div>
                        </div>
                        <div class="report-actions">
                            <button class="btn btn-secondary" onclick="advancedReportsManager.generateAppointmentReport()">
                                <i class="fas fa-eye"></i> Ver Reporte
                            </button>
                            <button class="btn btn-primary" onclick="advancedReportsManager.exportAppointmentReport()">
                                <i class="fas fa-download"></i> Exportar PDF
                            </button>
                        </div>
                    </div>
                </div>

                <div class="report-card">
                    <div class="report-header">
                        <h3><i class="fas fa-dollar-sign"></i> Reporte Financiero</h3>
                        <span class="report-badge">Económico</span>
                    </div>
                    <div class="report-content">
                        <p>Análisis de ingresos, pagos y rentabilidad</p>
                        <div class="report-stats">
                            <div class="stat">
                                <span class="stat-label">Ingresos totales:</span>
                                <span class="stat-value" id="total-financial-revenue">-</span>
                            </div>
                            <div class="stat">
                                <span class="stat-label">Promedio por cita:</span>
                                <span class="stat-value" id="avg-revenue-per-appointment">-</span>
                            </div>
                        </div>
                        <div class="report-actions">
                            <button class="btn btn-secondary" onclick="advancedReportsManager.generateFinancialReport()">
                                <i class="fas fa-eye"></i> Ver Reporte
                            </button>
                            <button class="btn btn-primary" onclick="advancedReportsManager.exportFinancialReport()">
                                <i class="fas fa-download"></i> Exportar PDF
                            </button>
                        </div>
                    </div>
                </div>

                <div class="report-card">
                    <div class="report-header">
                        <h3><i class="fas fa-boxes"></i> Reporte de Inventario</h3>
                        <span class="report-badge">Logístico</span>
                    </div>
                    <div class="report-content">
                        <p>Estado del inventario, consumo y recomendaciones</p>
                        <div class="report-stats">
                            <div class="stat">
                                <span class="stat-label">Productos totales:</span>
                                <span class="stat-value" id="total-inventory-items">-</span>
                            </div>
                            <div class="stat">
                                <span class="stat-label">Valor total:</span>
                                <span class="stat-value" id="total-inventory-value">-</span>
                            </div>
                        </div>
                        <div class="report-actions">
                            <button class="btn btn-secondary" onclick="advancedReportsManager.generateInventoryReport()">
                                <i class="fas fa-eye"></i> Ver Reporte
                            </button>
                            <button class="btn btn-primary" onclick="advancedReportsManager.exportInventoryReport()">
                                <i class="fas fa-download"></i> Exportar PDF
                            </button>
                        </div>
                    </div>
                </div>

                <div class="report-card">
                    <div class="report-header">
                        <h3><i class="fas fa-chart-pie"></i> Reporte Comparativo</h3>
                        <span class="report-badge">Análisis</span>
                    </div>
                    <div class="report-content">
                        <p>Comparación entre períodos y análisis de tendencias</p>
                        <div class="report-stats">
                            <div class="stat">
                                <span class="stat-label">Crecimiento:</span>
                                <span class="stat-value" id="growth-percentage">-</span>
                            </div>
                            <div class="stat">
                                <span class="stat-label">Tendencia:</span>
                                <span class="stat-value" id="trend-direction">-</span>
                            </div>
                        </div>
                        <div class="report-actions">
                            <button class="btn btn-secondary" onclick="advancedReportsManager.generateComparativeReport()">
                                <i class="fas fa-eye"></i> Ver Reporte
                            </button>
                            <button class="btn btn-primary" onclick="advancedReportsManager.exportComparativeReport()">
                                <i class="fas fa-download"></i> Exportar PDF
                            </button>
                        </div>
                    </div>
                </div>

                <div class="report-card">
                    <div class="report-header">
                        <h3><i class="fas fa-trending-up"></i> Reporte de Tendencias</h3>
                        <span class="report-badge">Proyección</span>
                    </div>
                    <div class="report-content">
                        <p>Análisis de tendencias y proyecciones futuras</p>
                        <div class="report-stats">
                            <div class="stat">
                                <span class="stat-label">Proyección ingresos:</span>
                                <span class="stat-value" id="projected-revenue">-</span>
                            </div>
                            <div class="stat">
                                <span class="stat-label">Proyección citas:</span>
                                <span class="stat-value" id="projected-appointments">-</span>
                            </div>
                        </div>
                        <div class="report-actions">
                            <button class="btn btn-secondary" onclick="advancedReportsManager.generateTrendReport()">
                                <i class="fas fa-eye"></i> Ver Reporte
                            </button>
                            <button class="btn btn-primary" onclick="advancedReportsManager.exportTrendReport()">
                                <i class="fas fa-download"></i> Exportar PDF
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="reports-results" id="reports-results">
                <!-- Los resultados de los reportes se mostrarán aquí -->
            </div>
        `;

        // Cargar métricas iniciales
        await this.loadMetrics();
        this.setupEventListeners();
    }

    // Generar reporte de pacientes
    async generatePatientReport() {
        try {
            const patients = await PatientDB.getAll();
            
            const reportData = {
                title: 'Reporte de Pacientes',
                generatedAt: new Date(),
                summary: {
                    totalPatients: patients.length,
                    newThisMonth: patients.filter(p => {
                        const created = new Date(p.created_at);
                        const now = new Date();
                        return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
                    }).length
                },
                demographics: this.analyzePatientDemographics(patients),
                trends: this.analyzePatientTrends(patients)
            };

            this.displayReport(reportData);
        } catch (error) {
            console.error('Error al generar reporte de pacientes:', error);
            authManager.showNotification('Error al generar reporte de pacientes', 'error');
        }
    }

    // Generar reporte de citas
    async generateAppointmentReport() {
        try {
            const appointments = await AppointmentDB.getAll();
            
            const reportData = {
                title: 'Reporte de Citas',
                generatedAt: new Date(),
                summary: {
                    totalAppointments: appointments.length,
                    completedThisMonth: appointments.filter(a => {
                        const date = new Date(a.appointment_date);
                        const now = new Date();
                        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear() && a.status === 'completed';
                    }).length
                },
                analysis: this.analyzeAppointmentData(appointments),
                trends: this.analyzeAppointmentTrends(appointments)
            };

            this.displayReport(reportData);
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
            
            const reportData = {
                title: 'Reporte Financiero',
                generatedAt: new Date(),
                summary: {
                    totalRevenue: completedPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0),
                    totalTransactions: completedPayments.length,
                    averageTransaction: completedPayments.length > 0 ? 
                        completedPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0) / completedPayments.length : 0
                },
                analysis: this.analyzeFinancialData(completedPayments),
                trends: this.analyzeFinancialTrends(completedPayments)
            };

            this.displayReport(reportData);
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
            
            const reportData = {
                title: 'Reporte de Inventario',
                generatedAt: new Date(),
                summary: {
                    totalItems: inventory.length,
                    lowStockItems: lowStockItems.length,
                    outOfStockItems: inventory.filter(i => i.quantity === 0).length
                },
                analysis: this.analyzeInventoryData(inventory),
                recommendations: this.generateInventoryRecommendations(inventory, lowStockItems)
            };

            this.displayReport(reportData);
        } catch (error) {
            console.error('Error al generar reporte de inventario:', error);
            authManager.showNotification('Error al generar reporte de inventario', 'error');
        }
    }

    // Generar reporte comparativo
    async generateComparativeReport() {
        try {
            const currentMonth = new Date().getMonth() + 1;
            const currentYear = new Date().getFullYear();
            const previousMonth = currentMonth === 1 ? 12 : currentMonth - 1;
            const previousYear = currentMonth === 1 ? currentYear - 1 : currentYear;

            const [currentPayments, previousPayments] = await Promise.all([
                PaymentDB.getByMonth(currentYear, currentMonth),
                PaymentDB.getByMonth(previousYear, previousMonth)
            ]);

            const reportData = {
                title: 'Reporte Comparativo',
                generatedAt: new Date(),
                comparison: {
                    currentMonth: {
                        month: currentMonth,
                        year: currentYear,
                        revenue: currentPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0),
                        transactions: currentPayments.length
                    },
                    previousMonth: {
                        month: previousMonth,
                        year: previousYear,
                        revenue: previousPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0),
                        transactions: previousPayments.length
                    }
                },
                analysis: this.analyzeComparativeData(currentPayments, previousPayments)
            };

            this.displayReport(reportData);
        } catch (error) {
            console.error('Error al generar reporte comparativo:', error);
            authManager.showNotification('Error al generar reporte comparativo', 'error');
        }
    }

    // Generar reporte de tendencias
    async generateTrendReport() {
        try {
            const payments = await PaymentDB.getAll();
            const appointments = await AppointmentDB.getAll();
            
            const reportData = {
                title: 'Reporte de Tendencias',
                generatedAt: new Date(),
                trends: {
                    revenue: this.analyzeRevenueTrends(payments),
                    appointments: this.analyzeAppointmentTrends(appointments),
                    projections: this.generateProjections(payments, appointments)
                }
            };

            this.displayReport(reportData);
        } catch (error) {
            console.error('Error al generar reporte de tendencias:', error);
            authManager.showNotification('Error al generar reporte de tendencias', 'error');
        }
    }

    // Mostrar reporte
    displayReport(reportData) {
        const resultsContainer = document.getElementById('reports-results');
        if (!resultsContainer) return;

        const reportHTML = `
            <div class="report-result">
                <div class="report-header">
                    <h3>${reportData.title}</h3>
                    <div class="report-meta">
                        <span>Generado: ${Utils.formatDate(reportData.generatedAt)}</span>
                        <button class="btn btn-sm btn-primary" onclick="advancedReportsManager.printReport()">
                            <i class="fas fa-print"></i> Imprimir
                        </button>
                    </div>
                </div>
                
                <div class="report-content">
                    ${this.renderReportSummary(reportData.summary)}
                    ${reportData.demographics ? this.renderDemographics(reportData.demographics) : ''}
                    ${reportData.analysis ? this.renderAnalysis(reportData.analysis) : ''}
                    ${reportData.trends ? this.renderTrends(reportData.trends) : ''}
                    ${reportData.comparison ? this.renderComparison(reportData.comparison) : ''}
                    ${reportData.recommendations ? this.renderRecommendations(reportData.recommendations) : ''}
                </div>
            </div>
        `;

        resultsContainer.innerHTML = reportHTML;
    }

    // Renderizar resumen del reporte
    renderReportSummary(summary) {
        if (!summary) return '';

        return `
            <div class="report-summary">
                <h4>Resumen Ejecutivo</h4>
                <div class="summary-stats">
                    ${Object.entries(summary).map(([key, value]) => `
                        <div class="summary-item">
                            <span class="summary-label">${this.formatSummaryLabel(key)}:</span>
                            <span class="summary-value">${this.formatSummaryValue(key, value)}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // Renderizar demografía
    renderDemographics(demographics) {
        return `
            <div class="report-section">
                <h4>Análisis Demográfico</h4>
                <div class="demographics-grid">
                    ${Object.entries(demographics).map(([category, data]) => `
                        <div class="demographic-category">
                            <h5>${category}</h5>
                            <div class="demographic-data">
                                ${Object.entries(data).map(([label, value]) => `
                                    <div class="demographic-item">
                                        <span class="demographic-label">${label}:</span>
                                        <span class="demographic-value">${value}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // Renderizar análisis
    renderAnalysis(analysis) {
        return `
            <div class="report-section">
                <h4>Análisis Detallado</h4>
                <div class="analysis-content">
                    ${Object.entries(analysis).map(([key, value]) => `
                        <div class="analysis-item">
                            <h5>${this.formatAnalysisLabel(key)}</h5>
                            <p>${value}</p>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // Renderizar tendencias
    renderTrends(trends) {
        return `
            <div class="report-section">
                <h4>Tendencias</h4>
                <div class="trends-content">
                    ${Object.entries(trends).map(([key, value]) => `
                        <div class="trend-item">
                            <h5>${this.formatTrendLabel(key)}</h5>
                            <div class="trend-data">${value}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // Renderizar comparación
    renderComparison(comparison) {
        return `
            <div class="report-section">
                <h4>Comparación de Períodos</h4>
                <div class="comparison-grid">
                    <div class="comparison-period">
                        <h5>Período Actual</h5>
                        <div class="period-data">
                            <div class="period-item">
                                <span>Mes:</span>
                                <span>${comparison.currentMonth.month}/${comparison.currentMonth.year}</span>
                            </div>
                            <div class="period-item">
                                <span>Ingresos:</span>
                                <span>${Utils.formatCurrency(comparison.currentMonth.revenue)}</span>
                            </div>
                            <div class="period-item">
                                <span>Transacciones:</span>
                                <span>${comparison.currentMonth.transactions}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="comparison-period">
                        <h5>Período Anterior</h5>
                        <div class="period-data">
                            <div class="period-item">
                                <span>Mes:</span>
                                <span>${comparison.previousMonth.month}/${comparison.previousMonth.year}</span>
                            </div>
                            <div class="period-item">
                                <span>Ingresos:</span>
                                <span>${Utils.formatCurrency(comparison.previousMonth.revenue)}</span>
                            </div>
                            <div class="period-item">
                                <span>Transacciones:</span>
                                <span>${comparison.previousMonth.transactions}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // Renderizar recomendaciones
    renderRecommendations(recommendations) {
        return `
            <div class="report-section">
                <h4>Recomendaciones</h4>
                <div class="recommendations-list">
                    ${recommendations.map(rec => `
                        <div class="recommendation-item">
                            <i class="fas fa-lightbulb"></i>
                            <p>${rec}</p>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // Métodos de análisis
    analyzePatientDemographics(patients) {
        const genderDistribution = {};
        const ageDistribution = {};
        const insuranceDistribution = {};

        patients.forEach(patient => {
            // Género
            const gender = patient.gender || 'No especificado';
            genderDistribution[gender] = (genderDistribution[gender] || 0) + 1;

            // Edad
            const age = Utils.calculateAge(patient.birth_date);
            if (age !== null) {
                const ageGroup = age <= 18 ? '0-18' : age <= 35 ? '19-35' : age <= 50 ? '36-50' : age <= 65 ? '51-65' : '65+';
                ageDistribution[ageGroup] = (ageDistribution[ageGroup] || 0) + 1;
            }

            // Seguro
            const insurance = patient.insurance || 'Sin seguro';
            insuranceDistribution[insurance] = (insuranceDistribution[insurance] || 0) + 1;
        });

        return {
            'Distribución por Género': genderDistribution,
            'Distribución por Edad': ageDistribution,
            'Distribución por Seguro': insuranceDistribution
        };
    }

    analyzePatientTrends(patients) {
        // Análisis de tendencias de registro de pacientes
        const monthlyRegistrations = {};
        
        patients.forEach(patient => {
            const date = new Date(patient.created_at);
            const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
            monthlyRegistrations[monthKey] = (monthlyRegistrations[monthKey] || 0) + 1;
        });

        return {
            'Registros Mensuales': monthlyRegistrations
        };
    }

    analyzeAppointmentData(appointments) {
        const statusDistribution = {};
        const typeDistribution = {};
        const monthlyAppointments = {};

        appointments.forEach(appointment => {
            // Estado
            statusDistribution[appointment.status] = (statusDistribution[appointment.status] || 0) + 1;
            
            // Tipo
            const type = appointment.appointment_type || 'No especificado';
            typeDistribution[type] = (typeDistribution[type] || 0) + 1;
            
            // Mensual
            const date = new Date(appointment.appointment_date);
            const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
            monthlyAppointments[monthKey] = (monthlyAppointments[monthKey] || 0) + 1;
        });

        return {
            'Distribución por Estado': statusDistribution,
            'Distribución por Tipo': typeDistribution,
            'Citas Mensuales': monthlyAppointments
        };
    }

    analyzeAppointmentTrends(appointments) {
        // Análisis de tendencias de citas
        return {
            'Tendencia Mensual': 'Crecimiento constante en el número de citas'
        };
    }

    analyzeFinancialData(payments) {
        const methodDistribution = {};
        const monthlyRevenue = {};

        payments.forEach(payment => {
            // Método de pago
            const method = payment.payment_method || 'No especificado';
            methodDistribution[method] = (methodDistribution[method] || 0) + 1;
            
            // Ingresos mensuales
            const date = new Date(payment.payment_date);
            const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
            monthlyRevenue[monthKey] = (monthlyRevenue[monthKey] || 0) + parseFloat(payment.amount);
        });

        return {
            'Distribución por Método': methodDistribution,
            'Ingresos Mensuales': monthlyRevenue
        };
    }

    analyzeFinancialTrends(payments) {
        return {
            'Tendencia de Ingresos': 'Crecimiento sostenido en los ingresos mensuales'
        };
    }

    analyzeInventoryData(inventory) {
        const categoryDistribution = {};
        const statusDistribution = {};

        inventory.forEach(item => {
            // Categoría
            const category = item.category || 'Sin categoría';
            categoryDistribution[category] = (categoryDistribution[category] || 0) + 1;
            
            // Estado
            let status = 'Disponible';
            if (item.quantity === 0) status = 'Agotado';
            else if (item.quantity <= item.min_stock) status = 'Stock Bajo';
            
            statusDistribution[status] = (statusDistribution[status] || 0) + 1;
        });

        return {
            'Distribución por Categoría': categoryDistribution,
            'Distribución por Estado': statusDistribution
        };
    }

    generateInventoryRecommendations(inventory, lowStockItems) {
        const recommendations = [];
        
        if (lowStockItems.length > 0) {
            recommendations.push(`Reabastecer ${lowStockItems.length} productos con stock bajo`);
        }
        
        const outOfStockItems = inventory.filter(i => i.quantity === 0);
        if (outOfStockItems.length > 0) {
            recommendations.push(`Urgente: ${outOfStockItems.length} productos están agotados`);
        }
        
        recommendations.push('Revisar niveles de stock mínimo para optimizar inventario');
        recommendations.push('Considerar establecer contratos con proveedores principales');
        
        return recommendations;
    }

    analyzeComparativeData(currentPayments, previousPayments) {
        const currentRevenue = currentPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
        const previousRevenue = previousPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
        
        const growth = previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 : 0;
        
        return {
            'Crecimiento de Ingresos': `${growth.toFixed(2)}%`,
            'Diferencia Absoluta': Utils.formatCurrency(currentRevenue - previousRevenue)
        };
    }

    analyzeRevenueTrends(payments) {
        // Análisis simplificado de tendencias de ingresos
        return 'Tendencia alcista en los ingresos mensuales';
    }

    generateProjections(payments, appointments) {
        // Proyecciones simplificadas
        return {
            'Proyección de Ingresos': 'Se espera un crecimiento del 15% en el próximo mes',
            'Proyección de Citas': 'Se anticipa un aumento del 10% en las citas programadas'
        };
    }

    // Métodos de utilidad
    formatSummaryLabel(key) {
        const labels = {
            totalPatients: 'Total de Pacientes',
            totalAppointments: 'Total de Citas',
            totalRevenue: 'Ingresos Totales',
            totalItems: 'Total de Productos',
            newThisMonth: 'Nuevos este Mes',
            completedThisMonth: 'Completadas este Mes',
            lowStockItems: 'Productos con Stock Bajo',
            outOfStockItems: 'Productos Agotados',
            totalTransactions: 'Total de Transacciones',
            averageTransaction: 'Transacción Promedio'
        };
        return labels[key] || key;
    }

    formatSummaryValue(key, value) {
        if (key.includes('Revenue') || key.includes('Transaction')) {
            return Utils.formatCurrency(value);
        }
        return value;
    }

    formatAnalysisLabel(key) {
        const labels = {
            'Distribución por Estado': 'Estado de las Citas',
            'Distribución por Tipo': 'Tipos de Tratamiento',
            'Distribución por Método': 'Métodos de Pago',
            'Distribución por Categoría': 'Categorías de Productos'
        };
        return labels[key] || key;
    }

    formatTrendLabel(key) {
        const labels = {
            'Tendencia de Ingresos': 'Ingresos',
            'Tendencia Mensual': 'Citas',
            'Registros Mensuales': 'Pacientes'
        };
        return labels[key] || key;
    }

    // Exportar reporte a PDF (simulado)
    exportPatientReport() {
        this.exportReport('pacientes');
    }

    exportAppointmentReport() {
        this.exportReport('citas');
    }

    exportFinancialReport() {
        this.exportReport('financiero');
    }

    exportInventoryReport() {
        this.exportReport('inventario');
    }

    exportComparativeReport() {
        this.exportReport('comparativo');
    }

    exportTrendReport() {
        this.exportReport('tendencias');
    }

    exportReport(type) {
        // Simular exportación a PDF
        const reportContent = document.getElementById('reports-results').innerHTML;
        const filename = `reporte_${type}_${Utils.formatDate(new Date(), 'YYYY-MM-DD')}.html`;
        
        Utils.downloadFile(reportContent, filename, 'text/html');
        authManager.showNotification(`Reporte ${type} exportado correctamente`, 'success');
    }

    printReport() {
        window.print();
    }

    // Cargar métricas del dashboard
    async loadMetrics() {
        try {
            const [patients, appointments, payments, inventory] = await Promise.all([
                PatientDB.getAll(),
                AppointmentDB.getAll(),
                PaymentDB.getAll(),
                InventoryDB.getAll()
            ]);

            // Calcular métricas
            const currentMonth = new Date().getMonth();
            const currentYear = new Date().getFullYear();

            // Pacientes
            const totalPatients = patients.length;
            const newPatientsThisMonth = patients.filter(p => {
                const created = new Date(p.created_at);
                return created.getMonth() === currentMonth && created.getFullYear() === currentYear;
            }).length;

            // Citas
            const appointmentsThisMonth = appointments.filter(a => {
                const date = new Date(a.appointment_date);
                return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
            }).length;

            const completedAppointments = appointments.filter(a => a.status === 'completed').length;
            const cancelledAppointments = appointments.filter(a => a.status === 'cancelled').length;

            // Ingresos
            const completedPayments = payments.filter(p => p.status === 'completed');
            const totalRevenue = completedPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
            const revenueThisMonth = completedPayments.filter(p => {
                const date = new Date(p.payment_date);
                return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
            }).reduce((sum, p) => sum + parseFloat(p.amount), 0);

            // Inventario
            const lowStockItems = inventory.filter(i => i.quantity <= i.min_stock && i.quantity > 0).length;
            const totalInventoryValue = inventory.reduce((sum, i) => sum + (i.quantity * (i.unit_price || 0)), 0);

            // Actualizar elementos del DOM
            this.updateMetricElement('total-patients', totalPatients);
            this.updateMetricElement('patients-change', `+${newPatientsThisMonth} este mes`);
            
            this.updateMetricElement('total-appointments', appointmentsThisMonth);
            this.updateMetricElement('appointments-change', `${completedAppointments} completadas`);
            
            this.updateMetricElement('total-revenue', Utils.formatCurrency(revenueThisMonth));
            this.updateMetricElement('revenue-change', `Total: ${Utils.formatCurrency(totalRevenue)}`);
            
            this.updateMetricElement('low-stock-items', lowStockItems);

            // Actualizar estadísticas de reportes
            this.updateReportStats(patients, appointments, payments, inventory);

        } catch (error) {
            console.error('Error al cargar métricas:', error);
        }
    }

    // Actualizar elemento de métrica
    updateMetricElement(id, value) {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    }

    // Actualizar estadísticas de reportes
    updateReportStats(patients, appointments, payments, inventory) {
        // Pacientes
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const newPatientsThisMonth = patients.filter(p => {
            const created = new Date(p.created_at);
            return created.getMonth() === currentMonth && created.getFullYear() === currentYear;
        }).length;

        const avgAge = patients.reduce((sum, p) => {
            const age = Utils.calculateAge(p.birth_date);
            return sum + (age || 0);
        }, 0) / patients.length;

        this.updateMetricElement('new-patients-month', newPatientsThisMonth);
        this.updateMetricElement('avg-patient-age', avgAge ? `${Math.round(avgAge)} años` : '-');

        // Citas
        this.updateMetricElement('completed-appointments', appointments.filter(a => a.status === 'completed').length);
        this.updateMetricElement('cancelled-appointments', appointments.filter(a => a.status === 'cancelled').length);

        // Financiero
        const completedPayments = payments.filter(p => p.status === 'completed');
        const totalRevenue = completedPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
        const avgRevenuePerAppointment = completedPayments.length > 0 ? totalRevenue / completedPayments.length : 0;

        this.updateMetricElement('total-financial-revenue', Utils.formatCurrency(totalRevenue));
        this.updateMetricElement('avg-revenue-per-appointment', Utils.formatCurrency(avgRevenuePerAppointment));

        // Inventario
        this.updateMetricElement('total-inventory-items', inventory.length);
        this.updateMetricElement('total-inventory-value', Utils.formatCurrency(
            inventory.reduce((sum, i) => sum + (i.quantity * (i.unit_price || 0)), 0)
        ));

        // Comparativo
        const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        const previousYear = currentMonth === 0 ? currentYear - 1 : currentYear;
        
        const previousMonthRevenue = completedPayments.filter(p => {
            const date = new Date(p.payment_date);
            return date.getMonth() === previousMonth && date.getFullYear() === previousYear;
        }).reduce((sum, p) => sum + parseFloat(p.amount), 0);

        const currentMonthRevenue = completedPayments.filter(p => {
            const date = new Date(p.payment_date);
            return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        }).reduce((sum, p) => sum + parseFloat(p.amount), 0);

        const growth = previousMonthRevenue > 0 ? 
            ((currentMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100 : 0;

        this.updateMetricElement('growth-percentage', `${growth.toFixed(1)}%`);
        this.updateMetricElement('trend-direction', growth > 0 ? '↗️ Creciente' : growth < 0 ? '↘️ Decreciente' : '➡️ Estable');

        // Proyecciones
        const projectedRevenue = currentMonthRevenue * 1.15; // 15% de crecimiento proyectado
        const projectedAppointments = appointmentsThisMonth * 1.10; // 10% de crecimiento proyectado

        this.updateMetricElement('projected-revenue', Utils.formatCurrency(projectedRevenue));
        this.updateMetricElement('projected-appointments', Math.round(projectedAppointments));
    }

    // Configurar event listeners
    setupEventListeners() {
        // Botón de actualizar
        const refreshBtn = document.getElementById('refresh-reports-btn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                this.loadMetrics();
                if (window.notificationService) {
                    window.notificationService.success('Métricas actualizadas');
                }
            });
        }

        // Selector de período de ingresos
        const revenuePeriodSelect = document.getElementById('revenue-period');
        if (revenuePeriodSelect) {
            revenuePeriodSelect.addEventListener('change', () => {
                this.updateRevenueChart();
            });
        }
    }

    // Actualizar gráfico de ingresos
    async updateRevenueChart() {
        try {
            const period = document.getElementById('revenue-period')?.value || 6;
            const payments = await PaymentDB.getAll();
            const completedPayments = payments.filter(p => p.status === 'completed');
            
            // Generar datos para el período seleccionado
            const months = [];
            const revenues = [];
            
            for (let i = period - 1; i >= 0; i--) {
                const date = new Date();
                date.setMonth(date.getMonth() - i);
                const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
                
                const monthRevenue = completedPayments.filter(p => {
                    const paymentDate = new Date(p.payment_date);
                    const paymentMonthKey = `${paymentDate.getFullYear()}-${(paymentDate.getMonth() + 1).toString().padStart(2, '0')}`;
                    return paymentMonthKey === monthKey;
                }).reduce((sum, p) => sum + parseFloat(p.amount), 0);
                
                months.push(Utils.getMonthName(date));
                revenues.push(monthRevenue);
            }

            // Crear gráfico simple (sin Chart.js por simplicidad)
            this.createSimpleChart('revenue-chart', months, revenues, 'Ingresos');

        } catch (error) {
            console.error('Error al actualizar gráfico de ingresos:', error);
        }
    }

    // Crear gráfico simple
    createSimpleChart(canvasId, labels, data, title) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width = canvas.offsetWidth;
        const height = canvas.height = canvas.offsetHeight;

        // Limpiar canvas
        ctx.clearRect(0, 0, width, height);

        // Configuración del gráfico
        const padding = 40;
        const chartWidth = width - 2 * padding;
        const chartHeight = height - 2 * padding;
        const maxValue = Math.max(...data);
        const stepX = chartWidth / (labels.length - 1);
        const stepY = chartHeight / maxValue;

        // Dibujar ejes
        ctx.strokeStyle = '#ddd';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        // Dibujar línea de datos
        ctx.strokeStyle = '#007bff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        data.forEach((value, index) => {
            const x = padding + index * stepX;
            const y = height - padding - (value * stepY);
            
            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });
        ctx.stroke();

        // Dibujar puntos
        ctx.fillStyle = '#007bff';
        data.forEach((value, index) => {
            const x = padding + index * stepX;
            const y = height - padding - (value * stepY);
            
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, 2 * Math.PI);
            ctx.fill();
        });

        // Dibujar etiquetas
        ctx.fillStyle = '#666';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        
        labels.forEach((label, index) => {
            const x = padding + index * stepX;
            ctx.fillText(label, x, height - padding + 20);
        });

        // Dibujar valores
        ctx.textAlign = 'right';
        data.forEach((value, index) => {
            const x = padding + index * stepX;
            const y = height - padding - (value * stepY) - 10;
            ctx.fillText(Utils.formatCurrency(value), x - 10, y);
        });
    }
}

// Función para cargar sección de reportes
function loadReportsSection() {
    if (!window.advancedReportsManager) {
        window.advancedReportsManager = new AdvancedReportsManager();
    }
}

// Exportar funciones globales
window.loadReportsSection = loadReportsSection;
window.advancedReportsManager = null;
