# YachayBot UNSCH · consultas con fuentes

Asistente de consultas para estudiantes UNSCH y personas externas con cuenta. Administración
incorpora PDFs oficiales; el sistema los analiza automáticamente y responde preguntas con
citas que abren el original. El alcance vigente es [CR-003](../specs/001-consultar-con-fuentes/history/cambios/change-CR-003.md):
consulta documental, sin gestión de trámites, tickets ni derivaciones. Hay dos perfiles
operativos, consultante y administrador. Los registros de ensayos anteriores se conservan
como historia; no representan funcionalidades activas ni oficinas reales de la universidad.

## Abrir esta instalación de Windows

Desde esta carpeta:

```powershell
npm.cmd run start:local
```

Abrir http://127.0.0.1:3000/login. El comando conserva el clúster PostgreSQL de `.runtime/postgres-data`, inicia su servicio en 127.0.0.1:55432 si falta, aplica migraciones pendientes, repite bootstrap con comprobación `--stored` y arranca la aplicación. No reconstruye `.pgdata` ni elimina originales. Si el puerto 3000 ya está ocupado por esta aplicación, usar el servidor existente.

`start:local` desactiva la recarga automática de Vite para conservar abierta la cita durante la aceptación. Para desarrollar con recarga automática, arrancar `npm.cmd run dev` desde otra consola después de detener el servidor anterior.

Cuentas operativas locales: `administrador@yachay.local` y `estudiante@yachay.local`. La clave de aprovisionamiento está en `LOCAL_ACCOUNT_PASSWORD` del `.env` local. `npm.cmd run accounts:local` crea únicamente estos dos usuarios y conserva las cuentas existentes y sus claves. Los actores adicionales de ensayos anteriores se conservan como historia; una instalación nueva no necesita oficinas ni cuentas de personal. Administración puede crear consultantes con correo externo.

Al habilitar acceso público se separó la contraseña de Administración de la cuenta de
consulta. Su clave vigente está en `.runtime/acceso-administrador.txt`; no compartirla
con consultantes. Las pruebas públicas usan `LOCAL_PASSWORD_ADMINISTRADOR` para esa cuenta.

Administración: Documentos → abrir original / fuente oficial / revisar versión. El FUT de bachiller ya está revisado y publicado en esta instalación. Estudiante: Consulta con fuentes → «¿Cuántas fotos pide el FUT de bachiller y de qué tamaño?» → Abrir cita. Mis consultas conserva el historial.

## Instalación reproducible

Para compartir la instalación existente por HTTPS manteniendo S/ 0, ejecutar
`npm.cmd run start:public`; para cerrar el acceso, `npm.cmd run stop:public`.
El equipo debe seguir encendido. [Instrucciones y límites de Cloudflare Tunnel](DEPLOYMENT.md).
El build separa `dist/` (interfaz pública) de `build/server.cjs` (servidor privado).

Se comprobó Node **24.22.1**, npm **11.19.1**, PostgreSQL **13** con pgvector **0.8.2**. Se usa PostgreSQL nativo en esta máquina porque las pruebas requieren la extensión vector real. El clúster local preparado está ignorado por Git; otra máquina debe provisionar PostgreSQL/pgvector y ajustar `DATABASE_URL`. `start:local` solo administra el clúster preparado de este equipo.

```powershell
npm.cmd ci --no-audit --no-fund
npm.cmd run db:generate
# Configurar .env a partir de .env.example, con base propia y almacenamiento durable.
npm.cmd run db:migrate
npm.cmd run accounts:local
npm.cmd run sources:verify
npm.cmd run sources:bootstrap -- --stored
npm.cmd run dev
```

El archivo `.env.example` documenta las variables. `SOURCE_MANIFEST`, `OFFICIAL_SOURCES_DIR` y `UPLOAD_DIR` se resuelven como rutas absolutas desde esta carpeta. Guardar los PDF fuera del directorio público. El límite es fijo: **67 108 864 bytes por archivo**, hasta diez elementos por lote, con dos transferencias simultáneas en la interfaz. Una recepción válida conserva `PENDING` hasta revisar procedencia, ámbito y vigencia.

## Fuentes y funcionamiento del RAG

`INSTALLATION_MODE=INSTITUTIONAL` fija exclusivamente OFFICIAL en servidor. Ni el chat ni la carga permiten seleccionar TEST desde la petición. Los cinco PDF del inventario se guardan por SHA-256 al arrancar, sin publicar automáticamente. Cada original conserva versión, URL oficial, páginas y estado de preparación separados de su publicación.

```powershell
npm.cmd run sources:verify -- --stored
npm.cmd run sources:bootstrap -- --stored
```

`verify` comprueba manifiesto, estado inicial PENDING, tamaño, SHA-256 y páginas. `--stored` comprueba también los registros y bytes durables. `bootstrap` recibe los cinco originales y reutiliza los existentes; repetirlo conserva IDs, revisión y publicación. Ambos terminan con código distinto de cero si hay discrepancias.

El trabajador extrae texto y cajas por página con PDF.js, conserva un inventario completo y aplica OCR a páginas escaneadas o mixtas. La validación automática habilita únicamente pasajes comprobados; los pasajes dudosos quedan identificados sin bloquear los demás. No se exige aprobación humana por página. Las revisiones humanas anteriores conservan su identidad y resultado.

Sin `GEMINI_API_KEY`, el buscador usa **Xenova/multilingual-e5-base q8 CPU**, 768 dimensiones, y pgvector más coincidencia textual. La primera ejecución descarga el modelo; las siguientes usan `.cache/models`. La generación **EXTRACTIVE** compone el texto desde el pasaje recuperado, normaliza la enumeración y declara su modo. No hay respuesta precargada por pregunta ni vector simulado. Cada afirmación guarda el pasaje, versión, SHA, página, sección y generación. PDF.js abre los bytes autenticados de esa versión y resalta el texto.

Los modelos alojados están deshabilitados en la configuración del servidor, aunque exista una variable `GEMINI_API_KEY`. La identidad del índice y los embeddings sigue siendo local para mantener el presupuesto en S/ 0.

`GET /api/health` distingue disponibilidad de BD/almacenamiento/catálogo y capacidad OCR. Esta máquina tiene Poppler y Tesseract **5.5.1**, idioma **spa**. El trabajador ejecuta procesos externos: Poppler a 300 dpi y Tesseract TSV; conserva texto, cajas normalizadas, confianza y líneas. Una única concesión de trabajo por instalación impide OCR concurrente. Las páginas mixtas conservan también el texto digital previo en `structuredRows.digitalText`. Tener texto o confianza alta nunca aprueba automáticamente una página.

En otro equipo, instalar Poppler y Tesseract 5 con español y configurar `PDFTOPPM_PATH` y `TESSERACT_PATH`. En este Windows se instaló Tesseract mediante MSYS2 (`mingw-w64-x86_64-tesseract-ocr` y `mingw-w64-x86_64-tesseract-data-spa`); el ejecutable es `C:/msys64/mingw64/bin/tesseract.exe`. No se descargan ejecutables desde el chat ni se precisa una API externa para OCR.

Administración → Documentos → Revisar versión muestra páginas extraídas, digitales, OCR, revisadas, fallidas y motivos que impiden publicar. Permite filtrar, abrir la página física, cotejar/corregir texto, dejar pendiente con motivo y reintentar. El texto original de la extracción se conserva; la auditoría registra la corrección y responsable. La selección de página y filtro se conserva en la URL. Se descarga el detalle de una página a la vez para evitar trasladar las cajas de las 194 páginas en cada actualización.

**Agregar PDF:** seleccionar el archivo y pulsar «Agregar» confirma «PDF recibido» después de guardar los bytes y el trabajo durable. El servidor inicia el análisis automáticamente, aunque se cierre la pantalla; el catálogo y el detalle muestran «Analizando página N de M». Al terminar muestran «Análisis terminado» y las páginas pendientes de cotejo con su motivo. Un duplicado reutiliza la versión y el avance, sin ejecutar OCR otra vez. No hay que pegar texto ni ejecutar comandos para activar el OCR.

**CR-002 aprobado:** ya no se exige revisar o publicar humanamente cada página. Después de EXTRACT, el trabajador ejecuta VALIDATE, conserva dos lecturas regionales para escaneos críticos y prepara embeddings locales solo de pasajes comprobados. Administración muestra consultables, dudosos y revisiones humanas históricas. Una duda muestra página, motivo y original; no bloquea los otros pasajes. Una edición oficial consultable no acredita automáticamente qué regla rige hoy: esa pregunta exige ámbito y vigencia comprobados. Las rutas manuales anteriores se conservan para historia y administración avanzada.

Dependencias locales adicionales: Python con `python -m pip install -r scripts/requirements-validation.txt`. OpenCV 5.1.0.95 delimita bandas de tabla; Pillow 13 recorta regiones. Poppler a 300 dpi y Tesseract 5.5.1 con `spa` realizan la segunda lectura. PDF.js conserva texto digital. El diagnóstico de errores permanece visible y se puede reintentar desde Administración. La caché regional está en `.data/originals/.validation/<sha256>/`; la validación y los vectores se conservan en PostgreSQL. No se ejecuta OCR ni se envía el PDF por cada pregunta. Los modelos alojados están deshabilitados para mantener S/ 0.

La prueba de carga nueva se ejecuta en una copia aislada de aceptación con OFFICIAL, base `yachay_test_upload_*`, almacén propio y puerto 3001. `ACCEPTANCE_SKIP_BOOTSTRAP=1` únicamente se acepta con NODE_ENV=test y base/almacén aislados: permite que el calendario no esté precargado en esa prueba. El arranque institucional normal conserva la carga inicial de los cinco originales. La copia conserva la publicación previa del FUT; no simula una nueva revisión humana de documentos oficiales. Evidencias: `evidence/automatic-upload/`.

Cada página se confirma antes de continuar. Un proceso nuevo recupera el trabajo al vencer la concesión de 60 segundos; omite páginas completas y reintenta la interrumpida. Falta de herramientas o fallo de página produce un diagnóstico persistente. La interfaz puede recargarse sin perder ese estado. `scripts/process-scans.ts --resume` permite procesar desde consola usando el mismo trabajador; no es necesario ejecutarlo junto al servidor, que ya atiende la cola.

Una nueva versión o generación no modifica el índice activo. La publicación coteja la revisión documental y la revisión del puntero bajo bloqueo transaccional; dos publicaciones concurrentes no pueden ganar ambas. Los recibos idempotentes sobreviven a una sustitución: repetir una petición antigua no reactiva V1. Las citas conservan versión, generación y bytes originales incluso tras retiro o reindexación. La vigencia se comprueba en cada búsqueda; una V1 vencida no sirve de alternativa a una V2 pendiente.

## Validación y línea base

La base heredada usaba entrada de texto y rutas de ingestión incompatibles con la trazabilidad requerida. La línea base aceptada del incremento se registra en `../specs/001-consultar-con-fuentes/quickstart.md` y `evidence/first-increment/`. Se comprobó instalación limpia de dependencias con el lockfile, migración nueva/heredada/repetida, tipos, compilación y arranque del bundle CJS en Node 24.

```powershell
npm.cmd run lint
npm.cmd run test:acceptance
npm.cmd run test:e2e
npm.cmd run build
npm.cmd start
```

`lint` ejecuta TypeScript; `test` y `test:acceptance` ejecutan la misma suite, basta uno. Las pruebas de servidor crean una base `yachay_test_<uuid>` y almacenamiento distinto por archivo de prueba. `TEST_DATABASE_ADMIN_URL` debe señalar un servidor de aceptación con permiso CREATEDB; por defecto usa el PostgreSQL local en 55432. No reutilizan `yachay_local`. Se conservan bases y evidencias para diagnóstico.

Playwright requiere `npx.cmd playwright install chromium`, servidor local activo, cuentas provisionadas y `LOCAL_ACCOUNT_PASSWORD`. Sus recorridos de chat requieren el FUT publicado; `scripts/publish-fut.mjs` registra la revisión inicial de esta aceptación y **no debe repetirse contra una versión ya publicada**. Las pruebas crean conversaciones y lotes de aceptación, sin modificar los cinco originales.

Las copias modificadas para ensayar el límite de tamaño y los errores simulados de disco/proveedor existen solo en el arnés aislado y nunca se publican como normas oficiales. ISOLATED_TEST exige NODE_ENV=test, base y almacén exclusivos. Los ensayos constitucionales ficticios completos corresponden a T044.

El estado real y las limitaciones están en la guía de aceptación y `evidence/second-increment/`. `version_lifecycle.test.ts` usa el mismo recorrido con PDF TEST, base y almacén exclusivos; nunca publica sus fixtures en el portal OFFICIAL. Las pruebas de fallos de concesión emplean un OCR simulado identificado; `ocr_pipeline.test.ts` prueba además el motor real sobre el calendario. La interfaz actual conserva la consulta y anuncia que la atención integrada todavía está pendiente de T036–T046.
