// Variables globales
let html5QrcodeScanner;
let currentStream = null;
let capturedPhoto = null;

// Configuración de Google Sheets
const GOOGLE_SHEETS_API_KEY = 'YOUR_API_KEY_HERE'; // Reemplazar con tu API key
const DISCOVERY_DOC = 'https://sheets.googleapis.com/$discovery/rest?version=v4';
const SCOPES = 'https://www.googleapis.com/auth/spreadsheets';

// Inicialización cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    setupEventListeners();
    initializeQRScanner();
    loadConfiguration();
}

function setupEventListeners() {
    // Botones de captura de foto
    document.getElementById('capture-btn').addEventListener('click', capturePhoto);
    document.getElementById('retake-btn').addEventListener('click', retakePhoto);
    
    // Formulario de asistencia
    document.getElementById('attendance-form').addEventListener('submit', handleFormSubmit);
    
    // Botón de reset
    document.getElementById('reset-btn').addEventListener('click', resetApp);
    
    // Botón de prueba de conexión
    document.getElementById('test-connection').addEventListener('click', testGoogleSheetsConnection);
}

function initializeQRScanner() {
    html5QrcodeScanner = new Html5QrcodeScanner(
        "qr-reader",
        { 
            fps: 10, 
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0
        },
        false
    );
    
    html5QrcodeScanner.render(onScanSuccess, onScanFailure);
}

function onScanSuccess(decodedText, decodedResult) {
    console.log(`Código QR escaneado: ${decodedText}`);
    
    // Detener el escáner
    html5QrcodeScanner.clear();
    
    // Mostrar mensaje de éxito
    showMessage('Código QR escaneado correctamente', 'success');
    
    // Procesar el código QR (asumiendo que contiene datos del empleado)
    processQRCode(decodedText);
}

function onScanFailure(error) {
    // No mostrar errores frecuentes para evitar spam
    if (error && !error.includes('No QR code found')) {
        console.log('Error al escanear QR:', error);
    }
}

function processQRCode(qrData) {
    try {
        // Intentar parsear como JSON
        const employeeData = JSON.parse(qrData);
        
        // Llenar el formulario con los datos del QR
        document.getElementById('employee-name').value = employeeData.name || '';
        document.getElementById('department').value = employeeData.department || '';
        
    } catch (e) {
        // Si no es JSON, usar el texto como nombre
        document.getElementById('employee-name').value = qrData;
    }
    
    // Determinar tipo de registro basado en la hora actual
    const now = new Date();
    const currentHour = now.getHours();
    const attendanceType = currentHour < 12 ? 'Entrada' : 'Salida';
    
    // Llenar campos automáticos
    document.getElementById('attendance-type').value = attendanceType;
    document.getElementById('timestamp').value = now.toLocaleString('es-ES');
    
    // Mostrar sección de captura de foto
    showPhotoSection();
}

function showPhotoSection() {
    document.getElementById('photo-section').style.display = 'block';
    startCamera();
}

function startCamera() {
    navigator.mediaDevices.getUserMedia({ 
        video: { 
            width: 400, 
            height: 300,
            facingMode: 'user' // Cámara frontal
        } 
    })
    .then(stream => {
        currentStream = stream;
        const video = document.getElementById('video');
        video.srcObject = stream;
        video.play();
    })
    .catch(err => {
        console.error('Error al acceder a la cámara:', err);
        showMessage('Error al acceder a la cámara. Verifica los permisos.', 'error');
    });
}

function capturePhoto() {
    const video = document.getElementById('video');
    const canvas = document.getElementById('canvas');
    const context = canvas.getContext('2d');
    
    // Configurar canvas con las dimensiones del video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Dibujar el frame actual del video en el canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Convertir a base64
    capturedPhoto = canvas.toDataURL('image/jpeg', 0.8);
    
    // Mostrar preview
    const preview = document.getElementById('photo-preview');
    preview.innerHTML = `<img src="${capturedPhoto}" alt="Foto capturada">`;
    
    // Ocultar video y mostrar controles
    video.style.display = 'none';
    document.getElementById('capture-btn').style.display = 'none';
    document.getElementById('retake-btn').style.display = 'inline-block';
    
    // Mostrar formulario
    showFormSection();
}

function retakePhoto() {
    // Mostrar video nuevamente
    document.getElementById('video').style.display = 'block';
    document.getElementById('capture-btn').style.display = 'inline-block';
    document.getElementById('retake-btn').style.display = 'none';
    
    // Limpiar preview
    document.getElementById('photo-preview').innerHTML = '';
    capturedPhoto = null;
}

function showFormSection() {
    document.getElementById('form-section').style.display = 'block';
    
    // Mostrar foto capturada en el formulario
    if (capturedPhoto) {
        const photoDisplay = document.getElementById('captured-photo-display');
        photoDisplay.innerHTML = `<img src="${capturedPhoto}" alt="Foto del empleado">`;
    }
}

function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('employee-name').value,
        department: document.getElementById('department').value,
        attendanceType: document.getElementById('attendance-type').value,
        timestamp: document.getElementById('timestamp').value,
        photo: capturedPhoto
    };
    
    // Validar datos
    if (!formData.name || !formData.department) {
        showMessage('Por favor completa todos los campos requeridos', 'error');
        return;
    }
    
    if (!capturedPhoto) {
        showMessage('Por favor captura una fotografía', 'error');
        return;
    }
    
    // Guardar en Google Sheets
    saveToGoogleSheets(formData);
}

async function saveToGoogleSheets(data) {
    try {
        showMessage('Guardando datos en Google Sheets...', 'info');
        
        // Verificar configuración
        const spreadsheetId = document.getElementById('spreadsheet-id').value;
        const sheetName = document.getElementById('sheet-name').value;
        
        if (!spreadsheetId) {
            showMessage('Por favor configura el ID de la hoja de cálculo', 'error');
            return;
        }
        
        // Inicializar Google Sheets API
        await gapi.load('client', initializeGapi);
        
        // Preparar datos para enviar
        const now = new Date();
        const date = now.toLocaleDateString('es-ES');
        const time = now.toLocaleTimeString('es-ES');
        
        const rowData = [
            data.name,
            data.department,
            date,
            data.attendanceType === 'Entrada' ? time : '',
            data.attendanceType === 'Salida' ? time : '',
            data.photo // La foto se guardará como base64
        ];
        
        // Enviar datos a Google Sheets
        await appendToSheet(spreadsheetId, sheetName, rowData);
        
        showMessage('Datos guardados exitosamente en Google Sheets', 'success');
        
        // Resetear la aplicación después de un breve delay
        setTimeout(() => {
            resetApp();
        }, 2000);
        
    } catch (error) {
        console.error('Error al guardar en Google Sheets:', error);
        showMessage('Error al guardar en Google Sheets: ' + error.message, 'error');
    }
}

async function initializeGapi() {
    try {
        await gapi.client.init({
            apiKey: GOOGLE_SHEETS_API_KEY,
            discoveryDocs: [DISCOVERY_DOC],
        });
    } catch (error) {
        console.error('Error al inicializar Google API:', error);
        throw error;
    }
}

async function appendToSheet(spreadsheetId, sheetName, rowData) {
    const range = `${sheetName}!A:F`;
    
    const valueRange = {
        values: [rowData]
    };
    
    const request = gapi.client.sheets.spreadsheets.values.append({
        spreadsheetId: spreadsheetId,
        range: range,
        valueInputOption: 'RAW',
        resource: valueRange
    });
    
    const response = await request;
    return response;
}

function testGoogleSheetsConnection() {
    const spreadsheetId = document.getElementById('spreadsheet-id').value;
    const sheetName = document.getElementById('sheet-name').value;
    
    if (!spreadsheetId) {
        showMessage('Por favor ingresa el ID de la hoja de cálculo', 'error');
        return;
    }
    
    showMessage('Probando conexión...', 'info');
    
    // Aquí podrías implementar una prueba real de conexión
    // Por ahora, solo validamos que los campos estén llenos
    showMessage('Configuración guardada. Recuerda configurar tu API key de Google Sheets.', 'success');
}

function resetApp() {
    // Limpiar formulario
    document.getElementById('attendance-form').reset();
    
    // Ocultar secciones
    document.getElementById('photo-section').style.display = 'none';
    document.getElementById('form-section').style.display = 'none';
    
    // Limpiar foto
    capturedPhoto = null;
    document.getElementById('photo-preview').innerHTML = '';
    document.getElementById('captured-photo-display').innerHTML = '';
    
    // Detener cámara
    if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
        currentStream = null;
    }
    
    // Reiniciar escáner QR
    html5QrcodeScanner.clear();
    initializeQRScanner();
    
    showMessage('Aplicación reiniciada. Escanea un nuevo código QR.', 'info');
}

function showMessage(message, type) {
    const statusContainer = document.getElementById('status-messages');
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    statusContainer.innerHTML = '';
    statusContainer.appendChild(alertDiv);
    
    // Auto-ocultar mensajes de éxito e info después de 5 segundos
    if (type === 'success' || type === 'info') {
        setTimeout(() => {
            alertDiv.remove();
        }, 5000);
    }
}

function loadConfiguration() {
    // Cargar configuración guardada del localStorage
    const savedSpreadsheetId = localStorage.getItem('spreadsheetId');
    const savedSheetName = localStorage.getItem('sheetName');
    
    if (savedSpreadsheetId) {
        document.getElementById('spreadsheet-id').value = savedSpreadsheetId;
    }
    if (savedSheetName) {
        document.getElementById('sheet-name').value = savedSheetName;
    }
    
    // Guardar configuración cuando cambie
    document.getElementById('spreadsheet-id').addEventListener('change', function() {
        localStorage.setItem('spreadsheetId', this.value);
    });
    
    document.getElementById('sheet-name').addEventListener('change', function() {
        localStorage.setItem('sheetName', this.value);
    });
}

// Función para generar código QR de ejemplo (para testing)
function generateSampleQR() {
    const sampleData = {
        name: "Juan Pérez",
        department: "Tecnología",
        employeeId: "EMP001"
    };
    
    return JSON.stringify(sampleData);
}

// Exportar funciones para uso global
window.generateSampleQR = generateSampleQR;