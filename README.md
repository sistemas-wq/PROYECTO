# Sistema de Asistencia QR

Sistema web para registro de asistencia de empleados mediante códigos QR, captura de fotografías y almacenamiento en Google Sheets.

## Características

- 📱 **Lectura de códigos QR** con la cámara del dispositivo
- 📸 **Captura de fotografías** del rostro para verificación
- ⏰ **Lógica de horarios automática**: 
  - Entrada: antes de las 12:00 PM
  - Salida: después de las 12:00 PM
- 📊 **Integración con Google Sheets** para almacenamiento de datos
- 🎨 **Interfaz moderna y responsiva** compatible con móviles
- 🏷️ **Generador de códigos QR** para empleados

## Archivos del proyecto

- `index.html` - Sistema principal de asistencia
- `app.js` - Lógica de la aplicación
- `qr-generator.html` - Generador de códigos QR para empleados
- `configuracion-google-sheets.md` - Guía de configuración

## Uso rápido

1. Abre `index.html` en un navegador web
2. Configura Google Sheets (ver guía de configuración)
3. Genera códigos QR para empleados usando `qr-generator.html`
4. Los empleados escanean su QR, se toman una foto y confirman el registro

## Configuración

### Google Sheets
1. Crea una hoja con columnas: Nombre, Departamento, Fecha, Hora Entrada, Hora Salida, Fotografía
2. Obtén una clave API de Google Sheets
3. Configura la URL y clave API en la aplicación

### Códigos QR
Los códigos QR deben contener datos JSON:
```json
{
  "nombre": "Juan Pérez",
  "departamento": "Ventas",
  "id": "EMP001"
}
```

## Tecnologías utilizadas

- HTML5 + CSS3 + JavaScript
- Bootstrap 5 para UI
- jsQR para lectura de códigos QR
- QRCode.js para generación de códigos QR
- Google Sheets API para almacenamiento
- getUserMedia API para cámara

## Compatibilidad

- ✅ Chrome/Edge (recomendado)
- ✅ Firefox
- ✅ Safari (iOS/macOS)
- ✅ Navegadores móviles modernos
- ⚠️ Requiere HTTPS para acceso a cámara en producción

## Instalación

No requiere instalación. Solo abre `index.html` en un navegador web moderno.

Para desarrollo local con HTTPS:
```bash
# Con Python
python -m http.server 8000

# Con Node.js
npx serve .
```

## Estructura de datos en Google Sheets

| Nombre | Departamento | Fecha | Hora Entrada | Hora Salida | Fotografía |
|--------|--------------|-------|--------------|-------------|------------|
| Juan Pérez | Ventas | 22/10/2025 | 08:30 | | [imagen base64] |
| María García | Marketing | 22/10/2025 | | 18:15 | [imagen base64] |

## Programas para mejorar la administración de empresas
