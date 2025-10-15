# 🚀 Servicios Core Implementados - Dentis Suarez

## 📊 **StateManager** - Manejo de Estado Centralizado

### **Características:**
- ✅ Estado centralizado y reactivo
- ✅ Suscripciones a cambios específicos
- ✅ Historial de cambios (undo/redo)
- ✅ Persistencia automática
- ✅ Métricas de rendimiento

### **Uso Básico:**
```javascript
// Obtener estado
const user = window.stateManager.getState('auth.user');
const patients = window.stateManager.getState('data.patients');

// Establecer estado
window.stateManager.setState('auth.user', { name: 'Dr. García', role: 'doctor' });
window.stateManager.setState('ui.sidebarOpen', true);

// Suscribirse a cambios
const unsubscribe = window.stateManager.subscribe('auth.user', (newUser, oldUser) => {
    console.log('Usuario cambió:', newUser);
});

// Desuscribirse
unsubscribe();
```

### **API Completa:**
```javascript
// Estado
stateManager.getState(path)           // Obtener estado
stateManager.setState(path, value)    // Establecer estado
stateManager.subscribe(path, callback) // Suscribirse

// Historial
stateManager.undo()                   // Deshacer último cambio
stateManager.getHistory(limit)       // Obtener historial
stateManager.clearHistory()          // Limpiar historial

// Utilidades
stateManager.export()                 // Exportar estado
stateManager.import(stateJson)        // Importar estado
stateManager.getStats()              // Obtener estadísticas
```

---

## ✅ **ValidatorService** - Validaciones Robustas

### **Características:**
- ✅ Esquemas predefinidos (paciente, cita, inventario, pago)
- ✅ Validadores personalizados
- ✅ Validación en tiempo real
- ✅ Mensajes de error personalizados
- ✅ Sanitización integrada

### **Uso Básico:**
```javascript
// Validar datos de paciente
const patientData = {
    name: 'Juan Pérez',
    email: 'juan@email.com',
    phone: '+1234567890',
    birthDate: '1990-01-01'
};

const result = window.validatorService.validate('patient', patientData);

if (result.isValid) {
    console.log('Datos válidos:', result.data);
} else {
    console.log('Errores:', result.errors);
}
```

### **Esquemas Disponibles:**
- `patient` - Datos de pacientes
- `appointment` - Datos de citas
- `inventory` - Datos de inventario
- `payment` - Datos de pagos
- `user` - Datos de usuarios

### **Validadores Personalizados:**
```javascript
// Registrar validador personalizado
window.validatorService.registerCustomValidator('minAge', (value, minAge) => {
    const age = new Date().getFullYear() - new Date(value).getFullYear();
    return age >= minAge;
});

// Usar en esquema
const schema = {
    birthDate: {
        required: true,
        type: 'date',
        custom: {
            minAge: 18
        }
    }
};
```

---

## 🛡️ **SanitizerService** - Seguridad de Datos

### **Características:**
- ✅ Sanitización de HTML
- ✅ Limpieza de URLs y emails
- ✅ Sanitización específica por tipo de dato
- ✅ Configuración personalizable
- ✅ Detección de contenido peligroso

### **Uso Básico:**
```javascript
// Sanitizar entrada básica
const cleanInput = window.sanitizerService.sanitizeInput(userInput, {
    allowHtml: false,
    maxLength: 100,
    trim: true
});

// Sanitizar objeto completo
const cleanData = window.sanitizerService.sanitizeObject(data, {
    name: { trim: true, maxLength: 50 },
    email: { trim: true },
    phone: { trim: true }
});

// Sanitizar datos específicos
const cleanPatient = window.sanitizerService.sanitizePatientData(patientData);
const cleanAppointment = window.sanitizerService.sanitizeAppointmentData(appointmentData);
```

### **Métodos Específicos:**
```javascript
sanitizerService.sanitizeHtml(html)        // Sanitizar HTML
sanitizerService.sanitizeUrl(url)          // Sanitizar URL
sanitizerService.sanitizeEmail(email)      // Sanitizar email
sanitizerService.sanitizePhone(phone)      // Sanitizar teléfono
sanitizerService.sanitizeDate(date)        // Sanitizar fecha
sanitizerService.isSafe(input)             // Verificar seguridad
```

---

## 🔔 **NotificationService** - Notificaciones Avanzadas

### **Características:**
- ✅ 4 tipos: success, error, warning, info
- ✅ Acciones personalizables
- ✅ Sonidos opcionales
- ✅ Persistencia configurable
- ✅ Animaciones suaves
- ✅ Responsive design

### **Uso Básico:**
```javascript
// Notificaciones simples
window.notificationService.success('Éxito', 'Paciente creado correctamente');
window.notificationService.error('Error', 'No se pudo guardar el paciente');
window.notificationService.warning('Advertencia', 'Stock bajo en inventario');
window.notificationService.info('Información', 'Sistema actualizado');

// Notificaciones con acciones
window.notificationService.success('Paciente Creado', 'Juan Pérez agregado exitosamente', {
    actions: [
        {
            id: 'view',
            text: 'Ver Paciente',
            callback: () => viewPatient(patientId)
        },
        {
            id: 'create_appointment',
            text: 'Crear Cita',
            callback: () => createAppointment(patientId)
        }
    ]
});

// Notificaciones persistentes
window.notificationService.error('Error Crítico', 'Sistema no disponible', {
    persistent: true,
    duration: 0
});
```

### **Configuración:**
```javascript
// Configurar sonidos
window.notificationService.updateSettings({
    soundEnabled: true,
    autoRemove: true,
    defaultDuration: 5000
});

// Obtener estadísticas
const stats = window.notificationService.getStats();
console.log('Notificaciones activas:', stats.active);
```

---

## 🔗 **IntegrationService** - Servicios Integrados

### **Características:**
- ✅ Integración de todos los servicios
- ✅ Helpers globales para uso fácil
- ✅ Flujos de trabajo completos
- ✅ Manejo de errores integrado
- ✅ Validación y sanitización automática

### **Helpers Globales:**
```javascript
// Crear paciente con validación completa
const result = await window.createPatient({
    name: 'María García',
    email: 'maria@email.com',
    phone: '+1234567890',
    birthDate: '1985-05-15'
});

// Crear cita con validación completa
const appointment = await window.createAppointment({
    patientId: 'patient_123',
    date: '2024-01-15',
    time: '10:00',
    duration: 60,
    type: 'consulta'
});

// Notificaciones rápidas
window.notify('success', 'Título', 'Mensaje');
window.notify('error', 'Error', 'Descripción del error', {
    actions: [{ id: 'retry', text: 'Reintentar', callback: retryFunction }]
});

// Validación rápida
const validation = window.validate('patient', patientData);

// Sanitización rápida
const cleanData = window.sanitize(data, schema);
```

### **Flujos de Trabajo Completos:**
```javascript
// El IntegrationService maneja automáticamente:
// 1. Sanitización de datos
// 2. Validación completa
// 3. Manejo de errores
// 4. Actualización de estado
// 5. Notificaciones al usuario
// 6. Acciones de seguimiento

// Ejemplo: Crear paciente completo
const patient = await window.createPatient(patientData);
// ✅ Datos sanitizados
// ✅ Validación realizada
// ✅ Estado actualizado
// ✅ Notificación mostrada
// ✅ Acciones disponibles (Ver, Crear Cita, etc.)
```

---

## 🎯 **Ejemplos Prácticos**

### **1. Formulario de Paciente Completo:**
```javascript
async function handlePatientForm(formData) {
    try {
        // Sanitizar datos
        const cleanData = window.sanitizerService.sanitizePatientData(formData);
        
        // Validar datos
        const validation = window.validatorService.validate('patient', cleanData);
        if (!validation.isValid) {
            window.notificationService.error('Errores de Validación', 
                validation.errors.map(e => e.message).join('\n'));
            return;
        }
        
        // Crear paciente
        const result = await window.createPatient(cleanData);
        
        if (result.success) {
            // Actualizar UI
            updatePatientList();
            // Mostrar éxito
            window.notificationService.success('Paciente Creado', 
                `${result.data.name} agregado exitosamente`);
        }
        
    } catch (error) {
        window.errorManager.handleError(error);
    }
}
```

### **2. Sistema de Citas con Validación:**
```javascript
async function scheduleAppointment(appointmentData) {
    // Validar disponibilidad
    const isAvailable = await window.integrationService.checkAvailability(
        appointmentData.date, 
        appointmentData.time
    );
    
    if (!isAvailable) {
        window.notificationService.warning('Horario No Disponible', 
            'Seleccione otro horario', {
            actions: [{
                id: 'select_other',
                text: 'Ver Horarios',
                callback: () => showAvailabilityModal()
            }]
        });
        return;
    }
    
    // Crear cita
    const result = await window.createAppointment(appointmentData);
    
    if (result.success) {
        // Enviar recordatorio
        window.integrationService.sendReminder(result.data.id);
    }
}
```

### **3. Dashboard con Estado Reactivo:**
```javascript
// Suscribirse a cambios de pacientes
window.stateManager.subscribe('data.patients', (patients) => {
    updatePatientCount(patients.length);
    updateRecentPatients(patients.slice(-5));
});

// Suscribirse a cambios de citas
window.stateManager.subscribe('data.appointments', (appointments) => {
    updateAppointmentCount(appointments.length);
    updateTodayAppointments(
        appointments.filter(a => isToday(a.date))
    );
});

// Suscribirse a notificaciones
window.stateManager.subscribe('ui.notifications', (notifications) => {
    updateNotificationBadge(notifications.length);
});
```

---

## 🔧 **Configuración y Personalización**

### **Configurar StateManager:**
```javascript
// Cambiar tamaño de historial
window.stateManager.maxHistorySize = 100;

// Configurar persistencia
window.stateManager.setupAutoSave(); // Cada 30 segundos
```

### **Configurar ValidatorService:**
```javascript
// Registrar esquema personalizado
window.validatorService.registerSchema('custom', {
    field: {
        required: true,
        type: 'string',
        minLength: 3,
        pattern: /^[a-zA-Z]+$/
    }
});
```

### **Configurar SanitizerService:**
```javascript
// Actualizar configuración
window.sanitizerService.updateConfig({
    allowedTags: ['b', 'i', 'em', 'strong'],
    maxLength: {
        text: 2000,
        textarea: 10000
    }
});
```

### **Configurar NotificationService:**
```javascript
// Personalizar configuración
window.notificationService.updateSettings({
    soundEnabled: false,
    autoRemove: true,
    defaultDuration: 3000,
    maxNotifications: 5
});
```

---

## 📊 **Monitoreo y Debugging**

### **Obtener Estadísticas:**
```javascript
// Estadísticas del sistema
const stats = window.integrationService.getSystemStats();
console.log('Estadísticas:', stats);

// Estado del StateManager
const stateStats = window.stateManager.getStats();
console.log('Estado:', stateStats);

// Notificaciones
const notificationStats = window.notificationService.getStats();
console.log('Notificaciones:', notificationStats);
```

### **Debugging:**
```javascript
// Exportar estado completo
const stateExport = window.stateManager.export();
console.log('Estado exportado:', stateExport);

// Exportar errores
const errors = window.errorManager.exportErrors();
console.log('Errores:', errors);

// Verificar servicios
console.log('Servicios disponibles:', {
    stateManager: !!window.stateManager,
    validatorService: !!window.validatorService,
    sanitizerService: !!window.sanitizerService,
    notificationService: !!window.notificationService,
    integrationService: !!window.integrationService
});
```

---

## 🚀 **Próximos Pasos**

1. **Implementar CacheManager** para optimización
2. **Crear ThemeManager** para temas avanzados
3. **Agregar AnalyticsService** para métricas
4. **Implementar LoggerService** profesional
5. **Crear sistema de testing** automatizado

---

## 💡 **Consejos de Uso**

1. **Siempre sanitizar** datos de entrada antes de validar
2. **Usar validaciones** antes de guardar datos
3. **Manejar errores** con try-catch y notificaciones
4. **Suscribirse** a cambios de estado para UI reactiva
5. **Configurar** servicios según necesidades específicas

¡El sistema ahora es mucho más robusto, seguro y mantenible! 🎉
