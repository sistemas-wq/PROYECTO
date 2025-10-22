# 📋 Sistema de Control de Asistencia con QR

Sistema completo para registro de asistencia de empleados mediante código QR, captura de fotografía facial y almacenamiento automático en Google Sheets.

## 🌟 Características

- ✅ Escaneo de códigos QR con la cámara del dispositivo
- ✅ Detección automática de entrada/salida según la hora (antes/después de las 12:00 PM)
- ✅ Captura de fotografía del rostro
- ✅ Almacenamiento automático en Google Sheets
- ✅ Fotos guardadas en Google Drive
- ✅ Interfaz moderna y responsiva
- ✅ Compatible con móviles y escritorio

## 📱 Funcionalidad

### Registro de Entrada (antes de 12:00 PM)
- Escanea el código QR del empleado
- Captura la foto del rostro
- Registra: Nombre, Departamento, Fecha, Hora de Entrada, Foto

### Registro de Salida (después de 12:00 PM)
- Escanea el código QR del empleado
- Captura la foto del rostro
- Actualiza el registro existente con: Hora de Salida, Foto

## 🚀 Configuración Rápida

### 1. Configurar Google Sheets

1. **Crear una hoja de cálculo en Google Sheets**
   - Ve a [Google Sheets](https://sheets.google.com)
   - Crea una nueva hoja de cálculo
   - Nómbrala "Control de Asistencia" (o el nombre que prefieras)

2. **Abrir Google Apps Script**
   - En la hoja de cálculo, ve a `Extensiones` > `Apps Script`
   - Borra el código predeterminado
   - Copia y pega el contenido del archivo `google-apps-script.gs`
   - Guarda el proyecto (Ctrl+S)

3. **Configurar el Script**
   - Opcional: En el archivo, puedes modificar estas constantes:
     ```javascript
     const SHEET_NAME = 'Asistencia'; // Nombre de la hoja
     const FOLDER_NAME = 'Fotos Asistencia'; // Carpeta en Drive
     ```

4. **Ejecutar configuración inicial (opcional)**
   - En Apps Script, selecciona la función `configurarHoja` del menú desplegable
   - Haz clic en "Ejecutar"
   - Autoriza los permisos necesarios
   - Esto creará automáticamente la estructura de la hoja

5. **Desplegar como Web App**
   - Haz clic en `Implementar` > `Nueva implementación`
   - Selecciona el tipo: `Aplicación web`
   - Configuración:
     - **Ejecutar como:** "Yo" (tu cuenta)
     - **Quién tiene acceso:** "Cualquier persona"
   - Haz clic en `Implementar`
   - **IMPORTANTE:** Copia la URL del Web App que aparece

6. **Configurar la URL en la aplicación**
   - Abre el archivo `config.js`
   - Reemplaza `TU_GOOGLE_APPS_SCRIPT_URL_AQUI` con la URL que copiaste
   ```javascript
   const GOOGLE_SHEETS_CONFIG = {
       SCRIPT_URL: 'https://script.google.com/macros/s/TU_ID_AQUI/exec',
       ...
   };
   ```

### 2. Configurar el Servidor Web

#### Opción A: Servidor Local (Para desarrollo)

```bash
# Si tienes Python 3 instalado:
python -m http.server 8000

# Si tienes Python 2:
python -m SimpleHTTPServer 8000

# Si tienes Node.js y npm:
npx http-server -p 8000
```

Luego abre en tu navegador: `http://localhost:8000`

#### Opción B: Desplegar en Hosting (Para producción)

Puedes usar servicios gratuitos como:
- **GitHub Pages**: Sube los archivos a un repositorio y activa GitHub Pages
- **Netlify**: Arrastra la carpeta del proyecto a netlify.com
- **Vercel**: Conecta tu repositorio o arrastra la carpeta
- **Firebase Hosting**: `firebase init` y `firebase deploy`

### 3. Crear Códigos QR para Empleados

Los códigos QR deben contener la información del empleado en formato JSON:

```json
{
  "nombre": "Juan Pérez",
  "departamento": "Ventas"
}
```

**O en formato simple (separado por comas):**
```
Juan Pérez,Ventas
```

#### Herramientas para generar códigos QR:
- [QR Code Generator](https://www.qr-code-generator.com/)
- [QRCode Monkey](https://www.qrcode-monkey.com/)
- [Canva](https://www.canva.com/) (para diseños personalizados)

**Recomendación:** Crea tarjetas de identificación con el código QR impreso para cada empleado.

## 📖 Uso del Sistema

### Para el Empleado:

1. **Abre la aplicación** en tu navegador (móvil o escritorio)
2. **Haz clic en "Iniciar Escaneo"**
3. **Permite el acceso a la cámara** cuando el navegador lo solicite
4. **Apunta la cámara al código QR** de tu tarjeta de empleado
5. **Verifica tus datos** (nombre, departamento, fecha, hora)
6. **Captura tu foto** haciendo clic en "Capturar Foto"
7. **Revisa la foto** - si no te gusta, haz clic en "Tomar Otra Foto"
8. **Guarda el registro** haciendo clic en "Guardar Registro"
9. **¡Listo!** Tu asistencia ha sido registrada

### Para el Administrador:

1. **Abre Google Sheets** donde configuraste el sistema
2. **Consulta la hoja "Asistencia"** para ver todos los registros
3. **Las fotos se muestran en la columna "Foto"**
4. **Exporta o analiza los datos** según necesites

## 📊 Estructura de Google Sheets

| Nombre | Departamento | Fecha | Hora de Entrada | Hora de Salida | Foto | Timestamp |
|--------|-------------|-------|----------------|----------------|------|-----------|
| Juan Pérez | Ventas | 22/10/2025 | 08:30 | 17:45 | 📷 | 2025-10-22T08:30:00 |
| María López | RRHH | 22/10/2025 | 09:00 | 18:00 | 📷 | 2025-10-22T09:00:00 |

- **Las fotos se insertan automáticamente** en la columna "Foto"
- **Los registros de entrada y salida se combinan** en la misma fila si es el mismo día
- **Todas las fotos también se guardan en Google Drive** en la carpeta "Fotos Asistencia"

## 🔧 Tecnologías Utilizadas

- **HTML5** - Estructura
- **CSS3** - Estilos modernos con gradientes y animaciones
- **JavaScript (Vanilla)** - Lógica de la aplicación
- **html5-qrcode** - Librería para escaneo de QR
- **MediaDevices API** - Acceso a cámaras
- **Google Apps Script** - Backend para Google Sheets
- **Google Sheets API** - Almacenamiento de datos
- **Google Drive API** - Almacenamiento de fotos

## 🔒 Seguridad y Privacidad

- ✅ Las fotos solo se envían a tu cuenta de Google
- ✅ No se almacenan datos en servidores externos
- ✅ Acceso controlado mediante permisos de Google
- ✅ Todas las comunicaciones usan HTTPS

## 📝 Personalización

### Cambiar la hora límite de entrada/salida

En `app.js`, busca esta línea:
```javascript
const tipoRegistro = horaActual < 12 ? 'entrada' : 'salida';
```

Cambia `12` por la hora que desees (formato 24 horas).

### Modificar los colores

En `styles.css`, cambia los colores principales:
```css
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

### Agregar campos adicionales

1. Modifica el HTML para agregar nuevos campos
2. Actualiza `app.js` para capturar los datos
3. Modifica `google-apps-script.gs` para guardar los nuevos campos
4. Actualiza los encabezados en la función `configurarHoja()`

## 🐛 Solución de Problemas

### La cámara no funciona
- Asegúrate de que el navegador tenga permisos para acceder a la cámara
- Usa HTTPS (la mayoría de navegadores no permiten cámara en HTTP)
- Verifica que no haya otra aplicación usando la cámara

### No se guardan los datos en Google Sheets
- Verifica que la URL del script en `config.js` sea correcta
- Asegúrate de que el script esté desplegado como "Cualquier persona"
- Revisa los logs en Google Apps Script (Ver > Registros)

### El QR no se escanea
- Asegúrate de que haya buena iluminación
- Mantén el QR estable frente a la cámara
- Verifica que el QR contenga datos válidos

### Las fotos no aparecen en Sheets
- Verifica los permisos de Google Drive
- Revisa que la carpeta "Fotos Asistencia" exista
- Consulta los logs de Google Apps Script

## 📱 Compatibilidad

### Navegadores Soportados:
- ✅ Chrome/Chromium (Recomendado)
- ✅ Firefox
- ✅ Safari (iOS 11+)
- ✅ Edge
- ⚠️ No compatible con Internet Explorer

### Dispositivos:
- ✅ Android 5.0+
- ✅ iOS 11+
- ✅ Windows 10+
- ✅ macOS 10.12+
- ✅ Linux (con navegador compatible)

## 📞 Soporte

Si tienes problemas o sugerencias:
1. Revisa la sección de "Solución de Problemas"
2. Verifica los logs de la consola del navegador (F12)
3. Consulta los registros de Google Apps Script

## 📄 Licencia

Este proyecto es de código abierto y puede ser usado libremente para fines comerciales o personales.

## 🎯 Próximas Mejoras

- [ ] Modo offline con sincronización posterior
- [ ] Exportación de reportes en PDF
- [ ] Notificaciones por correo electrónico
- [ ] Dashboard de estadísticas
- [ ] Soporte para múltiples empresas/sucursales
- [ ] Integración con sistemas de nómina

---

**¡Sistema de Control de Asistencia - Hecho con ❤️ para mejorar la administración de empresas!**
