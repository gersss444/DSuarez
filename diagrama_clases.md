# Diagrama de Clases - Sistema de Gestión Dental (DentaFlow)

## Descripción del Sistema

**DentaFlow** es un sistema de gestión dental moderno desarrollado en JavaScript vanilla que incluye gestión completa de pacientes, citas, inventario, pagos y administración del sistema.

## Diagrama de Clases Simplificado

```mermaid
classDiagram
    %% === APLICACIÓN PRINCIPAL ===
    class DentalManagementApp {
        -currentUser: Object
        -currentSection: String
        -sidebarOpen: Boolean
        +init(): void
        +loadSection(section): void
        +showNotification(message, type): void
        +showConfirmation(message, callback): void
        +getGeneralStats(): Object
        +exportSystemData(): Object
        +backupSystem(): void
    }

    %% === GESTIÓN DE AUTENTICACIÓN ===
    class AuthManager {
        -currentUser: Object
        -sessionTimeout: Number
        +login(username, password): Boolean
        +logout(): void
        +isAuthenticated(): Boolean
        +getCurrentUser(): Object
        +hasRole(role): Boolean
    }

    %% === GESTORES DE MÓDULOS ===
    class PatientManager {
        -patients: Array
        -currentPage: Number
        -searchTerm: String
        +loadPatients(): void
        +renderPatients(): void
        +savePatient(data): void
        +deletePatient(id): void
        +exportPatients(): void
    }

    class AppointmentManager {
        -appointments: Array
        -patients: Array
        +loadData(): void
        +renderAppointments(): void
        +saveAppointment(data): void
        +completeAppointment(id): void
        +cancelAppointment(id): void
        +showCalendarView(): void
    }

    class InventoryManager {
        -inventory: Array
        +loadInventory(): void
        +renderInventory(): void
        +saveItem(data): void
        +adjustStock(id): void
        +showLowStockAlert(): void
    }

    class PaymentManager {
        -payments: Array
        -appointments: Array
        +loadData(): void
        +renderPayments(): void
        +savePayment(data): void
        +completePayment(id): void
        +showMonthlyReport(): void
    }

    class DashboardManager {
        -stats: Object
        +loadDashboardData(): void
        +updateStats(): void
        +renderCharts(): void
        +sendWhatsAppReminder(id): void
    }

    class ReportsManager {
        +generatePatientReport(): void
        +generateFinancialReport(): void
        +generateInventoryReport(): void
        +analyzeGenderDistribution(): Object
        +analyzePaymentMethods(): Object
    }

    class AdminManager {
        +getSystemStats(): Object
        +exportAllData(): void
        +backupSystem(): void
        +checkSystemHealth(): void
        +showUserManagement(): void
    }

    %% === UTILIDADES Y SERVICIOS ===
    class ModalManager {
        -activeModal: Element
        +show(content, options): void
        +close(): void
        +confirm(message, callback): void
        +info(title, message): void
        +error(message): void
    }

    class Utils {
        +formatDate(date): String
        +formatCurrency(amount): String
        +generateId(): String
        +isValidEmail(email): Boolean
        +debounce(func, wait): Function
        +exportToCSV(data, filename): void
    }

    %% === CAPA DE DATOS ===
    class PatientDB {
        +getAll(): Array
        +getById(id): Object
        +create(data): Object
        +update(id, data): Object
        +delete(id): Boolean
        +search(query): Array
    }

    class AppointmentDB {
        +getAll(): Array
        +create(data): Object
        +update(id, data): Object
        +delete(id): Boolean
    }

    class InventoryDB {
        +getAll(): Array
        +create(data): Object
        +update(id, data): Object
        +delete(id): Boolean
    }

    class PaymentDB {
        +getAll(): Array
        +create(data): Object
        +update(id, data): Object
        +delete(id): Boolean
    }

    class LocalStorageDB {
        +getData(key): Array
        +saveData(key, data): Boolean
        +generateId(): String
    }

    %% === CONFIGURACIÓN ===
    class APP_CONFIG {
        +name: String
        +version: String
        +timeout: Number
        +itemsPerPage: Number
    }

    class USER_ROLES {
        +admin: String
        +doctor: String
        +secretary: String
    }

    %% === RELACIONES PRINCIPALES ===
    DentalManagementApp --> AuthManager : "gestiona autenticación"
    DentalManagementApp --> PatientManager : "gestiona pacientes"
    DentalManagementApp --> AppointmentManager : "gestiona citas"
    DentalManagementApp --> InventoryManager : "gestiona inventario"
    DentalManagementApp --> PaymentManager : "gestiona pagos"
    DentalManagementApp --> DashboardManager : "gestiona dashboard"
    DentalManagementApp --> ReportsManager : "gestiona reportes"
    DentalManagementApp --> AdminManager : "gestiona administración"
    DentalManagementApp --> ModalManager : "usa modales"
    DentalManagementApp --> Utils : "usa utilidades"

    %% === RELACIONES DE DATOS ===
    PatientManager --> PatientDB : "accede a datos"
    AppointmentManager --> AppointmentDB : "accede a datos"
    AppointmentManager --> PatientDB : "relaciona con pacientes"
    InventoryManager --> InventoryDB : "accede a datos"
    PaymentManager --> PaymentDB : "accede a datos"
    PaymentManager --> AppointmentDB : "relaciona con citas"
    DashboardManager --> PatientDB : "obtiene estadísticas"
    DashboardManager --> AppointmentDB : "obtiene estadísticas"
    DashboardManager --> PaymentDB : "obtiene estadísticas"
    DashboardManager --> InventoryDB : "obtiene estadísticas"
    ReportsManager --> PatientDB : "genera reportes"
    ReportsManager --> AppointmentDB : "genera reportes"
    ReportsManager --> PaymentDB : "genera reportes"
    ReportsManager --> InventoryDB : "genera reportes"
    AdminManager --> PatientDB : "administra datos"
    AdminManager --> AppointmentDB : "administra datos"
    AdminManager --> PaymentDB : "administra datos"
    AdminManager --> InventoryDB : "administra datos"

    %% === FALLBACK DE DATOS ===
    PatientDB --> LocalStorageDB : "fallback si Supabase falla"
    AppointmentDB --> LocalStorageDB : "fallback si Supabase falla"
    InventoryDB --> LocalStorageDB : "fallback si Supabase falla"
    PaymentDB --> LocalStorageDB : "fallback si Supabase falla"

    %% === CONFIGURACIÓN ===
    APP_CONFIG --> DentalManagementApp : "configura aplicación"
    USER_ROLES --> AuthManager : "define roles"
```

## Descripción de las Clases Principales

### 🏗️ **Arquitectura General**
El sistema sigue un patrón **Manager** donde cada módulo tiene su propio gestor especializado, coordinados por la clase principal `DentalManagementApp`.

### 📋 **Clases Principales**

#### **DentalManagementApp** - Controlador Central
- **Función**: Coordina toda la aplicación y gestiona la navegación
- **Características**: Manejo de secciones, notificaciones globales, exportación de datos

#### **AuthManager** - Autenticación
- **Función**: Control de acceso y sesiones de usuario
- **Características**: Login/logout, roles (admin, doctor, secretaria), timeout de sesión

#### **PatientManager** - Gestión de Pacientes
- **Función**: CRUD completo de pacientes
- **Características**: Búsqueda, filtrado, exportación, validación de formularios

#### **AppointmentManager** - Gestión de Citas
- **Función**: Programación y seguimiento de citas médicas
- **Características**: Estados (programada/completada/cancelada), calendario, recordatorios WhatsApp

#### **InventoryManager** - Control de Inventario
- **Función**: Gestión de stock y productos dentales
- **Características**: Alertas de stock bajo, categorización, ajustes de inventario

#### **PaymentManager** - Gestión de Pagos
- **Función**: Facturación y seguimiento de pagos
- **Características**: Múltiples métodos de pago, generación de recibos, reportes financieros

#### **DashboardManager** - Panel Principal
- **Función**: Visualización de estadísticas y métricas
- **Características**: Gráficos, próximas citas, recordatorios automáticos

#### **ReportsManager** - Reportes Analíticos
- **Función**: Generación de reportes y análisis
- **Características**: Reportes de pacientes, análisis financiero, estadísticas demográficas

#### **AdminManager** - Administración del Sistema
- **Función**: Configuración y mantenimiento del sistema
- **Características**: Gestión de usuarios, respaldos, monitoreo de salud del sistema

### 🛠️ **Clases de Soporte**

#### **ModalManager** - Gestión de Modales
- **Función**: Manejo de ventanas modales y confirmaciones
- **Características**: Formularios, confirmaciones, notificaciones

#### **Utils** - Utilidades Generales
- **Función**: Funciones de ayuda y formateo
- **Características**: Formateo de fechas/monedas, validaciones, exportación CSV

### 💾 **Capa de Datos**

#### **PatientDB, AppointmentDB, InventoryDB, PaymentDB**
- **Función**: Acceso a datos con patrón Repository
- **Características**: CRUD operations, búsquedas, relaciones entre entidades

#### **LocalStorageDB** - Fallback de Datos
- **Función**: Almacenamiento local cuando Supabase no está disponible
- **Características**: Persistencia local, generación de IDs únicos

### ⚙️ **Configuración**

#### **APP_CONFIG** - Configuración de la Aplicación
- **Función**: Parámetros globales del sistema
- **Características**: Timeouts, paginación, formatos de fecha

#### **USER_ROLES** - Roles de Usuario
- **Función**: Definición de permisos y roles
- **Características**: Admin, Doctor, Secretaria con diferentes niveles de acceso

## 🎯 **Patrones de Diseño Utilizados**

1. **Manager Pattern**: Cada módulo tiene su propio gestor especializado
2. **Repository Pattern**: Clases *DB para abstracción de datos
3. **Singleton**: AuthManager y ModalManager como instancias únicas
4. **Observer Pattern**: Event listeners para interacciones de UI
5. **Factory Pattern**: Generación de IDs y números de recibo

## 🏛️ **Arquitectura del Sistema**

- **Frontend**: JavaScript vanilla con clases ES6
- **Almacenamiento**: Supabase (principal) + localStorage (fallback)
- **UI**: Modales responsivos y componentes reutilizables
- **Navegación**: SPA (Single Page Application)
- **Autenticación**: Sistema de roles jerárquico (Admin > Doctor > Secretaria)
- **Integración**: WhatsApp para recordatorios automáticos

