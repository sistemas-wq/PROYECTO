# Configuración de Google Sheets para el Sistema de Asistencia QR

## Pasos para configurar Google Sheets API

### 1. Crear un proyecto en Google Cloud Console

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita la API de Google Sheets:
   - Ve a "APIs y servicios" > "Biblioteca"
   - Busca "Google Sheets API"
   - Haz clic en "Habilitar"

### 2. Crear credenciales API

1. Ve a "APIs y servicios" > "Credenciales"
2. Haz clic en "Crear credenciales" > "Clave de API"
3. Copia la clave API generada
4. (Opcional) Restringe la clave API para mayor seguridad:
   - Restricciones de aplicación: Referentes HTTP
   - Restricciones de API: Google Sheets API

### 3. Crear y configurar la hoja de cálculo

1. Crea una nueva hoja de Google Sheets
2. Configura los encabezados en la primera fila:
   ```
   A1: Nombre
   B1: Departamento  
   C1: Fecha
   D1: Hora Entrada
   E1: Hora Salida
   F1: Fotografía
   ```

3. Comparte la hoja de cálculo:
   - Haz clic en "Compartir"
   - Cambia los permisos a "Cualquier persona con el enlace puede editar"
   - O comparte específicamente con la cuenta de servicio (método más seguro)

### 4. Configurar permisos (Método seguro - Opcional)

Para mayor seguridad, puedes usar una cuenta de servicio:

1. En Google Cloud Console, ve a "APIs y servicios" > "Credenciales"
2. Crea una cuenta de servicio
3. Descarga el archivo JSON de credenciales
4. Comparte tu hoja de Google Sheets con el email de la cuenta de servicio
5. Modifica el código para usar autenticación OAuth2 en lugar de API Key

### 5. Obtener el ID de la hoja de cálculo

El ID se encuentra en la URL de tu hoja de Google Sheets:
```
https://docs.google.com/spreadsheets/d/[ID_DE_LA_HOJA]/edit
```

### 6. Configurar en la aplicación

1. Abre el sistema de asistencia
2. En la sección "Configuración de Google Sheets":
   - Pega la URL completa de tu hoja de Google Sheets
   - Pega tu clave API de Google
3. Haz clic en "Probar Conexión" para verificar

## Formato de datos en la hoja

La aplicación guardará los datos en el siguiente formato:

| Nombre | Departamento | Fecha | Hora Entrada | Hora Salida | Fotografía |
|--------|--------------|-------|--------------|-------------|------------|
| Juan Pérez | Ventas | 22/10/2025 | 08:30 | | data:image/jpeg;base64,... |
| María García | Marketing | 22/10/2025 | | 18:15 | data:image/jpeg;base64,... |

### Notas importantes:

- **Hora Entrada**: Se llena solo si el registro es antes de las 12:00 PM
- **Hora Salida**: Se llena solo si el registro es después de las 12:00 PM  
- **Fotografía**: Se guarda como imagen en formato base64 (puede ser muy larga)
- La fotografía aparecerá en la celda del lado derecho de "Hora Salida" (columna F)

## Solución de problemas

### Error: "API key not valid"
- Verifica que la clave API esté correcta
- Asegúrate de que la API de Google Sheets esté habilitada
- Revisa las restricciones de la clave API

### Error: "The caller does not have permission"
- Verifica que la hoja esté compartida públicamente o con la cuenta correcta
- Asegúrate de que los permisos sean de "Editor" o superior

### Error: "Spreadsheet not found"
- Verifica que la URL de la hoja sea correcta
- Asegúrate de que la hoja no esté eliminada

### Las imágenes no se muestran correctamente
- Google Sheets tiene limitaciones para mostrar imágenes base64
- Considera usar Google Drive API para subir imágenes por separado
- Las imágenes se guardan pero pueden no visualizarse en la hoja

## Alternativas para imágenes

Si necesitas que las imágenes se vean en Google Sheets:

1. **Usar Google Drive API**: Sube las imágenes a Drive y guarda solo el enlace
2. **Servicio de imágenes externo**: Usa servicios como Cloudinary o AWS S3
3. **Servidor propio**: Implementa un servidor para manejar las imágenes

## Límites de la API

- **Cuota diaria**: 100 solicitudes por 100 segundos por usuario
- **Solicitudes por minuto**: 300 por minuto
- **Tamaño de celda**: Máximo 50,000 caracteres por celda

Para uso intensivo, considera implementar:
- Cola de solicitudes
- Almacenamiento local temporal
- Sincronización por lotes