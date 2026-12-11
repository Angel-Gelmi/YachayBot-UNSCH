> **Alcance vigente CR-003 · 2026-12-11 · constitución 3.0.0.** YachayBot responde preguntas
> sobre PDFs oficiales para estudiantes y personas externas con cuenta. Se retiran atención
> de oficinas, tickets, derivaciones y la prueba humana P13/SC-003. Los apartados anteriores
> relativos a esas funciones se conservan como historia, no como obligaciones vigentes.
> Validación automática, citas, originales, permisos y presupuesto de CR-002 se conservan.
> Regla y aceptación actuales: [change-CR-003.md](../history/cambios/change-CR-003.md). Evidencia previa intacta.

# Contratos de interfaz propuestos

> **Regla vigente CR-002 (2026-12-08), constitución 2.0.0.** La habilitación se decide por
> pasaje validado automáticamente; no requiere aprobación ni publicación humana por página.
> Los apartados previos que exigen todas las páginas aprobadas/publicación manual describen
> el diseño sustituido y se conservan como trazabilidad. La revisión humana histórica no se
> modifica. Consulta de edición identificada y consulta de regla vigente tienen filtros distintos.
> Implementación/aceptación del cambio: [change-CR-002.md](../history/cambios/change-CR-002.md).


Base `/api`. Diseño normativo para implementación; estas rutas no se consideran disponibles
por figurar aquí. JSON `{success:true,data:...}` y errores
`{success:false,error:{code,message,itemId?,page?,retryable,details?}}`.
401 sin sesión; 403 fuera de rol; 404 para recursos ajenos cuya existencia no debe revelarse;
409 conflicto/idempotencia; 413 exceso de tamaño; 422 archivo/metadatos/revisión inválidos;
503 dependencia temporalmente indisponible. Un lote parcial no es un éxito global de publicación.

Autenticación por sesión del servidor. Mutaciones con cookie requieren protección CSRF/Origin.
La URL del original no contiene token de sesión. `ADMIN` en toda gestión documental; el
rol del cliente no constituye autorización. Propiedad y área se comprueban en cada operación.

La política de corpus de `data-model.md` se fija al arrancar el servidor: INSTITUTIONAL
admite solo OFFICIAL; ISOLATED_TEST admite TEST exclusivamente en la instalación de ensayo
aislada y usa estos mismos contratos y servicios. Ninguna petición puede seleccionar modo
o corpus; rechazar esos campos con 422. Probar también acceso directo a archivos/citas TEST
desde el portal institucional: denegado, aunque se conozca el identificador.
Toda nueva recepción inicializa `provenanceStatus:PENDING`, `publicationStatus:DRAFT` y
preparación QUEUED. Pendiente de revisión no es error de carga. Solo la revisión acreditada
permite VERIFIED; la publicación verifica procedencia, ámbito, vigencia y páginas completas.

## Catálogo, carga y procesamiento

| Método y ruta | Entrada / salida | Regla |
| --- | --- | --- |
| GET `/admin/documents` | Lista paginada; versiones actual/candidatas, `originalSaved`, `availableForChat`, motivos, contadores de páginas, fuente, ámbito, vigencia y responsable. | Mostrar los cinco originales aunque no tengan versión publicada. |
| POST `/admin/document-upload-batches` | JSON `items[]`: clientItemId, fileName, byteLength, action NEW_DOCUMENT/NEW_VERSION, documentId si nueva versión, title/category/issuer, versionLabel, sourceUrl, scope, effectiveFrom/Until, validityBasis. Devuelve batchId y uploadItemId por fila. | Máximo 10; validación individual con errores por item. Se permite guardar una candidata con datos normativos incompletos, nunca publicarla. |
| POST `/admin/document-upload-items/:itemId/file` | Multipart `file` único; `Idempotency-Key`; 201 `{itemId,versionId,originalSaved:true,receivedAt,preparationStatus:'QUEUED'}`. | Máximo 67 108 864 bytes de archivo. Confirmación después de disco + DB, sin esperar OCR. Actor es dueño del lote o admin autorizado. |
| GET `/admin/document-upload-batches/:id` | Filas persistentes recibidas, fallidas, duplicadas o interrumpidas; IDs, motivos y acciones. | Una recarga reconstruye estado sin depender de File objects del navegador. Un archivo nunca enviado requiere volver a seleccionarlo. |
| GET `/admin/document-versions/:id` | Metadatos, integridad, originalUrl, sourceUrl, revisión, generación y disponibilidad/motivos. | Incluye páginas pendientes; sin vigencia presumida. |
| GET `/admin/document-versions/:id/pages` | `physicalPage`, estado extracción/revisión/indexación, método, diagnóstico y responsable. | Orden físico 1..N y filtros pendientes/error. |
| GET `/admin/document-versions/:id/pages/:page?generationId=...` | Original, texto extraído/corregido, cajas y filas de tabla de esa generación. | Identidad de página y generación obligatoria. |
| PATCH `/admin/document-versions/:id/metadata` | Procedencia, ámbito, vigencia, `expectedRevision`, motivo. | Cambios materiales de edición publicada requieren candidata; aprobación auditable. |
| POST `/admin/document-versions/:id/pages/:page/review` | generationId, expectedRevision, reviewedText/structuredRows, decision APPROVE/NON_SUBSTANTIVE/REJECT, reason. | Comprobar original y contexto, conservar rawText; revisión de una generación publicada no la muta. |
| POST `/admin/document-versions/:id/reprocess` | Selección de páginas fallidas o generación completa, idempotencyKey y motivo. Devuelve 202 jobId/generationId. | Reanudar candidata no duplica chunks; reindexar publicada crea nueva generación. |
| POST `/admin/document-versions/:id/publish` | generationId, expectedRevision, idempotencyKey. Devuelve versión/generación y revisión publicada. | Invariantes en data-model, transacción y auditoría. 409/422 con páginas o requisitos pendientes. |
| POST `/admin/document-versions/:id/withdraw` | Motivo, expectedRevision. | Excluye del chat nuevo, conserva historia y archivo. |

El resultado `DUPLICATE` es 200 con `existingVersionId`, `originalSaved:true` y estado real
de esa versión. No se recrea una versión al cambiar nombre. Si se intenta asignar el mismo
original a un documento incompatible, devolver 409 y enlace al existente; no cambiar sus
metadatos. Misma clave/mismo contenido devuelve mismo resultado; misma clave/contenido
distinto devuelve 409. Índices únicos cierran carreras entre bootstrap y cargas simultáneas.

Transferencia abortada deja item INTERRUPTED tras reconciliación; reintento usa el mismo
item. Error OCR no vuelve a pedir subir el original. POST de archivo no hace OCR síncrono.
Sondear GET del lote/catálogo cada 3 s mientras haya actividad, con backoff máximo 15 s si
hay fallo y reanudación al recuperar foco; no afirmar actualización ≤5 s durante caída de red.

Compatibilidad: conservar POST `/admin/documents` para metadatos si sigue siendo necesario,
pero dejar de ofrecerlo como ingesta. El POST existente `/admin/documents/:id/versions`
se adapta al mismo servicio de recepción como alias temporal de carga individual, exige
PDF y no publica. El PATCH antiguo de estado delega en la misma validación de publicación
o se retira con actualización conjunta del cliente. No debe existir una ruta que salte
la revisión. Unificar `version`/`versionLabel` en DTO y enums, sin defaults ficticios en UI.

## Lectura de originales y citas

| Ruta | Contrato |
| --- | --- |
| GET `/document-versions/:id` | Metadatos de una versión publicada o histórica autorizada; admin puede ver borradores. Devuelve originalUrl, sourceUrl, pageCount, publicación, vigencia e indicación histórica. |
| GET `/document-versions/:id/original` | Bytes exactos PDF, Content-Type application/pdf, Content-Disposition inline seguro, Content-Length, ETag por SHA-256 y Range 206/416. Sin path de disco del cliente. |
| GET `/citations/:id` | Solo propietario de conversación, personal autorizado del caso o admin. Devuelve `claimId,versionId,generationId,physicalPage,printedLabel,section,quote,boxes,originalUrl,sourceUrl,sha256`. |

El visor llama PDF.js con originalUrl y selecciona `physicalPage`; presenta «Página X de N
(folio impreso Y)» cuando hay etiqueta. Para inciso d muestra su pasaje exacto y resalta
la región si está disponible. No sustituir el original por una página HTML simulada.
Quitar acceso estático amplio a `/uploads` o limitarlo a activos realmente públicos; los
borradores y archivos privados no deben quedar accesibles eludiendo estas rutas.

## Chat y atención

| Método/ruta | Contrato y autorización |
| --- | --- |
| POST `/chat/conversations` | Crear hilo del estudiante autenticado. `requestId` evita duplicado. |
| GET `/chat/conversations` y `/:id` | Solo titular (admin con facultad auditada); incluyen estado/oficina y mensajes públicos. |
| POST `/chat/query` | `{conversationId,requestId,prompt,scope?}`. Verificar dueño antes de leer historial. Corpus impuesto por la política del servidor (siempre OFFICIAL en el portal institucional); snapshot de publicaciones vigente. |
| Respuesta de query | `{messageId,executionId,answerStatus,supportLevel,claims:[{id,text,citationIds}],citations:[...],unansweredParts,helpOffered,technicalError?}`. Sin notas internas. TECHNICAL_ERROR no se etiqueta como ausencia normativa; respaldo puede ser null. |
| POST `/chat/conversations/:id/assistance` | `{sourceMessageId,requestId,areaId?,reason?,topicKey?}`. Solo estudiante titular. El servidor deriva el asunto de `sourceMessageId`; `topicKey` del cliente no permite duplicarlo. Recibo durable por estudiante/requestId; misma clave con otro contenido produce 409. Devuelve `id`, `ticketId`, estado y oficina; sin destino queda pendiente de asignación. Conserva pregunta, respuesta, citas y advertencias con versión/página. |
| DELETE `/chat/conversations/:id` | Solo dueño; 409 si atención abierta; archivar según política sin destruir evidencia compartida. |
| GET `/tickets`, GET `/:id` | Personal filtra área/asignación; estudiante recibe proyección de su caso mediante consulta. Nunca notas internas en su respuesta. |
| POST `/tickets/:id/messages` | Personal autorizado: `{message,isInternal,requestId}`; estudiante solo mensaje público de su propio caso. Respuesta pública aparece una vez en el hilo. |
| POST `/tickets/:id/assign` | Área/asignación del actor comprobada; responsable debe pertenecer al destino autorizado. |
| POST `/tickets/:id/escalate` | `{targetAreaId,reason,expectedRevision}`; derivación y permisos cambian juntos. Se conserva contexto. |
| PATCH `/tickets/:id/status` | Transición válida por actor/alcance. Cerrar emite evento público; no altera citas. |

No confiar en `studentId`, `role`, `authorId`, ámbito autorizado o corpus enviados por el
cliente. AreaId de petición debe validarse. Lista de casos sin oficina solo para personal
con permiso explícito de clasificación o admin.

Gestión mínima necesaria: GET/POST/PATCH `/admin/users` (alta, estado, rol y asignación),
GET/POST/PATCH `/admin/areas` y GET `/admin/audit-logs`, solo ADMIN. Cambios de rol/área se
aplican en la siguiente solicitud autenticada y generan auditoría; no dejar sesiones con
permisos antiguos en caché. No ampliar FAQ ni analítica fuera de alcance.

### Implementación del incremento de atención (T036–T043)

- `GET /chat/conversations/:id` conserva el sobre `{conversation,messages}` y añade `assistance[]` con código, estado, oficina y mensaje de origen. `ChatMessage.role=STAFF`, `authorName` y `officeName` distinguen respuestas públicas del asistente. `SYSTEM` identifica eventos de estado, nunca notas internas.
- La respuesta real de `/chat/query` conserva `{userMessage,assistantMessage}`. `assistantMessage` contiene `answerStatus`, `supportLevel`, `claims`, `citations`, `suggestCreateTicket` y `evidenceContext[]` de advertencias. La evidencia dudosa no se convierte en afirmación respaldada.
- `PATCH /tickets/:id/area` es el alias de interfaz para derivación, con `{areaId,expectedRevision?,reason?}`. `POST /tickets/:id/escalate` mantiene el contrato con revisión obligatoria. Asignación acepta POST/PATCH y `staffUserId` o `assignedToId`. Todos verifican alcance actual en servidor; derivar limpia la asignación anterior.
- Los mensajes aceptan `requestId` para reintento durable; la interfaz del personal lo conserva mientras no cambia el texto. Repetirlo conserva mensaje, proyección y notificación; otro texto con la misma clave produce 409. Los clientes heredados sin requestId siguen admitidos, sin garantía de deduplicación de una petición independiente.
- `originKey` único liga cada mensaje público/evento a una sola entrada del hilo. La transacción guarda el outbox público; la entrega posterior al commit y al reiniciar hace upsert por origen. Las notas internas no producen proyección ni outbox y no son entradas del recuperador RAG.
- `GET /assistance/options` entrega áreas activas al estudiante y personal elegible a STAFF/ADMIN. Solo ADMIN clasifica casos sin área.
- `DELETE /chat/conversations/:id` y solicitud comparten exclusión transaccional por conversación: no se archiva un hilo que acaba de recibir atención abierta. Archivar después del cierre no borra evidencia.
- `/app/tickets/:id` y `/student/tickets/:id` comprueban titularidad en API antes de redirigir al hilo; `/app/tickets` conduce a Mis consultas. Las notificaciones nuevas incluyen `conversationId` y `messageId`.

## Diagnóstico y pruebas de contrato

### Contrato vigente CR-002

- `POST /admin/document-upload-items/:itemId/file`: 201 significa original durable y análisis encolado; 200 duplicado conserva versión y avance. Recepción no equivale a evidencia validada.
- El trabajador encadena EXTRACT → VALIDATE sin petición adicional del administrador. No requiere llamar `/review`, `/index` ni `/publish` para consultar una edición oficial.
- `GET /admin/documents` y `/admin/document-versions/:id`: añaden `automatic.status`, `method`, `systemActor`, `provenance`, `pagesClassified`, `available`, `doubtful`, `excluded`, `historical` y `passages[{id,physicalPage,status,reason,section,chunkId,preview}]`. `originalSaved` y `availableForChat` son distintos; este último se refiere a evidencia de edición, no a vigencia actual.
- `POST /admin/document-versions/:id/reprocess` reanuda VALIDATE fallida/bloqueada con la misma generación y checkpoint; no vuelve a subir el original. Un ERROR muestra causa y acción de reintento.
- Chat: el corpus lo fija el servidor. INSTITUTIONAL solo usa OFFICIAL; TEST solo se habilita en la instalación aislada protegida por configuración. No se acepta corpus en la petición del estudiante. Dudas relevantes se explican con documento/página/motivo, sin convertirlas en afirmaciones concluyentes.
- Citas: conservan `documentVersionId`, huella, generación, página, texto y `evidenceStatus`; `/citations/:id` resuelve el original y las cajas del pasaje, sujeto a pertenencia de la conversación. Citas anteriores no se reescriben al cambiar de versión.
- Pruebas actuales: `automatic_passages.test.ts`, `automatic_version_lifecycle.test.ts`, `passage_rules.test.ts`, `automatic_passages.spec.ts` y `automatic_restart.spec.ts`. Los contratos de revisión/publicación que siguen se conservan como camino manual histórico, no como prerrequisito del nuevo flujo.

### Implementación T031–T035

Continuación «Agregar PDF»: la recepción 201 confirma original durable y trabajo EXTRACT encolado; despierta el trabajador automático sin esperar extracción/OCR. Un duplicado 200 conserva generación, páginas, revisiones y avance. Al completar mediante API la última revisión humana y los metadatos VERIFIED, se encola INDEX de forma durable. La acción técnica de preparar índice deja de ser un paso obligatorio del administrador. El endpoint `/index` queda como reintento administrativo: responde 202 cuando la revisión completa permite encolar. La publicación sigue siendo explícita y exige READY.

ProcessingJob distingue EXTRACT e INDEX. Ambos usan el lease y fencing del trabajador. INDEX guarda cada fragmento/vector antes de continuar y reanuda desde coincidencias exactas de generación, página, offsets, texto e identidad del modelo. Nunca modifica fragmentos de una generación citada. El chat solo lee el índice publicado; no ejecuta extracción ni OCR por pregunta.

- El detalle administrativo de versión distingue `originalSaved` de `availableForChat` y devuelve `blockingReasons`, `publicationGenerationId` y contadores de generación: `extracted`, `digital`, `ocrExtracted`, `reviewed`, `failed`, `ocrPending`, `running` y `pendingReview`. `digital` y `ocrExtracted` se superponen en páginas mixtas; no sumarlos como total de páginas.
- GET `/admin/document-versions/:id/pages?summary=true` devuelve resumen sin las cajas OCR de todas las páginas. GET `/admin/document-versions/:id/pages/:page?generationId=…` devuelve el texto, propuesta de corrección, cajas, calidad y motivo de esa página física.
- POST `/admin/document-versions/:id/pages/:page/retry` (ADMIN) devuelve 202 y encola el mismo original. Conserva páginas completas; no exige volver a cargar el archivo. Una generación publicada/citada permanece inmutable: el reproceso crea candidata independiente.
- Propuestas del asistente no son revisiones humanas: conservan PENDING, `reviewedAt=null`, `reviewedBy=null`; se auditan como `ASSISTANT_CORRECTION_PROPOSED`. No existe un parámetro estudiantil o de carga que habilite su aprobación automática.
- Publicación guarda un recibo idempotente independiente del puntero vigente. Repetir la clave después de una sustitución devuelve el recibo original y no reactiva la versión antigua. La candidata debe coincidir con la revisión de versión y con la revisión del puntero sobre la que se preparó; conflicto simultáneo devuelve 409.
- Las citas siguen resolviendo la generación y el original que usó la respuesta, incluso con una sucesora publicada. El acceso histórico requiere autorización sobre la conversación. Una copia ausente produce 503 recuperable; no se sustituye silenciosamente por el PDF vigente.

GET `/health` debe distinguir liveness de readiness; readiness consulta DB, storage y estado
de bootstrap. Reportar capacidad OCR sin declarar corpus listo. Fallo OCR no apaga chat con
fuentes ya publicadas. Detalles operativos sensibles requieren admin.

Pruebas mínimas: cliente/servidor comparten esquema; códigos 401/403/404/409/413/422;
duplicados concurrentes; upload parcial; publicación bloqueada por página pendiente;
Range de original autorizado; intento de forzar corpus TEST; titularidad de conversación;
nota interna excluida de JSON, notificación y contexto; rol/área revocados efectivos.

## CR-004: presentación de resultados
El cliente distingue éxito de recepción, duplicado y error; TECHNICAL_ERROR no se presenta como éxito aunque HTTP sea 200. Los avisos no alteran el contrato ni reemplazan los estados persistentes. Véase [CR-004](../history/cambios/change-CR-004.md).

## Excepción explícita de fuente
Contrato y restricciones de POST /api/admin/document-versions/:id/source-exception: [CR-005](../history/cambios/change-CR-005.md). sourceWarning se expone en versión y cita; respuestas incluyen el aviso. No se marca verified=true.
