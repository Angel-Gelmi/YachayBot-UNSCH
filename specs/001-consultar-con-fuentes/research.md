# Investigación y decisiones

> **Regla vigente CR-002 (2026-12-08), constitución 2.0.0.** La habilitación se decide por
> pasaje validado automáticamente; no requiere aprobación ni publicación humana por página.
> Los apartados previos que exigen todas las páginas aprobadas/publicación manual describen
> el diseño sustituido y se conservan como trazabilidad. La revisión humana histórica no se
> modifica. Consulta de edición identificada y consulta de regla vigente tienen filtros distintos.
> Implementación/aceptación del cambio: [change-CR-002.md](history/cambios/change-CR-002.md).


Fecha: 2026-12-08. Alcance: lectura del código, extracción local de los cinco PDF,
comparación de SHA-256 y revisión visual del FUT de bachiller (página 1) y TUPA (página 4).
No se ejecutó el sistema. Las observaciones de PDF no equivalen a una ingesta de la aplicación.

## Evidencia encontrada

Rutas relativas a `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/`:

| Componente | Observado | Consecuencia para el plan |
| --- | --- | --- |
| `src/pages/admin/AdminDocumentsPage.tsx:58` y `:301` | Envía `textContent` mediante `createDocument`; textarea obligatorio; muestra «Vigente» en `:161` sin comprobar todos los estados. | Sustituir formulario y etiquetas; DTO explícito de recepción y elegibilidad. |
| `src/services/api.ts:301` y `server/routes.ts:802` | El cliente envía versión/texto al POST de documento, pero el servidor crea solo metadatos. | Conectar recepción a una versión real, sin prometer indexación por crear un documento. |
| `src/services/api.ts:376` y `server/routes.ts:835` | Ya existe FormData y POST multipart de una versión con `upload.single('file')`. | Reutilizar transporte por archivo y generalizar lotes en cliente/servidor. |
| `server/routes.ts:843–959` | Fechas por defecto «ahora», ingesta síncrona, activación y archivado no atómicos; devolución del objeto anterior al proceso. | Fechas explícitas, trabajos durables, publicación separada y respuesta desde estado persistido. |
| `server/config.ts` | `MAX_UPLOAD_MB` predeterminado 20. Multer usa almacenamiento en memoria. | 39 943 743 bytes no caben; estatuto de 24 481 642 bytes tampoco. Subir a 64 MiB y usar disco. |
| `server/rag/pdf.ts` | Extrae por página pero decide legibilidad con suma global; omite páginas cortas; borra chunks; calcula checksum sin persistirlo en el modelo. | Inventario exhaustivo 1..N, OCR/revisión por página, huella persistida, generaciones inmutables. |
| `server/rag/pdf.ts` | Constructor `new PDFParse(new Uint8Array(buffer))`. | Contrastar contra API 2.x documentada que recibe opciones `{data: ...}` y probar dos FUT antes de reutilizar. |
| `server/rag/repository.ts` | Filtra `ACTIVE` sin fecha/ámbito/validación; fallback trae hasta 30 chunks con similitud artificial 0.5. | Filtrar elegibilidad antes de ranking; retirar resultados artificiales y diferenciar error de evidencia vacía. |
| `server/rag/engine.ts:92`, `server/gemini.ts:63–65` | Puede añadir citas no seleccionadas; fallback sin clave marca HIGH por tener un fragmento. | Evidencia por afirmación, validación de cobertura y modo degradado explícito sin confianza inventada. |
| `DocumentViewerModal.tsx`, `api.ts:234/:313/:399` | Visor de texto simulado y rutas de versión/reproceso que no tienen correspondencia en servidor; nombres `versionNumber`/`version` distintos. | Implementar contratos únicos y visor del PDF original. |
| `server.ts:102` | `/uploads` se publica antes de middleware de sesión. | Archivo servido mediante ruta autorizada; no exponer borradores con una URL adivinable. |
| `prisma/schema.prisma` | Versiones, chunks, citas, sesiones, auditoría, Ticket con `sourceConversationId` opcional. | Ampliar entidades existentes y añadir integridad referencial; preservar historia al migrar. |
| `server/routes.ts:1171`, mensajes/asignación de tickets | Chat no verifica titularidad antes de leer historial; no todas las operaciones de personal verifican área. | Política única por recurso y pruebas directas de API. |
| `server/db/prisma.ts`, `prisma/migrate.ts` | Seed condicionado a usuarios vacíos; inicialización no es un historial de migraciones incrementales para PostgreSQL externo. | Bootstrap oficial independiente e idempotente; migraciones versionadas y sin auto-reconstrucción destructiva. |

## Inspección de fuentes

| Original canónico | Bytes | Páginas | Extracción local observada |
| --- | ---: | ---: | --- |
| fut-bachiller.pdf | 112323 | 2 | Texto en ambas; página 1 inciso d: «Cuatro (04) fotografías tamaño pasaporte». Cotejado visualmente. |
| fut-titulo.pdf | 113028 | 2 | Texto en ambas. No se confunden sus modalidades con bachiller. |
| tupa-2026.pdf | 39943743 | 194 | Texto solo en 1–3; 4–194 sin texto extraído. Página 4 es portada escaneada del anexo. |
| estatuto-reformado.pdf | 24481642 | 96 | Sin texto extraído en las 96. |
| calendario-presencial-2026-ii.pdf | 1681534 | 6 | Sin texto extraído en las 6. |

Los once PDF presentes se agrupan en cinco huellas: las copias con nombre oficial y el
duplicado «(1)» no son nuevas versiones. Todos los hashes coinciden con el README existente.
El [inventario de diseño](source-inventory.json) fija las cinco entradas, sus URL oficiales,
tamaño, huella y páginas; no declara verificada la vigencia material. No se descargaron
de nuevo ni se alteraron los originales. La publicación requiere revisar modificatorias,
ámbito y vigencia; el nombre del archivo y la fecha de descarga no los determinan.

## D1. Mantener el monolito y aislar los trabajos largos

**Decisión:** React/Express/Prisma existentes, cola persistida en PostgreSQL, un coordinador
y procesos hijos para extracción/OCR con concurrencia acotada. Sondeo agregado de estados.
**Motivo:** permite responder al chat durante OCR y retomar tras reinicio con menos operación.
**Alternativas:** OCR dentro de la petición HTTP bloquea recepción y reintentos; Redis y
microservicios añaden operación innecesaria para cinco originales y 300 páginas.

## D2. Recepción y deduplicación

**Decisión:** 64 MiB por archivo, metadatos y resultado por elemento, solicitudes multipart
independientes, hasta dos simultáneas. Almacenamiento temporal en disco y blobs por SHA-256.
Idempotency-Key por elemento y huella única para original en el corpus institucional.
**Motivo:** admite TUPA/estatuto y evita que un archivo invalide el lote o llene memoria.
**Alternativas:** aumentar solo el textarea/JSON no recibe un PDF; un multipart gigante
para todo el lote hace más difícil reintentar únicamente un archivo.
Multer documenta transporte multipart, límites y almacenamiento en disco/memoria:
[documentación primaria](https://expressjs.com/en/resources/middleware/multer/).

## D3. Catálogo inicial independiente del seed demo

**Decisión:** manifiesto cerrado de cinco archivos, copia al storage y upsert por clave
estable/huella. Actor técnico auditable `SYSTEM_BOOTSTRAP`, distinto de usuario administrador.
Importar aunque ya existan usuarios; reejecutar no reabre revisiones ni revierte publicaciones.
**Motivo:** una instalación nueva necesita originales visibles, no datos inventados activos.
**Alternativas:** importar todos los nombres duplica documentos; usar solo ficheros de `docs/`
sin registros persistentes no permite estados ni responsables; publicar todo al arrancar
oculta la necesidad de OCR/revisión. El bootstrap prepara, no concede aprobación normativa.

## D4. OCR por página con revisión humana

**Decisión:** extracción digital primero; detección de texto ausente, ilegible o de cobertura
parcial, incluyendo regiones de imagen. Rasterizar cada página necesaria a 300 dpi y usar
Tesseract español con TSV/hOCR. Persistir rotación, dimensiones, cajas y texto original del
OCR; guardar correcciones por separado. Revisión completa de páginas escaneadas y de todos
los datos normativos críticos incluso si provienen de texto digital. Ninguna confianza OCR
automática autoriza una cifra o fecha. Una página sin contenido útil requiere motivo de descarte.
**Motivo:** el TUPA mezcla tres páginas digitales con 191 sin texto; un umbral global falla.
**Alternativas:** OCR de todo el documento desperdicia trabajo y puede degradar texto digital;
una API OCR de pago añade dependencia y costo; texto pegado pierde la relación con el original.
La documentación recomienda resolución suficiente y advierte limitaciones en tablas:
[calidad Tesseract](https://tesseract-ocr.github.io/tessdoc/ImproveQuality.html).
TSV/hOCR permiten conservar posiciones: [salidas](https://tesseract-ocr.github.io/tessdoc/FAQ.html).
Tesseract no apareció en PATH durante esta revisión: instalarlo y verificar `spa` es un
prerrequisito de implementación, con estado `OCR_UNAVAILABLE` si falta; no un éxito simulado.

## D5. Publicación completa y snapshots

**Decisión:** índices candidatos fuera de recuperación; todas las páginas resueltas,
revisiones aprobadas e indexación terminada antes de publicar. Copia inmutable de original,
texto revisado y chunks por generación. Cambiar puntero publicado con transacción y bloqueo.
**Motivo:** evita declarar listas 194 páginas porque tres fueron extraídas y protege citas
históricas durante sustituciones/reindexación. No se ofrece publicación parcial en esta entrega.
**Alternativas:** borrar chunks activos rompe referencias; mutar `ACTIVE` en dos operaciones
crea huecos de disponibilidad; permitir publicación parcial complica el significado del estado.

## D6. Página exacta y fragmento comprobable

**Decisión:** PDF.js, página física 1-based, etiqueta impresa independiente y cajas/offsets
del pasaje; original servido desde API con control de acceso y soporte Range. Panel junto
al chat en escritorio y hoja de fuente con restauración del mensaje en móvil.
**Motivo:** la página impresa del estatuto no necesariamente coincide con el índice PDF.
**Alternativas:** una página simulada de texto no muestra el original; solo `#page=N` en
un visor nativo no garantiza navegación uniforme en móviles.
PDF.js permite cargar una página específica y renderizarla:
[ejemplos oficiales](https://mozilla.github.io/pdf.js/examples/).
Para extracción se adapta la API real de `pdf-parse`, incluida selección de páginas:
[repositorio del proyecto](https://github.com/mehmet-kozan/pdf-parse).

## D7. Evidencia por afirmación y modo degradado honesto

**Decisión:** salida estructurada con afirmaciones, spans de fuente y partes pendientes.
Comprobar en servidor pertenencia al snapshot, coincidencia del pasaje y números/unidades;
las afirmaciones no sustentadas se eliminan o se expresan como pendientes. El respaldo se
deriva de cobertura, no similitud. Usar respuesta extractiva acotada si no hay generador y
la evidencia responde inequívocamente; en otro caso informar indisponibilidad y permitir
reintentar. Un error del índice no se trata como cero resultados. No se aceptan referencias
no entregadas al modelo. Pruebas semánticas revisan también que la cita justifique el sentido.
**Motivo:** permite fotos y tamaño sin inventar precio comercial; conserva casos parciales.
**Alternativas:** confiar solo en un prompt o asignar HIGH al primer chunk no cumple la spec.
Embeddings locales de hash quedan en ensayos aislados; cambiar modelo requiere nueva
generación completa con identidad de modelo/dimensión, sin mezclar espacios vectoriales.

## D8. Atención humana y autorizaciones

**Decisión:** conservar Ticket como entidad de personal y enlazarlo formalmente con Conversation.
Proyectar mensajes públicos y eventos al hilo; no copiar notas internas al contexto del modelo.
Un asunto abierto tiene una sola atención; caso heredado obtiene hilo propio al migrar.
**Motivo:** reaprovecha la bandeja sin imponer «Mis tickets» al estudiante.
**Alternativas:** dos bandejas estudiantiles incumplen FR-007; duplicar conversaciones pierde
contexto. Reutilizar middleware de sesión y añadir autorización por propietario/área en cada
operación, no solo en el GET del caso.

## Resolución de incógnitas

El tamaño, hashes, páginas, necesidad de OCR, rutas existentes y decisiones de tecnología
quedan resueltos para planificación. Rendimiento, modelos accesibles, calidad OCR, fechas
de aplicación normativa y resultados funcionales se validan según quickstart antes de
publicar o declarar cumplimiento. No se inventaron esos resultados ni se requieren nuevos
datos del usuario para producir tareas de implementación.
