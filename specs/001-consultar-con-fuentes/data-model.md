> **Alcance vigente CR-003 · 2026-12-11 · constitución 3.0.0.** YachayBot responde preguntas
> sobre PDFs oficiales para estudiantes y personas externas con cuenta. Se retiran atención
> de oficinas, tickets, derivaciones y la prueba humana P13/SC-003. Los apartados anteriores
> relativos a esas funciones se conservan como historia, no como obligaciones vigentes.
> Validación automática, citas, originales, permisos y presupuesto de CR-002 se conservan.
> Regla y aceptación actuales: [change-CR-003.md](history/cambios/change-CR-003.md). Evidencia previa intacta.

# Modelo de datos y transiciones

> **Regla vigente CR-002 (2026-12-08), constitución 2.0.0.** La habilitación se decide por
> pasaje validado automáticamente; no requiere aprobación ni publicación humana por página.
> Los apartados previos que exigen todas las páginas aprobadas/publicación manual describen
> el diseño sustituido y se conservan como trazabilidad. La revisión humana histórica no se
> modifica. Consulta de edición identificada y consulta de regla vigente tienen filtros distintos.
> Implementación/aceptación del cambio: [change-CR-002.md](history/cambios/change-CR-002.md).


La migración `20261208000140_passage_validation` aplica CR-002 sobre los modelos existentes.

| Entidad/campo vigente | Semántica y comprobación |
|---|---|
| `AutomaticEdition` | Una por generación; VALIDATING, READY, BLOCKED o ERROR; procedencia, método, actor SYSTEM_PASSAGE_VALIDATOR, checkpoint contiguo y fechas. READY no significa cero dudas. |
| `PassageValidation` | Huella, página física, texto, contexto, sección/cajas, método, resultado, pruebas de ambas lecturas y vínculo al fragmento. Estados AUTO_VALIDATED, DOUBTFUL, HUMAN_HISTORICAL, EXCLUDED. |
| `cacheKey` | Identifica el registro dentro de la generación. La lectura regional se reutiliza entre generaciones con huella/página/extractor/validador/texto/cajas/modelo. Un duplicado de archivo reutiliza la misma versión completa. |
| `ProcessingJob.stage` | EXTRACT → VALIDATE; INDEX sigue disponible para el flujo manual histórico. VALIDATE guarda cada pasaje/vector antes del checkpoint. |
| Revisión humana | `reviewedBy` y `reviewedAt` históricos no se rellenan durante la validación automática; su integridad se compara con la línea base. |
| Disponibilidad | Evidencia oficial de edición validada; preguntas sobre vigencia actual conservan filtros de ámbito/vigencia. Una ampliación de una edición ya lista conserva sus pasajes disponibles. |

El diseño previo que sigue documenta las entidades heredadas y el flujo manual histórico.
Todos los identificadores son UUID salvo claves estables del manifiesto. Timestamps en UTC;
fechas normativas sin hora se interpretan en America/Lima, con extremos inclusivos.

## Entidades documentales

| Entidad | Campos relevantes | Relaciones y restricciones |
| --- | --- | --- |
| Document (ampliada) | id, stableKey, title, category, issuer, procedureCode, description, corpusKind (OFFICIAL/TEST), createdAt | stableKey único. Cada documento representa un ámbito normativo coherente; varias versiones. No mezclar bachiller/título ni modalidades. |
| OriginalBlob (nueva) | id, sha256, byteLength, storageKey, mimeType, receivedAt, physicalPageCount, integrityStatus | SHA-256 único; bytes inmutables. Archivo externo al webroot; hash y tamaño comprobables. |
| DocumentVersion (ampliada) | id, documentId, originalBlobId, label, sourceUrl, officialPublicationUrl, downloadedAt, normativePublicationDate, scope, effectiveFrom, effectiveUntil, validityBasis, provenanceStatus, provenanceReviewedBy/At, uploadedById o systemActor, uploadedAt, publicationStatus, publishedBy/At, replacesVersionId, revision | Unique(documentId,label). URL y fechas no deducidas de fecha de carga. `scope` estructurado: trámite, modalidad, semestre/facultad si aplica; vigencia explícita o motivación validada de continuidad sin fin. Cita siempre resuelve por id. |
| DocumentPublication (nueva) | documentId, scopeKey, versionId, generationId, revision, activatedAt, activatedBy | Un puntero vigente por documento y ámbito. Solo apunta a generación completa de esa versión. Actualización atómica. |
| IndexGeneration (nueva) | id, versionId, sequence, status, extractorVersion, ocrVersion, embeddingProvider/model/dimensions, chunkingConfig, createdAt, readyAt, pagesTotal, textRevisionHash | Unique(versionId,sequence). Candidata independiente; resultados servidos inmutables. Si se corrige texto o cambia modelo, crear otra generación. |
| DocumentPage (nueva) | id, generationId, physicalPage, printedLabel, width/height, rotation, extractionMethod, rawText, reviewedText, textHash, wordBoxes, extractionStatus, reviewStatus, errorCode/detail, reviewedBy/At, reviewReason, structuredRows | Unique(generationId,physicalPage), página física 1..N. Cajas normalizadas respecto a imagen orientada y transformación al original. Correcciones conservan rawText. Toda página tiene resolución explícita. |
| DocumentChunk (ampliada) | id, generationId, pageId, chunkIndex, content, startOffset/endOffset, boxes, sectionTitle, tableContext, embedding, embeddingIdentity | Una página física por chunk; no cortar encabezado/unidad de una fila. El fragmento d puede conservar el título y contexto de adjuntos sin perder su offset. FK restrict para chunks citados. |
| ProcessingJob (nueva) | id, versionId, generationId, kind, status, attempt, maxAttempts, leaseOwner, leaseExpiresAt, heartbeatAt, nextAttemptAt, startedAt, finishedAt, errorCode/detail | Trabajo durable. Una ejecución activa por generación/etapa; checkpoints por página. Procesos viejos no escriben tras perder lease (token de fencing). |
| UploadBatch / UploadItem (nuevas) | batch: id, actorId, createdAt. item: id, batchId, clientItemId, targetDocumentId, requestedMetadata, fileName, expectedBytes, status, originalBlobId/versionId, existingVersionId, receivedAt, errorCode/detail, idempotencyKey, requestFingerprint | Unique(actorId,idempotencyKey) y Unique(batchId,clientItemId). Un fallo no revierte los otros. Guardar metadatos de rechazo, no el archivo inválido como original publicado. |
| SourceImport (nueva) | manifestKey, manifestRevision, expectedHash, itemId/versionId, status, attempt, error, importedAt | Unique(manifestKey,expectedHash). Repetir arranque devuelve resultado existente y no restablece estados. Hash distinto requiere versión nueva/revisión, nunca overwrite. |

`provenanceStatus`: PENDING, VERIFIED, REJECTED. Toda importación o nueva carga crea la
versión con PENDING (etiqueta «Pendiente de revisión»), publicación DRAFT y preparación
QUEUED. El inventario, DTO, importador y persistencia comparten este enum; PENDING no
rechaza la recepción ni acredita validación. Reimportar conserva el estado existente.
NEEDS_REVIEW pertenece exclusivamente a la preparación, no a la procedencia.
HTTPS en dominio institucional es un requisito
de procedencia, no evidencia suficiente de vigencia. Revisor confirma autoridad, original,
ámbito, modificatorias y fecha aplicable. Las URL se conservan junto con la copia local
para que la cita sobreviva a cambios en el sitio oficial. No descargar URLs arbitrarias
desde el backend en esta entrega; se reciben PDFs y se registra la fuente comprobada.

## Estados comprensibles y persistentes

Las tres dimensiones se guardan separadas. La API deriva una etiqueta y `availableForChat`
para ámbito/fecha consultados; no guarda un booleano perpetuo que ignore vencimientos.

| Dimensión | Estados y transiciones |
| --- | --- |
| Transferencia de item | WAITING → UPLOADING → RECEIVED, DUPLICATE o REJECTED; interrupción → INTERRUPTED. UPLOADING no confirma guardado. Reintento válido vuelve al mismo item. |
| Preparación de generación | QUEUED → PROCESSING → NEEDS_REVIEW → INDEXING → READY. Fallo técnico → ERROR, con retorno a etapa pendiente por reintento. Revisión rechazada vuelve a NEEDS_REVIEW. |
| Extracción de página | PENDING → DIGITAL_EXTRACTED u OCR_REQUIRED → OCR_RUNNING → EXTRACTED; ERROR conserva diagnóstico. |
| Revisión de página | PENDING → APPROVED o NON_SUBSTANTIVE_WITH_REASON; corrección antes de aprobar produce texto auditado; rechazo mantiene pendiente. |
| Publicación de versión | DRAFT → PUBLISHED → SUPERSEDED o WITHDRAWN. Retiro no borra citas. Una candidata futura sigue DRAFT/READY hasta que se publique aplicablemente. |

Etiquetas UI: «Recibido», «En cola», «En procesamiento (x/N)», «Requiere revisión (r/N)»,
«Listo para publicar», «Disponible para consultas», «Error: motivo». Añadir «Publicada,
fuera de vigencia» si corresponde; nunca esconder la distinción entre guardado y disponible.
Mostrar progreso de extracción, revisión e indexación por separado. Un índice fallido de
una candidata no cambia la disponibilidad de la versión anterior.

Invariante de publicación: original íntegro + procedencia VERIFIED + corpus permitido por
la política de instalación (OFFICIAL en el portal institucional) + ámbito y
vigencia validados + páginas 1..N resueltas + revisiones aprobadas/no sustantivas justificadas
+ generación READY con todos los chunks indexados. Para TUPA: N=194, sin truncarlo a 3.
Las páginas no sustantivas cuentan como revisadas, no como fuentes de respuesta.

### Política de corpus por instalación

El servidor fija `installationMode=INSTITUTIONAL` por defecto: solo OFFICIAL puede
publicarse, recuperarse o abrirse desde el portal estudiantil. El cliente no puede
seleccionar ni cambiar corpus o modo, tampoco mediante parámetros ocultos.
`ISOLATED_TEST` solo puede activarse al arrancar el arnés de pruebas, con base, almacenamiento
y cuentas exclusivos de ensayo, separados de los institucionales; si no se acredita ese
aislamiento, el arranque de pruebas falla. En esa instalación solo se admite TEST.
No basta activar DEMO_MODE ni cambiar una petición HTTP.

Ambas instalaciones usan los mismos servicios de carga, revisión, publicación, búsqueda
y citas, sin inyectar respuestas ni omitir validaciones de integridad, cobertura o permisos.
En TEST, VERIFIED acredita la revisión de la identidad/procedencia de la fixture y de su
ámbito/vigencia simulados; nunca autoridad UNSCH. La URL/identidad de ensayo se conserva como
tal, sin inventar una fuente oficial ni convertir el documento a OFFICIAL. Catálogo,
respuesta y visor muestran «DEMOSTRACIÓN: información ficticia, sin validez institucional».
La comprobación de procedencia oficial sigue siendo obligatoria e inalterada para OFFICIAL.

## Publicación transaccional e historia

1. Bloquear DocumentPublication y comprobar `expectedRevision`, integridad, ámbito, fechas,
   revisión y que generationId pertenece a versionId. Rechazar conflictos o publicación futura.
2. Asignar nuevo puntero; marcar predecesora SUPERSEDED y sucesora PUBLISHED; registrar evento
   de auditoría y outbox en la misma transacción. Ninguna llamada de OCR/modelo dentro de ella.
3. Invalidar caché por revisión, no por temporizador. Capturar punteros/versiones elegibles
   una vez al inicio de cada consulta; la búsqueda usa solo esos generationId.
4. Conservar las generaciones y originales antiguos, incluso tras reindexar. No hay cascada
   de eliminación desde documento/versión a las citas. Un retiro bloquea nuevas recuperaciones
   y conserva acceso histórico autorizado, indicando «versión histórica» en el visor.

Reintento de publicación ya confirmada con la misma clave devuelve el mismo resultado.
Caducidad se evalúa al consultar aunque ningún trabajo de mantenimiento se haya ejecutado.

## Consulta, evidencia y atención

| Entidad | Cambio propuesto |
| --- | --- |
| Conversation | Conservar userId y añadir archivedAt. Relación formal a atenciones; impedir borrar una consulta con atención abierta. |
| ChatMessage | Rol USER/ASSISTANT/STAFF, autor público/oficina cuando corresponde, supportLevel, answerStatus (ANSWERED/PARTIAL/NO_EVIDENCE/TECHNICAL_ERROR), requestId idempotente y executionId. |
| AnswerClaim (nueva) | messageId, position, text, supported; enlaces a citas y partes pendientes. Todos los datos normativos mostrados tienen al menos un pasaje que los sustente. |
| AnswerCitation | Ampliar con claimId, originalBlobId/sha256, generationId, pageId/physicalPage, printedLabel, exactQuote, offsets/boxes, sourceUrlSnapshot, title/versionSnapshot. Conservar documentVersionId y fragmento. No resolver contra «última versión». |
| RagExecution (nueva) | actorId, queryId, corpusKind, evaluatedAt, scope, model/config, publicationRevisionSet, retrievedChunkIds/scores, usedCitationIds, resultStatus, timings, error. Acceso privado/auditable; no incluir notas internas ni credenciales. |
| Ticket | Formalizar sourceConversationId como FK; añadir sourceMessageId, requestKey y topicKey. Un caso abierto por (studentId,conversationId,topicKey), protegido por restricción/lock. areaId nullable para clasificación. |
| TicketMessage/Event | Mantener `isInternal`; mensajes públicos/eventos proyectados al hilo con id de origen único, sin duplicación. Autor/oficina explícitos. Solo texto público apto para contexto posterior del estudiante. |
| Notification | Enlace a conversationId y mensaje/evento público; nunca un texto interno ni otro recorrido estudiantil. |
| AuditLog/Outbox | Cambios de usuarios, áreas, documentos, revisión, publicación y casos con actor/acción/recurso/fecha. Outbox entrega notificaciones después de commit y permite reintento idempotente. |

El estudiante no puede elegir corpus en ninguna API. Los ensayos sintéticos usan la política
ISOLATED_TEST anterior. Documentos seeded de demo se etiquetan TEST al migrar y se excluyen
del portal institucional;
no se transforman en oficiales por cambiar un nombre. No copiar FAQ/procedimientos ficticios
al contexto RAG ni mostrarlos como reglas oficiales en el recorrido del estudiante.

## Migración y recuperación

Continuación «Agregar PDF»: `ProcessingJob.stage` distingue `EXTRACT` (predeterminado) de `INDEX`. El mismo registro durable se reutiliza tras completar la revisión humana. Los fragmentos candidatos se confirman individualmente; una coincidencia exacta de generación/página/texto/offsets/modelo con vector presente se reutiliza al reanudar. READY exige completar todos los fragmentos. La migración `20261208000130_automatic_analysis` añade la etapa sin modificar los originales ni los estados de revisión existentes.

- Añadir tablas/campos primero; completar datos existentes sin borrar originales ni conversaciones.
- Conservar IDs de documentos y citas heredadas; si no existe original verificable, marcar
  evidencia histórica no verificada, no inventar un PDF. No usarla en respuestas nuevas.
- Casos con sourceConversationId válido mantienen hilo. Casos previos sin vínculo reciben
  una conversación por caso de su propietario, con mapeo único y enlace heredado redirigido.
- Registrar generaciones nuevas para reindexar; activar solo tras revisión. Verificar FK
  y no permitir `deleteMany` sobre chunks citados. Nada reconstruye `.pgdata` automáticamente.
- Archivo y DB no comparten transacción: temporal → rename durable → commit DB. Si falla DB,
  no confirmar recepción; reconciliar blobs huérfanos por hash al reiniciar. Si falta archivo
  con registro existente, señalar `STORAGE_MISSING`, bloquear publicación y restaurar desde
  copia verificada, sin sobreescribir otra versión. No limpiar blobs referenciados.

## Concreción de atención T038–T043

- `Ticket.areaId` admite null; solo Administración clasifica esa cola. `sourceConversationId,studentId` tienen FK compuesta contra `Conversation(id,userId)`. El índice parcial único `(studentId,sourceConversationId,topicKey) WHERE status <> CLOSED` impide dos casos abiertos del mismo mensaje. `evidenceContext` captura pregunta, respuesta, citas y advertencias de documento/versión/página. `revision` incrementa en cada mutación del caso; la derivación con revisión antigua produce 409.
- `AssistanceRequest(studentId,requestKey)` conserva fingerprint y ticketId para reintentos. El asunto canónico lo deriva el servidor del mensaje de origen, no de un campo editable por el estudiante.
- `ChatMessage` incorpora `STAFF`, `authorName`, `officeName`, `evidenceContext` y `originKey` único. Una respuesta pública se proyecta como `ticket-message:<id>` y un evento como `ticket-event:<id>`. Las notas privadas solo existen en `TicketMessage.isInternal=true` y su auditoría referencia el ID, no copia el contenido al hilo.
- `CaseMutationReceipt(actorId,requestId)` conserva fingerprint y resultado de mutaciones reintentables. Un requestId que cambia de contenido produce 409. No es parte del contexto RAG ni de un endpoint estudiantil.
- `Notification.originKey` es único. `Outbox.eventType=ASSISTANCE_NOTIFICATION` contiene únicamente información pública; entrega posterior al commit con upsert y recuperación al iniciar el servidor. Las notificaciones conservan `conversationId` y `messageId` en el destino.
- La migración `20261208000200_atenciones` conserva hilos válidos; los casos sin vínculo o con vínculo de otro propietario reciben `legacy-<ticketId>`. Proyecta únicamente mensajes públicos, conservando fecha y autor, una vez por origen. `20261208000210_assistance_receipts` añade revisión y recibos sin tocar originales, generaciones ni citas.
- El archivado y la solicitud bloquean la misma conversación durante la transacción. No hay borrado físico del historial tras cerrar atención. Los enlaces antiguos consultan primero el permiso del propietario.
- La lógica transaccional se concentra en `server/assistance/service.ts` y sus rutas, montadas antes de los endpoints heredados. Se reutilizan Prisma, sesiones actuales y el outbox existente; esta separación evita mezclar la atención con recepción/OCR.

## CR-004: avisos de acciones
Requisitos N01–N05, plan y verificación en [change-CR-004.md](history/cambios/change-CR-004.md). No cambia el esquema persistente ni la elegibilidad de las fuentes.

## Excepción CR-005
Véase [change-CR-005.md](history/cambios/change-CR-005.md): aceptación administrativa explícita del original de 138 páginas con enlace referencial advertido, sin afirmar procedencia comprobada ni vigencia actual. La validación de contenido sigue siendo obligatoria.
