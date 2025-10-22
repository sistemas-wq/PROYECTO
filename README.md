# 📱 Sistema de Registro de Asistencia con QR

Una aplicación web moderna para registrar asistencia de empleados mediante códigos QR, captura de fotografía facial y almacenamiento en Google Sheets.

## ✨ Características

- **Escaneo de códigos QR** con cámara del dispositivo
- **Captura de fotografía facial** automática
- **Registro automático de entrada/salida** basado en horario (antes/después de 12:00 PM)
- **Integración con Google Sheets** para almacenamiento de datos
- **Interfaz responsive** y moderna
- **Almacenamiento local** de configuración

## 🚀 Instalación y Configuración

### 1. Configurar Google Sheets API

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita la API de Google Sheets
4. Crea credenciales (API Key)
5. Reemplaza `YOUR_API_KEY_HERE` en `script.js` con tu API key real

### 2. Crear Hoja de Cálculo en Google Sheets

1. Crea una nueva hoja de cálculo en Google Sheets
2. Configura las siguientes columnas en la primera fila:
   - A: Nombre
   - B: Departamento  
   - C: Fecha
   - D: Hora de Entrada
   - E: Hora de Salida
   - F: Fotografía (Base64)

3. Copia el ID de la hoja de cálculo de la URL:
   ```
   https://docs.google.com/spreadsheets/d/[ID_DE_LA_HOJA]/edit
   ```

### 3. Configurar la Aplicación

1. Abre `index.html` en tu navegador
2. En la sección "Configuración de Google Sheets":
   - Ingresa el ID de tu hoja de cálculo
   - Verifica el nombre de la hoja (por defecto: "Asistencia")
   - Haz clic en "Probar Conexión"

## 📖 Uso

### Para Empleados

1. **Escanea el código QR** con la cámara del dispositivo
2. **Toma tu fotografía** cuando se solicite
3. **Verifica los datos** en el formulario
4. **Confirma el registro** haciendo clic en "Guardar en Google Sheets"

### Para Administradores

1. **Configura la hoja de cálculo** con el ID correcto
2. **Monitorea los registros** en Google Sheets
3. **Genera reportes** usando las funciones de Google Sheets

## 🔧 Configuración Avanzada

### Estructura del Código QR

La aplicación puede procesar códigos QR en dos formatos:

#### Formato JSON (Recomendado)
```json
{
  "name": "Juan Pérez",
  "department": "Tecnología",
  "employeeId": "EMP001"
}
```

#### Formato de Texto Simple
```
Juan Pérez
```

### Personalización de Departamentos

Para agregar o modificar departamentos, edita el elemento `<select>` en `index.html`:

```html
<select id="department" required>
    <option value="">Selecciona un departamento</option>
    <option value="Recursos Humanos">Recursos Humanos</option>
    <option value="Tecnología">Tecnología</option>
    <!-- Agregar más departamentos aquí -->
</select>
```

## 🛠️ Tecnologías Utilizadas

- **HTML5** - Estructura de la aplicación
- **CSS3** - Estilos y diseño responsive
- **JavaScript (ES6+)** - Lógica de la aplicación
- **HTML5-QRCode** - Biblioteca para escaneo de códigos QR
- **Google Sheets API v4** - Integración con Google Sheets
- **MediaDevices API** - Acceso a la cámara del dispositivo

## 📱 Compatibilidad

- **Navegadores**: Chrome, Firefox, Safari, Edge (versiones modernas)
- **Dispositivos**: Móviles, tablets, computadoras de escritorio
- **Cámaras**: Cualquier dispositivo con cámara frontal o trasera
- **Conexión**: Requiere conexión a internet para Google Sheets

## 🔒 Seguridad y Privacidad

- Las fotografías se almacenan como Base64 en Google Sheets
- No se almacenan datos localmente (excepto configuración)
- Se requieren permisos de cámara del navegador
- La API key de Google debe mantenerse segura

## 🐛 Solución de Problemas

### La cámara no funciona
- Verifica que el navegador tenga permisos de cámara
- Asegúrate de usar HTTPS (requerido para acceso a cámara)
- Prueba en un navegador diferente

### Error al guardar en Google Sheets
- Verifica que la API key sea correcta
- Confirma que el ID de la hoja de cálculo sea válido
- Asegúrate de que la hoja tenga las columnas correctas

### El código QR no se escanea
- Asegúrate de que el código QR esté bien iluminado
- Mantén una distancia adecuada de la cámara
- Verifica que el código QR contenga datos válidos

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo LICENSE para más detalles.

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📞 Soporte

Para soporte técnico o preguntas, por favor contacta al administrador del sistema.

---

**Nota**: Esta aplicación requiere permisos de cámara y conexión a internet para funcionar correctamente.