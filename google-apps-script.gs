/**
 * Google Apps Script para recibir datos del sistema de asistencia
 * 
 * INSTRUCCIONES:
 * 1. Abre Google Sheets y crea una nueva hoja de cálculo
 * 2. Ve a Extensiones > Apps Script
 * 3. Copia y pega este código
 * 4. Despliega como Web App (Deploy > New deployment)
 * 5. Permisos: "Ejecutar como: Yo" y "Quién tiene acceso: Cualquier persona"
 * 6. Copia la URL del Web App y úsala en config.js
 */

// Configuración
const SHEET_NAME = 'Asistencia'; // Nombre de la hoja donde se guardarán los datos
const FOLDER_NAME = 'Fotos Asistencia'; // Carpeta en Google Drive para las fotos

/**
 * Función principal que recibe las peticiones POST
 */
function doPost(e) {
  try {
    Logger.log('Datos recibidos: ' + JSON.stringify(e.parameter));
    
    // Obtener los datos del formulario
    const nombre = e.parameter.nombre;
    const departamento = e.parameter.departamento;
    const fecha = e.parameter.fecha;
    const hora = e.parameter.hora;
    const tipoRegistro = e.parameter.tipoRegistro;
    const fotoBase64 = e.parameter.foto;
    const timestamp = e.parameter.timestamp;
    
    // Validar datos obligatorios
    if (!nombre || !departamento || !fecha || !hora || !fotoBase64) {
      return ContentService
        .createTextOutput(JSON.stringify({ 
          success: false, 
          error: 'Faltan datos obligatorios' 
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Guardar la foto en Google Drive y obtener la URL
    const fotoURL = guardarFotoEnDrive(fotoBase64, nombre, timestamp);
    
    // Guardar los datos en Google Sheets
    guardarEnSheet(nombre, departamento, fecha, hora, tipoRegistro, fotoURL);
    
    return ContentService
      .createTextOutput(JSON.stringify({ 
        success: true, 
        message: 'Registro guardado exitosamente',
        fotoURL: fotoURL
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    Logger.log('Error: ' + error.toString());
    return ContentService
      .createTextOutput(JSON.stringify({ 
        success: false, 
        error: error.toString() 
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Función para manejar peticiones GET (opcional, para pruebas)
 */
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ 
      status: 'Sistema de Asistencia - API activa',
      version: '1.0'
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Guardar foto en Google Drive
 */
function guardarFotoEnDrive(fotoBase64, nombre, timestamp) {
  try {
    // Remover el prefijo "data:image/jpeg;base64," si existe
    const base64Data = fotoBase64.split(',')[1] || fotoBase64;
    
    // Decodificar base64
    const blob = Utilities.newBlob(
      Utilities.base64Decode(base64Data),
      'image/jpeg',
      `${nombre}_${timestamp}.jpg`
    );
    
    // Obtener o crear la carpeta
    const folders = DriveApp.getFoldersByName(FOLDER_NAME);
    let folder;
    if (folders.hasNext()) {
      folder = folders.next();
    } else {
      folder = DriveApp.createFolder(FOLDER_NAME);
    }
    
    // Guardar el archivo
    const file = folder.createFile(blob);
    
    // Hacer el archivo públicamente visible (opcional)
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    
    // Retornar la URL del archivo
    return file.getUrl();
    
  } catch (error) {
    Logger.log('Error al guardar foto: ' + error.toString());
    return 'Error al guardar foto: ' + error.toString();
  }
}

/**
 * Guardar datos en Google Sheets
 */
function guardarEnSheet(nombre, departamento, fecha, hora, tipoRegistro, fotoURL) {
  try {
    // Obtener la hoja de cálculo activa
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    
    // Si la hoja no existe, crearla
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      // Crear encabezados
      sheet.appendRow([
        'Nombre',
        'Departamento',
        'Fecha',
        'Hora de Entrada',
        'Hora de Salida',
        'Foto',
        'Timestamp'
      ]);
      
      // Formatear encabezados
      const headerRange = sheet.getRange(1, 1, 1, 7);
      headerRange.setFontWeight('bold');
      headerRange.setBackground('#667eea');
      headerRange.setFontColor('#ffffff');
    }
    
    // Buscar si ya existe un registro para esta persona en esta fecha
    const data = sheet.getDataRange().getValues();
    let filaExistente = -1;
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === nombre && data[i][2] === fecha) {
        filaExistente = i + 1; // +1 porque las filas empiezan en 1
        break;
      }
    }
    
    if (filaExistente > 0 && tipoRegistro === 'salida') {
      // Actualizar la hora de salida y la foto en la fila existente
      sheet.getRange(filaExistente, 5).setValue(hora); // Columna E: Hora de Salida
      
      // Insertar imagen en la columna F (al lado de Hora de Salida)
      insertarImagen(sheet, filaExistente, 6, fotoURL);
      
      Logger.log('Actualizado registro existente en fila: ' + filaExistente);
    } else {
      // Crear nuevo registro
      let horaEntrada = '';
      let horaSalida = '';
      let columnaFoto = 6;
      
      if (tipoRegistro === 'entrada') {
        horaEntrada = hora;
        columnaFoto = 6; // Columna F
      } else {
        horaSalida = hora;
        columnaFoto = 6; // Columna F
      }
      
      // Agregar nueva fila
      const nuevaFila = [
        nombre,
        departamento,
        fecha,
        horaEntrada,
        horaSalida,
        '', // Espacio para la foto
        new Date().toISOString()
      ];
      
      sheet.appendRow(nuevaFila);
      
      // Obtener el número de la última fila
      const ultimaFila = sheet.getLastRow();
      
      // Insertar imagen
      insertarImagen(sheet, ultimaFila, columnaFoto, fotoURL);
      
      Logger.log('Nuevo registro creado en fila: ' + ultimaFila);
    }
    
    // Ajustar tamaño de columnas y filas
    sheet.autoResizeColumns(1, 7);
    
  } catch (error) {
    Logger.log('Error al guardar en Sheet: ' + error.toString());
    throw error;
  }
}

/**
 * Insertar imagen en una celda específica
 */
function insertarImagen(sheet, fila, columna, imageUrl) {
  try {
    // Si la URL es de Google Drive, convertirla a un formato que funcione
    if (imageUrl.includes('drive.google.com')) {
      // Extraer el ID del archivo
      const fileId = imageUrl.match(/[-\w]{25,}/);
      if (fileId) {
        const file = DriveApp.getFileById(fileId[0]);
        const blob = file.getBlob();
        
        // Insertar imagen con tamaño específico
        const image = sheet.insertImage(blob, columna, fila);
        
        // Ajustar tamaño de la imagen (100x100 píxeles)
        image.setWidth(100);
        image.setHeight(100);
        
        // Ajustar altura de la fila para que quepa la imagen
        sheet.setRowHeight(fila, 105);
        
        return;
      }
    }
    
    // Si no es de Drive o no se pudo extraer ID, insertar como fórmula IMAGE
    const formula = `=IMAGE("${imageUrl}", 1)`;
    sheet.getRange(fila, columna).setFormula(formula);
    sheet.setRowHeight(fila, 105);
    
  } catch (error) {
    Logger.log('Error al insertar imagen: ' + error.toString());
    // Si falla, al menos guardar la URL
    sheet.getRange(fila, columna).setValue(imageUrl);
  }
}

/**
 * Función de prueba para crear la estructura inicial
 */
function configurarHoja() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  
  // Limpiar hoja
  sheet.clear();
  
  // Crear encabezados
  sheet.appendRow([
    'Nombre',
    'Departamento',
    'Fecha',
    'Hora de Entrada',
    'Hora de Salida',
    'Foto',
    'Timestamp'
  ]);
  
  // Formatear encabezados
  const headerRange = sheet.getRange(1, 1, 1, 7);
  headerRange.setFontWeight('bold');
  headerRange.setBackground('#667eea');
  headerRange.setFontColor('#ffffff');
  
  // Ajustar anchos de columna
  sheet.setColumnWidth(1, 150); // Nombre
  sheet.setColumnWidth(2, 150); // Departamento
  sheet.setColumnWidth(3, 100); // Fecha
  sheet.setColumnWidth(4, 120); // Hora Entrada
  sheet.setColumnWidth(5, 120); // Hora Salida
  sheet.setColumnWidth(6, 120); // Foto
  sheet.setColumnWidth(7, 180); // Timestamp
  
  Logger.log('Hoja configurada correctamente');
}
