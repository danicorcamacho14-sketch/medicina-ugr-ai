# Medicina UGR AI 4.0
Sube los archivos de este ZIP descomprimido a la raíz del repositorio existente. Conserva la carpeta netlify/functions. Netlify desplegará el commit.

Variables de entorno (Functions, producción): APP_PASSWORD, GEMINI_API_KEY (conserva las actuales), GEMINI_MODEL (modelo disponible en tu cuenta), GEMINI_ADVANCED_MODEL (opcional, modelo avanzado disponible en tu cuota), CF_ACCOUNT_ID y CF_API_TOKEN (permiso Workers AI). No publiques claves. Sin modelo avanzado configurado se usa el modelo habitual. No habilites facturación si quieres evitar cargos; verifica cuotas y condiciones de cada proveedor. El código no impone un límite monetario propio.

Archivos: PDF, JPG, PNG, WEBP, DOCX, XLSX, CSV, TXT. Máximo 3 MB por archivo y ~3.9 MB de carga codificada total. DOCX/XLSX se convierten a texto en el navegador; no se conservan imágenes incrustadas. Adjuntos solo en el turno actual; el historial guarda texto y, si hay espacio local, imágenes generadas. No hay sincronización entre dispositivos. La cámara depende del navegador. Generación de imágenes por texto mediante FLUX; no edición de imágenes. Respuestas completas, sin streaming. No subir datos clínicos identificables. Las ilustraciones generadas pueden contener errores anatómicos.

Pruebas: sintaxis JS comprobada; falta probar despliegue y APIs con claves reales. Bibliotecas frontend cargadas desde CDN. Uso privado; no incluye control de frecuencia ni cuentas individuales.
Configuración de Cloudflare para generación de imágenes.
