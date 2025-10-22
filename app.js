class AttendanceSystem {
    constructor() {
        this.video = null;
        this.canvas = null;
        this.context = null;
        this.stream = null;
        this.scanning = false;
        this.currentEmployee = null;
        this.photoTaken = false;
        
        this.init();
    }
    
    init() {
        this.video = document.getElementById('video');
        this.canvas = document.getElementById('canvas');
        this.context = this.canvas.getContext('2d');
        
        this.setupEventListeners();
        this.updateCurrentTime();
        this.updateAttendanceMode();
        
        // Actualizar hora cada segundo
        setInterval(() => {
            this.updateCurrentTime();
            this.updateAttendanceMode();
        }, 1000);
    }
    
    setupEventListeners() {
        document.getElementById('startScanBtn').addEventListener('click', () => this.startScanning());
        document.getElementById('stopScanBtn').addEventListener('click', () => this.stopScanning());
        document.getElementById('takePhotoBtn').addEventListener('click', () => this.takePhoto());
        document.getElementById('retakePhotoBtn').addEventListener('click', () => this.retakePhoto());
        document.getElementById('confirmBtn').addEventListener('click', () => this.confirmAttendance());
        document.getElementById('testConnectionBtn').addEventListener('click', () => this.testGoogleSheetsConnection());
    }
    
    updateCurrentTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        document.getElementById('currentTime').textContent = timeString;
    }
    
    updateAttendanceMode() {
        const now = new Date();
        const hour = now.getHours();
        const modeElement = document.getElementById('attendanceMode');
        
        if (hour < 12) {
            modeElement.textContent = 'ENTRADA';
            modeElement.parentElement.style.background = 'linear-gradient(45deg, #28a745, #20c997)';
        } else {
            modeElement.textContent = 'SALIDA';
            modeElement.parentElement.style.background = 'linear-gradient(45deg, #dc3545, #fd7e14)';
        }
    }
    
    async startScanning() {
        try {
            this.showMessage('Iniciando cámara...', 'info');
            
            // Solicitar acceso a la cámara
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'environment', // Cámara trasera preferida
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            });
            
            this.video.srcObject = this.stream;
            this.video.play();
            
            this.scanning = true;
            document.getElementById('startScanBtn').classList.add('hidden');
            document.getElementById('stopScanBtn').classList.remove('hidden');
            document.getElementById('scannerOverlay').classList.remove('hidden');
            
            this.showMessage('Cámara iniciada. Apunta al código QR...', 'success');
            
            // Comenzar el escaneo
            this.scanQRCode();
            
        } catch (error) {
            console.error('Error al acceder a la cámara:', error);
            this.showMessage('Error al acceder a la cámara. Verifica los permisos.', 'error');
        }
    }
    
    stopScanning() {
        this.scanning = false;
        
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
        }
        
        document.getElementById('startScanBtn').classList.remove('hidden');
        document.getElementById('stopScanBtn').classList.add('hidden');
        document.getElementById('scannerOverlay').classList.add('hidden');
        
        this.showMessage('Escáner detenido', 'info');
    }
    
    scanQRCode() {
        if (!this.scanning) return;
        
        if (this.video.readyState === this.video.HAVE_ENOUGH_DATA) {
            this.canvas.width = this.video.videoWidth;
            this.canvas.height = this.video.videoHeight;
            this.context.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
            
            const imageData = this.context.getImageData(0, 0, this.canvas.width, this.canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);
            
            if (code) {
                this.processQRCode(code.data);
                return;
            }
        }
        
        requestAnimationFrame(() => this.scanQRCode());
    }
    
    processQRCode(qrData) {
        try {
            // Intentar parsear como JSON
            let employeeData;
            try {
                employeeData = JSON.parse(qrData);
            } catch {
                // Si no es JSON, asumir formato simple: nombre,departamento
                const parts = qrData.split(',');
                if (parts.length >= 2) {
                    employeeData = {
                        nombre: parts[0].trim(),
                        departamento: parts[1].trim()
                    };
                } else {
                    throw new Error('Formato de QR inválido');
                }
            }
            
            if (!employeeData.nombre || !employeeData.departamento) {
                throw new Error('Datos incompletos en el código QR');
            }
            
            this.currentEmployee = employeeData;
            this.stopScanning();
            this.displayEmployeeInfo();
            this.showMessage('¡Código QR escaneado correctamente!', 'success');
            
        } catch (error) {
            console.error('Error procesando QR:', error);
            this.showMessage('Error: Código QR inválido. Formato esperado: {"nombre":"Juan Pérez","departamento":"Ventas"}', 'error');
        }
    }
    
    displayEmployeeInfo() {
        const now = new Date();
        const hour = now.getHours();
        const attendanceType = hour < 12 ? 'ENTRADA' : 'SALIDA';
        
        document.getElementById('employeeName').textContent = this.currentEmployee.nombre;
        document.getElementById('employeeDept').textContent = this.currentEmployee.departamento;
        document.getElementById('attendanceDate').textContent = now.toLocaleDateString('es-ES');
        document.getElementById('attendanceTime').textContent = now.toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit'
        });
        document.getElementById('attendanceType').textContent = attendanceType;
        
        document.getElementById('employeeInfo').classList.remove('hidden');
        document.getElementById('photoSection').classList.remove('hidden');
    }
    
    takePhoto() {
        if (!this.stream) {
            this.showMessage('Error: La cámara no está activa', 'error');
            return;
        }
        
        // Configurar canvas para la foto
        this.canvas.width = this.video.videoWidth;
        this.canvas.height = this.video.videoHeight;
        this.context.drawImage(this.video, 0, 0, this.canvas.width, this.canvas.height);
        
        // Mostrar preview de la foto
        const photoDataUrl = this.canvas.toDataURL('image/jpeg', 0.8);
        const photoPreview = document.getElementById('photoPreview');
        photoPreview.src = photoDataUrl;
        photoPreview.classList.remove('hidden');
        
        // Actualizar botones
        document.getElementById('takePhotoBtn').classList.add('hidden');
        document.getElementById('retakePhotoBtn').classList.remove('hidden');
        document.getElementById('confirmBtn').classList.remove('hidden');
        
        this.photoTaken = true;
        this.showMessage('Foto capturada. Revisa y confirma el registro.', 'success');
    }
    
    retakePhoto() {
        document.getElementById('photoPreview').classList.add('hidden');
        document.getElementById('takePhotoBtn').classList.remove('hidden');
        document.getElementById('retakePhotoBtn').classList.add('hidden');
        document.getElementById('confirmBtn').classList.add('hidden');
        
        this.photoTaken = false;
        this.showMessage('Listo para tomar nueva foto', 'info');
    }
    
    async confirmAttendance() {
        if (!this.currentEmployee || !this.photoTaken) {
            this.showMessage('Error: Datos incompletos', 'error');
            return;
        }
        
        try {
            this.showMessage('Guardando registro en Google Sheets...', 'info');
            
            const attendanceData = this.prepareAttendanceData();
            await this.saveToGoogleSheets(attendanceData);
            
            this.showMessage('¡Registro guardado exitosamente!', 'success');
            this.resetForm();
            
        } catch (error) {
            console.error('Error guardando registro:', error);
            this.showMessage('Error al guardar el registro: ' + error.message, 'error');
        }
    }
    
    prepareAttendanceData() {
        const now = new Date();
        const hour = now.getHours();
        const photoDataUrl = document.getElementById('photoPreview').src;
        
        const data = {
            nombre: this.currentEmployee.nombre,
            departamento: this.currentEmployee.departamento,
            fecha: now.toLocaleDateString('es-ES'),
            horaEntrada: hour < 12 ? now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) : '',
            horaSalida: hour >= 12 ? now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) : '',
            foto: photoDataUrl
        };
        
        return data;
    }
    
    async saveToGoogleSheets(data) {
        const sheetUrl = document.getElementById('sheetUrl').value;
        const apiKey = document.getElementById('apiKey').value;
        
        if (!sheetUrl || !apiKey) {
            throw new Error('Configuración de Google Sheets incompleta');
        }
        
        // Extraer ID de la hoja del URL
        const sheetId = this.extractSheetId(sheetUrl);
        if (!sheetId) {
            throw new Error('URL de Google Sheets inválida');
        }
        
        // Preparar datos para la API
        const values = [[
            data.nombre,
            data.departamento,
            data.fecha,
            data.horaEntrada,
            data.horaSalida,
            data.foto
        ]];
        
        const requestBody = {
            values: values,
            majorDimension: 'ROWS'
        };
        
        // Hacer la petición a Google Sheets API
        const response = await fetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/A:F:append?valueInputOption=RAW&key=${apiKey}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody)
            }
        );
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Error de API: ${errorData.error?.message || 'Error desconocido'}`);
        }
        
        return await response.json();
    }
    
    extractSheetId(url) {
        const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
        return match ? match[1] : null;
    }
    
    async testGoogleSheetsConnection() {
        const sheetUrl = document.getElementById('sheetUrl').value;
        const apiKey = document.getElementById('apiKey').value;
        
        if (!sheetUrl || !apiKey) {
            this.showMessage('Por favor, completa la configuración de Google Sheets', 'error');
            return;
        }
        
        try {
            this.showMessage('Probando conexión...', 'info');
            
            const sheetId = this.extractSheetId(sheetUrl);
            if (!sheetId) {
                throw new Error('URL de Google Sheets inválida');
            }
            
            const response = await fetch(
                `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}?key=${apiKey}`
            );
            
            if (response.ok) {
                this.showMessage('¡Conexión exitosa con Google Sheets!', 'success');
            } else {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || 'Error de conexión');
            }
            
        } catch (error) {
            console.error('Error de conexión:', error);
            this.showMessage('Error de conexión: ' + error.message, 'error');
        }
    }
    
    resetForm() {
        this.currentEmployee = null;
        this.photoTaken = false;
        
        document.getElementById('employeeInfo').classList.add('hidden');
        document.getElementById('photoSection').classList.add('hidden');
        document.getElementById('photoPreview').classList.add('hidden');
        document.getElementById('takePhotoBtn').classList.remove('hidden');
        document.getElementById('retakePhotoBtn').classList.add('hidden');
        document.getElementById('confirmBtn').classList.add('hidden');
        
        // Limpiar canvas
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    showMessage(message, type = 'info') {
        const statusMessages = document.getElementById('statusMessages');
        
        const alertClass = {
            'success': 'alert-success',
            'error': 'alert-danger',
            'info': 'alert-info',
            'warning': 'alert-warning'
        }[type] || 'alert-info';
        
        const icon = {
            'success': 'fas fa-check-circle',
            'error': 'fas fa-exclamation-triangle',
            'info': 'fas fa-info-circle',
            'warning': 'fas fa-exclamation-circle'
        }[type] || 'fas fa-info-circle';
        
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert ${alertClass} alert-dismissible fade show`;
        alertDiv.innerHTML = `
            <i class="${icon} me-2"></i>${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        `;
        
        statusMessages.appendChild(alertDiv);
        
        // Auto-remover después de 5 segundos
        setTimeout(() => {
            if (alertDiv.parentNode) {
                alertDiv.remove();
            }
        }, 5000);
    }
}

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new AttendanceSystem();
});

// Configurar encabezados para Google Sheets
document.addEventListener('DOMContentLoaded', () => {
    const sheetUrl = document.getElementById('sheetUrl');
    const apiKey = document.getElementById('apiKey');
    
    // Cargar configuración guardada
    if (localStorage.getItem('sheetUrl')) {
        sheetUrl.value = localStorage.getItem('sheetUrl');
    }
    if (localStorage.getItem('apiKey')) {
        apiKey.value = localStorage.getItem('apiKey');
    }
    
    // Guardar configuración al cambiar
    sheetUrl.addEventListener('change', () => {
        localStorage.setItem('sheetUrl', sheetUrl.value);
    });
    
    apiKey.addEventListener('change', () => {
        localStorage.setItem('apiKey', apiKey.value);
    });
});