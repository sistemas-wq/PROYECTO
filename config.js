// Configuración de la aplicación
const CONFIG = {
    // Google Sheets API
    GOOGLE_SHEETS_API_KEY: 'YOUR_API_KEY_HERE', // Reemplazar con tu API key real
    DISCOVERY_DOC: 'https://sheets.googleapis.com/$discovery/rest?version=v4',
    SCOPES: 'https://www.googleapis.com/auth/spreadsheets',
    
    // Configuración de la cámara QR
    QR_SCANNER: {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0
    },
    
    // Configuración de la cámara de fotos
    CAMERA: {
        width: 400,
        height: 300,
        facingMode: 'user', // Cámara frontal
        quality: 0.8 // Calidad de la imagen (0-1)
    },
    
    // Configuración de horarios
    SCHEDULE: {
        morningCutoff: 12, // Hora límite para entrada (12:00 PM)
        timezone: 'America/Mexico_City' // Zona horaria
    },
    
    // Configuración de la hoja de cálculo
    SPREADSHEET: {
        defaultSheetName: 'Asistencia',
        columns: {
            name: 'A',
            department: 'B', 
            date: 'C',
            timeIn: 'D',
            timeOut: 'E',
            photo: 'F'
        }
    },
    
    // Configuración de la interfaz
    UI: {
        autoHideMessages: true,
        messageTimeout: 5000, // 5 segundos
        resetDelay: 2000 // 2 segundos después de guardar
    },
    
    // Departamentos disponibles
    DEPARTMENTS: [
        'Recursos Humanos',
        'Tecnología', 
        'Ventas',
        'Marketing',
        'Finanzas',
        'Operaciones',
        'Atención al Cliente',
        'Administración',
        'Producción',
        'Calidad'
    ],
    
    // Configuración de validación
    VALIDATION: {
        minNameLength: 2,
        maxNameLength: 100,
        requiredFields: ['name', 'department', 'photo']
    }
};

// Función para obtener configuración
function getConfig() {
    return CONFIG;
}

// Función para actualizar configuración
function updateConfig(key, value) {
    if (CONFIG.hasOwnProperty(key)) {
        CONFIG[key] = value;
        return true;
    }
    return false;
}

// Función para validar configuración
function validateConfig() {
    const errors = [];
    
    if (CONFIG.GOOGLE_SHEETS_API_KEY === 'YOUR_API_KEY_HERE') {
        errors.push('API Key de Google Sheets no configurada');
    }
    
    if (CONFIG.SCHEDULE.morningCutoff < 0 || CONFIG.SCHEDULE.morningCutoff > 23) {
        errors.push('Hora límite de entrada debe estar entre 0 y 23');
    }
    
    if (CONFIG.CAMERA.quality < 0 || CONFIG.CAMERA.quality > 1) {
        errors.push('Calidad de cámara debe estar entre 0 y 1');
    }
    
    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

// Exportar para uso en otros archivos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CONFIG, getConfig, updateConfig, validateConfig };
}