// Configuración de Google Sheets
const GOOGLE_SHEETS_CONFIG = {
    // IMPORTANTE: Reemplaza esta URL con la URL de tu Google Apps Script
    // Instrucciones en README.md
    SCRIPT_URL: 'TU_GOOGLE_APPS_SCRIPT_URL_AQUI',
    
    // Opcional: ID de la hoja de cálculo (para referencia)
    SPREADSHEET_ID: '',
    
    // Nombre de la hoja donde se guardarán los registros
    SHEET_NAME: 'Asistencia'
};

// Exportar configuración
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GOOGLE_SHEETS_CONFIG;
}
