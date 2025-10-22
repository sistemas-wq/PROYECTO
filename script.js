class AttendanceManager {
    constructor() {
        this.qrScanner = null;
        this.photoStream = null;
        this.employeeData = null;
        this.capturedPhoto = null;
        this.sheetId = '';
        this.apiKey = '';
        
        this.initializeElements();
        this.bindEvents();
        this.updateDateTime();
        setInterval(() => this.updateDateTime(), 1000);
    }

    initializeElements() {
        // Elementos del escáner QR
        this.qrVideo = document.getElementById('qr-video');
        this.startScannerBtn = document.getElementById('start-scanner');
        this.stopScannerBtn = document.getElementById('stop-scanner');
        
        // Elementos de captura de foto
        this.photoSection = document.getElementById('photo-section');
        this.photoVideo = document.getElementById('photo-video');
        this.photoCanvas = document.getElementById('photo-canvas');
        this.capturePhotoBtn = document.getElementById('capture-photo');
        this.retakePhotoBtn = document.getElementById('retake-photo');
        
        // Elementos de información del empleado
        this.employeeInfo = document.getElementById('employee-info');
        this.employeeName = document.getElementById('employee-name');
        this.employeeDepartment = document.getElementById('employee-department');
        this.currentDate = document.getElementById('current-date');
        this.currentTime = document.getElementById('current-time');
        this.recordType = document.getElementById('record-type');
        this.photoPreview = document.getElementById('photo-preview');
        this.capturedPhotoImg = document.getElementById('captured-photo');
        
        // Botones de acción
        this.confirmBtn = document.getElementById('confirm-registration');
        this.cancelBtn = document.getElementById('cancel-registration');
        
        // Elementos de estado
        this.statusMessage = document.getElementById('status-message');
        this.loading = document.getElementById('loading');
        
        // Configuración de Google Sheets
        this.sheetIdInput = document.getElementById('sheet-id');
        this.apiKeyInput = document.getElementById('api-key');
        this.testConnectionBtn = document.getElementById('test-connection');
    }

    bindEvents() {
        this.startScannerBtn.addEventListener('click', () => this.startQRScanner());
        this.stopScannerBtn.addEventListener('click', () => this.stopQRScanner());
        this.capturePhotoBtn.addEventListener('click', () => this.capturePhoto());
        this.retakePhotoBtn.addEventListener('click', () => this.retakePhoto());
        this.confirmBtn.addEventListener('click', () => this.confirmRegistration());
        this.cancelBtn.addEventListener('click', () => this.cancelRegistration());
        this.testConnectionBtn.addEventListener('click', () => this.testGoogleSheetsConnection());
    }

    updateDateTime() {
        const now = new Date();
        const dateStr = now.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
        const timeStr = now.toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        this.currentDate.textContent = dateStr;
        this.currentTime.textContent = timeStr;
    }

    async startQRScanner() {
        try {
            this.showStatus('Iniciando escáner QR...', 'info');
            
            // Verificar si el navegador soporta la API de cámara
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('Tu navegador no soporta acceso a la cámara');
            }

            // Solicitar permisos de cámara
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    facingMode: 'environment' // Usar cámara trasera en móviles
                } 
            });

            this.qrVideo.srcObject = stream;
            this.qrVideo.play();

            // Inicializar el escáner QR
            this.qrScanner = new QrScanner(this.qrVideo, (result) => {
                this.handleQRCode(result);
            }, {
                highlightScanRegion: true,
                highlightCodeOutline: true,
            });

            await this.qrScanner.start();

            this.startScannerBtn.style.display = 'none';
            this.stopScannerBtn.style.display = 'inline-block';
            this.showStatus('Escáner QR activo. Apunta al código QR', 'info');

        } catch (error) {
            console.error('Error al iniciar escáner QR:', error);
            this.showStatus(`Error: ${error.message}`, 'error');
        }
    }

    stopQRScanner() {
        if (this.qrScanner) {
            this.qrScanner.stop();
            this.qrScanner.destroy();
            this.qrScanner = null;
        }

        if (this.qrVideo.srcObject) {
            const tracks = this.qrVideo.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            this.qrVideo.srcObject = null;
        }

        this.startScannerBtn.style.display = 'inline-block';
        this.stopScannerBtn.style.display = 'none';
        this.showStatus('Escáner QR detenido', 'info');
    }

    handleQRCode(result) {
        try {
            console.log('Código QR escaneado:', result);
            
            // Parsear el código QR (asumiendo formato JSON)
            let qrData;
            try {
                qrData = JSON.parse(result);
            } catch (e) {
                // Si no es JSON, crear objeto con el texto como nombre
                qrData = {
                    nombre: result,
                    departamento: 'No especificado'
                };
            }

            // Validar datos requeridos
            if (!qrData.nombre) {
                throw new Error('El código QR no contiene información válida del empleado');
            }

            this.employeeData = {
                nombre: qrData.nombre,
                departamento: qrData.departamento || 'No especificado',
                fecha: new Date().toLocaleDateString('es-ES'),
                hora: new Date().toLocaleTimeString('es-ES'),
                timestamp: new Date()
            };

            // Determinar tipo de registro basado en la hora
            const currentHour = new Date().getHours();
            this.employeeData.tipoRegistro = currentHour < 12 ? 'Entrada' : 'Salida';

            // Detener el escáner QR
            this.stopQRScanner();

            // Mostrar información del empleado
            this.displayEmployeeInfo();

            // Iniciar captura de foto
            this.startPhotoCapture();

        } catch (error) {
            console.error('Error al procesar código QR:', error);
            this.showStatus(`Error: ${error.message}`, 'error');
        }
    }

    displayEmployeeInfo() {
        this.employeeName.textContent = this.employeeData.nombre;
        this.employeeDepartment.textContent = this.employeeData.departamento;
        this.currentDate.textContent = this.employeeData.fecha;
        this.currentTime.textContent = this.employeeData.hora;
        this.recordType.textContent = this.employeeData.tipoRegistro;
        
        this.employeeInfo.style.display = 'block';
    }

    async startPhotoCapture() {
        try {
            this.showStatus('Iniciando captura de foto...', 'info');
            
            // Solicitar acceso a la cámara para foto
            this.photoStream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    width: 640,
                    height: 480,
                    facingMode: 'user' // Cámara frontal para selfie
                } 
            });

            this.photoVideo.srcObject = this.photoStream;
            this.photoVideo.play();

            this.photoSection.style.display = 'block';
            this.showStatus('Posiciona tu rostro en la cámara y toma la foto', 'info');

        } catch (error) {
            console.error('Error al acceder a la cámara:', error);
            this.showStatus(`Error al acceder a la cámara: ${error.message}`, 'error');
        }
    }

    capturePhoto() {
        try {
            const canvas = this.photoCanvas;
            const context = canvas.getContext('2d');
            
            // Configurar canvas con las dimensiones del video
            canvas.width = this.photoVideo.videoWidth;
            canvas.height = this.photoVideo.videoHeight;
            
            // Dibujar el frame actual del video en el canvas
            context.drawImage(this.photoVideo, 0, 0, canvas.width, canvas.height);
            
            // Convertir a base64
            this.capturedPhoto = canvas.toDataURL('image/jpeg', 0.8);
            
            // Mostrar preview de la foto
            this.capturedPhotoImg.src = this.capturedPhoto;
            this.photoPreview.style.display = 'block';
            
            // Detener la cámara de foto
            if (this.photoStream) {
                const tracks = this.photoStream.getTracks();
                tracks.forEach(track => track.stop());
                this.photoStream = null;
            }
            
            this.photoVideo.style.display = 'none';
            this.capturePhotoBtn.style.display = 'none';
            this.retakePhotoBtn.style.display = 'inline-block';
            
            this.showStatus('Foto capturada correctamente', 'success');

        } catch (error) {
            console.error('Error al capturar foto:', error);
            this.showStatus(`Error al capturar foto: ${error.message}`, 'error');
        }
    }

    retakePhoto() {
        this.capturedPhoto = null;
        this.photoPreview.style.display = 'none';
        this.photoVideo.style.display = 'block';
        this.capturePhotoBtn.style.display = 'inline-block';
        this.retakePhotoBtn.style.display = 'none';
        
        // Reiniciar la cámara
        this.startPhotoCapture();
    }

    async confirmRegistration() {
        if (!this.employeeData || !this.capturedPhoto) {
            this.showStatus('Faltan datos para completar el registro', 'error');
            return;
        }

        if (!this.sheetId || !this.apiKey) {
            this.showStatus('Por favor configura la conexión con Google Sheets', 'error');
            return;
        }

        try {
            this.showLoading(true);
            this.showStatus('Guardando registro en Google Sheets...', 'info');

            // Preparar datos para Google Sheets
            const rowData = [
                this.employeeData.nombre,
                this.employeeData.departamento,
                this.employeeData.fecha,
                this.employeeData.hora,
                this.employeeData.tipoRegistro,
                this.capturedPhoto // La foto se guardará como base64
            ];

            // Llamar a la función para guardar en Google Sheets
            await this.saveToGoogleSheets(rowData);

            this.showStatus('Registro guardado exitosamente', 'success');
            this.resetForm();

        } catch (error) {
            console.error('Error al guardar registro:', error);
            this.showStatus(`Error al guardar: ${error.message}`, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async saveToGoogleSheets(rowData) {
        try {
            // Usar Google Sheets API v4
            const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${this.sheetId}/values/A:F:append?valueInputOption=RAW&key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    values: [rowData]
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Error de Google Sheets: ${errorData.error?.message || 'Error desconocido'}`);
            }

            const result = await response.json();
            console.log('Datos guardados en Google Sheets:', result);

        } catch (error) {
            console.error('Error al guardar en Google Sheets:', error);
            throw error;
        }
    }

    async testGoogleSheetsConnection() {
        this.sheetId = this.sheetIdInput.value.trim();
        this.apiKey = this.apiKeyInput.value.trim();

        if (!this.sheetId || !this.apiKey) {
            this.showStatus('Por favor ingresa el ID de la hoja y la clave API', 'error');
            return;
        }

        try {
            this.showLoading(true);
            this.showStatus('Probando conexión con Google Sheets...', 'info');

            // Probar la conexión leyendo la hoja
            const response = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${this.sheetId}?key=${this.apiKey}`);
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Error de conexión: ${errorData.error?.message || 'Error desconocido'}`);
            }

            this.showStatus('Conexión con Google Sheets exitosa', 'success');

        } catch (error) {
            console.error('Error de conexión:', error);
            this.showStatus(`Error de conexión: ${error.message}`, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    cancelRegistration() {
        this.resetForm();
        this.showStatus('Registro cancelado', 'info');
    }

    resetForm() {
        // Limpiar datos
        this.employeeData = null;
        this.capturedPhoto = null;

        // Ocultar secciones
        this.employeeInfo.style.display = 'none';
        this.photoSection.style.display = 'none';
        this.photoPreview.style.display = 'none';

        // Resetear controles de foto
        this.photoVideo.style.display = 'block';
        this.capturePhotoBtn.style.display = 'inline-block';
        this.retakePhotoBtn.style.display = 'none';

        // Detener cámaras
        this.stopQRScanner();
        if (this.photoStream) {
            const tracks = this.photoStream.getTracks();
            tracks.forEach(track => track.stop());
            this.photoStream = null;
        }
    }

    showStatus(message, type = 'info') {
        this.statusMessage.textContent = message;
        this.statusMessage.className = `status-message status-${type}`;
    }

    showLoading(show) {
        this.loading.style.display = show ? 'flex' : 'none';
    }
}

// Inicializar la aplicación cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    new AttendanceManager();
});

// Manejar errores globales
window.addEventListener('error', (event) => {
    console.error('Error global:', event.error);
});

// Manejar errores no capturados
window.addEventListener('unhandledrejection', (event) => {
    console.error('Promesa rechazada:', event.reason);
});