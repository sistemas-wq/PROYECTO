# 📱 Sistema de Registro de Asistencia con QR

Una aplicación web moderna para registrar asistencia de empleados mediante códigos QR, captura de fotografía facial y almacenamiento en Google Sheets.

## ✨ Características

- **Escanéo QR**: Lectura automática de códigos QR con la cámara del dispositivo
- **Captura de Foto**: Toma automática de fotografía del rostro del empleado
- **Registro Inteligente**: 
  - Hora de entrada si es antes de las 12:00 PM
  - Hora de salida si es después de las 12:00 PM
- **Integración Google Sheets**: Almacenamiento automático de datos en Google Sheets
- **Interfaz Responsiva**: Diseño moderno que funciona en móviles y escritorio
- **Validaciones**: Manejo de errores y validaciones de datos

## 🚀 Instalación y Uso

### 1. Configuración de Google Sheets

1. Crea una nueva hoja de cálculo en Google Sheets
2. Configura las siguientes columnas en la fila 1:
   - A: Nombre
   - B: Departamento  
   - C: Fecha
   - D: Hora
   - E: Tipo de Registro
   - F: Fotografía

3. Obtén el ID de la hoja de la URL:
   ```
   https://docs.google.com/spreadsheets/d/[ID_DE_LA_HOJA]/edit
   ```

4. Habilita la Google Sheets API:
   - Ve a [Google Cloud Console](https://console.cloud.google.com/)
   - Crea un nuevo proyecto o selecciona uno existente
   - Habilita la Google Sheets API
   - Crea una clave API en "Credenciales"

### 2. Configuración de la Aplicación

1. Abre `index.html` en un navegador web
2. En la sección "Configuración de Google Sheets":
   - Ingresa el ID de tu hoja de Google Sheets
   - Ingresa tu clave API de Google
   - Haz clic en "Probar Conexión" para verificar

### 3. Uso de la Aplicación

1. **Configurar Códigos QR**: Los códigos QR deben contener información del empleado en formato JSON:
   ```json
   {
     "nombre": "Juan Pérez",
     "departamento": "Ventas"
   }
   ```

2. **Registrar Asistencia**:
   - Haz clic en "Iniciar Escáner"
   - Apunta la cámara al código QR del empleado
   - El sistema detectará automáticamente el código
   - Toma una fotografía del rostro
   - Confirma el registro

3. **Datos Guardados**: La información se guarda automáticamente en Google Sheets con:
   - Nombre del empleado
   - Departamento
   - Fecha y hora del registro
   - Tipo de registro (Entrada/Salida)
   - Fotografía del empleado (en formato base64)

## 📋 Formato de Códigos QR

Los códigos QR deben contener un JSON con la siguiente estructura:

```json
{
  "nombre": "Nombre del Empleado",
  "departamento": "Departamento"
}
```

Si el código QR contiene solo texto, se usará como nombre y "No especificado" como departamento.

## 🔧 Requisitos Técnicos

- Navegador web moderno con soporte para:
  - API de MediaDevices (cámara)
  - Canvas API
  - Fetch API
- Conexión a internet para Google Sheets API
- Cámara del dispositivo habilitada

## 📱 Compatibilidad

- ✅ Chrome/Chromium
- ✅ Firefox
- ✅ Safari (iOS 11+)
- ✅ Edge
- ✅ Dispositivos móviles (Android/iOS)

## 🛠️ Personalización

### Modificar Columnas de Google Sheets

Para cambiar las columnas donde se guardan los datos, modifica la función `saveToGoogleSheets` en `script.js`:

```javascript
const rowData = [
    this.employeeData.nombre,        // Columna A
    this.employeeData.departamento,  // Columna B
    this.employeeData.fecha,         // Columna C
    this.employeeData.hora,          // Columna D
    this.employeeData.tipoRegistro,  // Columna E
    this.capturedPhoto              // Columna F
];
```

### Cambiar Horario de Corte

Para modificar el horario que determina entrada vs salida, cambia la línea en `handleQRCode`:

```javascript
const currentHour = new Date().getHours();
this.employeeData.tipoRegistro = currentHour < 12 ? 'Entrada' : 'Salida';
```

## 🔒 Seguridad

- Las claves API se almacenan solo en el navegador
- Las fotos se convierten a base64 antes de enviar
- No se almacenan datos localmente
- Se requiere HTTPS para acceso a la cámara en producción

## 📞 Soporte

Para problemas o preguntas:
1. Verifica que la cámara esté habilitada
2. Confirma que la conexión a Google Sheets funcione
3. Revisa la consola del navegador para errores
4. Asegúrate de que los códigos QR tengan el formato correcto

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.