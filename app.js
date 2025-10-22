// Variables globales
let html5QrCode;
let videoStream;
let capturedPhotoData = null;
let qrData = null;
let isScanning = false;

// Elementos DOM
const startScanBtn = document.getElementById('startScan');
const stopScanBtn = document.getElementById('stopScan');
const employeeInfo = document.getElementById('employeeInfo');
const photoSection = document.getElementById('photoSection');
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const capturedPhoto = document.getElementById('capturedPhoto');
const captureBtn = document.getElementById('captureBtn');
const retakeBtn = document.getElementById('retakeBtn');
const submitBtn = document.getElementById('submitBtn');
const statusMessage = document.getElementById('statusMessage');

// Campos de información
const nombreInput = document.getElementById('nombre');
const departamentoInput = document.getElementById('departamento');
const fechaInput = document.getElementById('fecha');
const horaInput = document.getElementById('hora');
const tipoRegistroLabel = document.getElementById('tipoRegistroLabel');

// Inicializar la aplicación
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
});

function setupEventListeners() {
    startScanBtn.addEventListener('click', startQRScanner);
    stopScanBtn.addEventListener('click', stopQRScanner);
    captureBtn.addEventListener('click', capturePhoto);
    retakeBtn.addEventListener('click', retakePhoto);
    submitBtn.addEventListener('click', submitAttendance);
}

// Función para iniciar el escáner de QR
async function startQRScanner() {
    try {
        const qrReader = document.getElementById('qr-reader');
        
        html5QrCode = new Html5Qrcode("qr-reader");
        
        const config = {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0
        };

        await html5QrCode.start(
            { facingMode: "environment" },
            config,
            onScanSuccess,
            onScanError
        );

        isScanning = true;
        startScanBtn.style.display = 'none';
        stopScanBtn.style.display = 'inline-block';
        showStatus('Escaneo iniciado. Apunta la cámara al código QR.', 'info');
    } catch (err) {
        console.error('Error al iniciar escáner:', err);
        showStatus('Error al acceder a la cámara. Verifica los permisos.', 'error');
    }
}

// Función para detener el escáner de QR
async function stopQRScanner() {
    if (html5QrCode && isScanning) {
        try {
            await html5QrCode.stop();
            html5QrCode.clear();
            isScanning = false;
            startScanBtn.style.display = 'inline-block';
            stopScanBtn.style.display = 'none';
            showStatus('Escaneo detenido.', 'info');
        } catch (err) {
            console.error('Error al detener escáner:', err);
        }
    }
}

// Callback cuando se escanea exitosamente un QR
function onScanSuccess(decodedText, decodedResult) {
    console.log('QR escaneado:', decodedText);
    qrData = decodedText;
    
    // Detener el escaneo
    stopQRScanner();
    
    // Procesar los datos del QR
    processQRData(decodedText);
}

function onScanError(errorMessage) {
    // No mostrar errores continuos mientras escanea
    console.log('Escaneando...');
}

// Procesar los datos del QR
function processQRData(data) {
    try {
        // Intentar parsear el QR como JSON
        let employeeData;
        try {
            employeeData = JSON.parse(data);
        } catch {
            // Si no es JSON, asumir formato simple: nombre,departamento
            const parts = data.split(',');
            employeeData = {
                nombre: parts[0] || '',
                departamento: parts[1] || ''
            };
        }

        // Obtener fecha y hora actual
        const now = new Date();
        const fecha = now.toLocaleDateString('es-MX');
        const hora = now.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
        const horaActual = now.getHours();

        // Determinar si es entrada o salida (antes de 12:00 PM es entrada)
        const tipoRegistro = horaActual < 12 ? 'entrada' : 'salida';
        
        // Llenar los campos
        nombreInput.value = employeeData.nombre || '';
        departamentoInput.value = employeeData.departamento || '';
        fechaInput.value = fecha;
        horaInput.value = hora;
        
        // Actualizar la etiqueta según el tipo
        tipoRegistroLabel.textContent = tipoRegistro === 'entrada' ? 'Hora de Entrada:' : 'Hora de Salida:';

        // Mostrar secciones
        employeeInfo.style.display = 'block';
        photoSection.style.display = 'block';

        // Iniciar la cámara para la foto
        startCamera();

        showStatus('✓ Código QR procesado correctamente. Ahora captura la foto.', 'success');
    } catch (error) {
        console.error('Error al procesar QR:', error);
        showStatus('Error al procesar el código QR.', 'error');
    }
}

// Iniciar cámara para captura de foto
async function startCamera() {
    try {
        videoStream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
                facingMode: 'user',
                width: { ideal: 640 },
                height: { ideal: 480 }
            } 
        });
        video.srcObject = videoStream;
        video.style.display = 'block';
        capturedPhoto.style.display = 'none';
        captureBtn.style.display = 'inline-block';
    } catch (err) {
        console.error('Error al acceder a la cámara:', err);
        showStatus('Error al acceder a la cámara frontal.', 'error');
    }
}

// Capturar foto
function capturePhoto() {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // Convertir canvas a imagen
    capturedPhotoData = canvas.toDataURL('image/jpeg', 0.8);
    capturedPhoto.src = capturedPhotoData;
    
    // Mostrar la foto capturada
    video.style.display = 'none';
    capturedPhoto.style.display = 'block';
    
    // Actualizar botones
    captureBtn.style.display = 'none';
    retakeBtn.style.display = 'inline-block';
    submitBtn.style.display = 'inline-block';
    
    showStatus('✓ Foto capturada. Revisa la imagen y guarda el registro.', 'success');
}

// Tomar otra foto
function retakePhoto() {
    capturedPhotoData = null;
    video.style.display = 'block';
    capturedPhoto.style.display = 'none';
    captureBtn.style.display = 'inline-block';
    retakeBtn.style.display = 'none';
    submitBtn.style.display = 'none';
}

// Enviar datos a Google Sheets
async function submitAttendance() {
    if (!capturedPhotoData) {
        showStatus('Por favor, captura una foto antes de guardar.', 'error');
        return;
    }

    const nombre = nombreInput.value.trim();
    const departamento = departamentoInput.value.trim();

    if (!nombre || !departamento) {
        showStatus('Por favor, completa todos los campos.', 'error');
        return;
    }

    // Mostrar loading
    showStatus('Guardando registro...', 'info');
    submitBtn.disabled = true;

    try {
        const now = new Date();
        const horaActual = now.getHours();
        const tipoRegistro = horaActual < 12 ? 'entrada' : 'salida';

        const data = {
            nombre: nombre,
            departamento: departamento,
            fecha: fechaInput.value,
            hora: horaInput.value,
            tipoRegistro: tipoRegistro,
            foto: capturedPhotoData,
            timestamp: new Date().toISOString()
        };

        // Enviar a Google Sheets
        const response = await sendToGoogleSheets(data);

        if (response.success) {
            showStatus('✓ Registro guardado exitosamente en Google Sheets.', 'success');
            
            // Detener la cámara
            if (videoStream) {
                videoStream.getTracks().forEach(track => track.stop());
            }

            // Reiniciar después de 3 segundos
            setTimeout(() => {
                resetForm();
            }, 3000);
        } else {
            throw new Error(response.error || 'Error desconocido');
        }
    } catch (error) {
        console.error('Error al guardar:', error);
        showStatus('Error al guardar el registro: ' + error.message, 'error');
        submitBtn.disabled = false;
    }
}

// Enviar datos a Google Sheets usando Google Apps Script
async function sendToGoogleSheets(data) {
    try {
        // Verificar que existe la configuración
        if (typeof GOOGLE_SHEETS_CONFIG === 'undefined') {
            throw new Error('Configuración de Google Sheets no encontrada. Configura el archivo config.js');
        }

        const scriptURL = GOOGLE_SHEETS_CONFIG.SCRIPT_URL;
        
        if (!scriptURL || scriptURL === 'TU_GOOGLE_APPS_SCRIPT_URL_AQUI') {
            throw new Error('Por favor, configura tu URL de Google Apps Script en config.js');
        }

        const formData = new FormData();
        formData.append('nombre', data.nombre);
        formData.append('departamento', data.departamento);
        formData.append('fecha', data.fecha);
        formData.append('hora', data.hora);
        formData.append('tipoRegistro', data.tipoRegistro);
        formData.append('foto', data.foto);
        formData.append('timestamp', data.timestamp);

        const response = await fetch(scriptURL, {
            method: 'POST',
            body: formData,
            mode: 'no-cors' // Necesario para Google Apps Script
        });

        // Con no-cors no podemos leer la respuesta, asumimos éxito si no hay error
        return { success: true };
    } catch (error) {
        console.error('Error al enviar a Google Sheets:', error);
        return { success: false, error: error.message };
    }
}

// Mostrar mensajes de estado
function showStatus(message, type) {
    statusMessage.textContent = message;
    statusMessage.className = 'status-message ' + type;
    statusMessage.style.display = 'block';
    
    // Auto-ocultar después de 5 segundos si es éxito
    if (type === 'success') {
        setTimeout(() => {
            statusMessage.style.display = 'none';
        }, 5000);
    }
}

// Reiniciar formulario
function resetForm() {
    // Limpiar campos
    nombreInput.value = '';
    departamentoInput.value = '';
    fechaInput.value = '';
    horaInput.value = '';
    capturedPhotoData = null;
    qrData = null;

    // Ocultar secciones
    employeeInfo.style.display = 'none';
    photoSection.style.display = 'none';
    statusMessage.style.display = 'none';

    // Resetear botones
    startScanBtn.style.display = 'inline-block';
    stopScanBtn.style.display = 'none';
    captureBtn.style.display = 'inline-block';
    retakeBtn.style.display = 'none';
    submitBtn.style.display = 'none';
    submitBtn.disabled = false;

    // Detener streams
    if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
    }
}
