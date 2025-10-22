# 🚀 Guía de Inicio Rápido

## ⚡ Configuración en 3 Pasos

### 1️⃣ Probar la Demo (Sin configuración)

```bash
# Opción A: Con Python
python -m http.server 8000

# Opción B: Con Node.js
npx http-server -p 8000

# Opción C: Con npm
npm start
```

Luego abre: `http://localhost:8000/demo.html`

### 2️⃣ Generar Códigos QR

1. Abre `http://localhost:8000/ejemplo-qr.html`
2. Ingresa nombre y departamento
3. Genera y descarga el QR
4. Imprime o envía a los empleados

### 3️⃣ Configurar Google Sheets (Producción)

#### A. Configurar Apps Script

1. **Crear Google Sheet:**
   - Ve a https://sheets.google.com
   - Crea nueva hoja: "Control de Asistencia"

2. **Abrir Apps Script:**
   - En la hoja: `Extensiones` → `Apps Script`
   - Borra todo el código
   - Copia y pega el contenido de `google-apps-script.gs`
   - Guarda (Ctrl+S)

3. **Desplegar:**
   - Click en `Implementar` → `Nueva implementación`
   - Tipo: `Aplicación web`
   - Ejecutar como: `Yo`
   - Acceso: `Cualquier persona`
   - Click `Implementar`
   - **COPIA LA URL** que aparece

#### B. Configurar la App

1. Abre `config.js`
2. Reemplaza:
```javascript
SCRIPT_URL: 'TU_GOOGLE_APPS_SCRIPT_URL_AQUI'
```
Con la URL que copiaste:
```javascript
SCRIPT_URL: 'https://script.google.com/macros/s/ABC123.../exec'
```

3. Guarda el archivo

#### C. ¡Listo! Usar el Sistema

1. Abre `http://localhost:8000/index.html`
2. Escanea QR → Captura foto → Guarda
3. Revisa los datos en Google Sheets

---

## 📱 Desplegar en Internet (Opcional)

### GitHub Pages (Gratis)

```bash
# 1. Sube a GitHub
git add .
git commit -m "Sistema de asistencia QR"
git push

# 2. En GitHub:
# Settings → Pages → Source: main branch → Save
```

Tu app estará en: `https://tu-usuario.github.io/tu-repo`

### Netlify (Gratis)

1. Ve a https://netlify.com
2. Arrastra la carpeta del proyecto
3. ¡Listo! URL instantánea

---

## 🔧 Solución de Problemas Rápida

| Problema | Solución |
|----------|----------|
| La cámara no funciona | Usa HTTPS o localhost |
| No escanea QR | Verifica buena iluminación |
| No guarda en Sheets | Revisa la URL en config.js |
| Error de permisos | En Apps Script: acceso "Cualquier persona" |

---

## 📞 Ayuda Rápida

**Logs del navegador:** Presiona `F12` → Consola

**Logs de Apps Script:**
1. En Apps Script
2. Ver → Registros de ejecución

**Verificar configuración:**
- `demo.html` → Sin configuración, solo pruebas
- `index.html` → Requiere Google Apps Script

---

## 🎯 Workflow Recomendado

1. **Día 1:** Probar con `demo.html`
2. **Día 2:** Configurar Google Sheets
3. **Día 3:** Generar QR para empleados
4. **Día 4:** Capacitar al equipo
5. **Día 5:** ¡Empezar a usar! 🎉

---

**¿Necesitas ayuda?** Consulta el `README.md` completo
