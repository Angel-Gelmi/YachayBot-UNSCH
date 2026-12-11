> **Alcance vigente CR-003 · 2026-12-11 · constitución 3.0.0.** YachayBot responde preguntas
> sobre PDFs oficiales para estudiantes y personas externas con cuenta. Se retiran atención
> de oficinas, tickets, derivaciones y la prueba humana P13/SC-003. Los apartados anteriores
> relativos a esas funciones se conservan como historia, no como obligaciones vigentes.
> Validación automática, citas, originales, permisos y presupuesto de CR-002 se conservan.
> Regla y aceptación actuales: [change-CR-003.md](change-CR-003.md). Evidencia previa intacta.

# Tareas · YachayBot UNSCH, consultar con fuentes

> **Regla vigente CR-002 (2026-12-08), constitución 2.0.0.** La habilitación se decide por
> pasaje validado automáticamente; no requiere aprobación ni publicación humana por página.
> Los apartados previos que exigen todas las páginas aprobadas/publicación manual describen
> el diseño sustituido y se conservan como trazabilidad. La revisión humana histórica no se
> modifica. Consulta de edición identificada y consulta de regla vigente tienen filtros distintos.
> Implementación/aceptación del cambio: [change-CR-002.md](change-CR-002.md).


**Entrada** [Plan](plan.md), [especificación](spec.md), [modelo](data-model.md), [contratos](contracts/api.md), [recorridos](user-flows.md), [investigación](research.md) y [guía de aceptación](quickstart.md).

**Rutas.** En las tareas, las rutas de código son relativas a `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/`. `FEATURE/` equivale a `specs/001-consultar-con-fuentes/` desde la raíz de CHATYACHAY. `docs/fuentes-oficiales-unsch/` también parte de esa raíz. Los destinos nuevos son archivos por crear durante la implementación.

**Ejecución.** Las tres historias tienen prioridad P1. Se conserva su numeración funcional. La fase documental se divide en dos tramos para probar la consulta del FUT antes de procesar el TUPA completo. Las casillas permanecen abiertas hasta que exista evidencia de la tarea. Las pruebas de contrato se escriben antes de conectar las operaciones y deben detectar la brecha inicial.

## Fase 1 · Preparación

I0. Trabajar desde el proyecto existente y sobre una instalación de aceptación aislada.

- [X] T001 En `package.json` y `package-lock.json`, comprobar Node 24 y la instalación reproducible con el lockfile; habilitar las dependencias y comandos que faltan para PDF.js, Playwright y las pruebas sobre PostgreSQL/pgvector. Registrar la línea base de compilación, tipos y pruebas en `README.md`.
- [X] T002 [P] Configurar en `server/config.ts` y `.env.example` las rutas absolutas a manifiesto, originales, almacenamiento durable, Poppler y Tesseract español; probar disponibilidad de herramientas y separar configuración de prueba, modelo de generación e identidad de embeddings.
- [X] T003 [P] Preparar en `server/tests/fixtures/acceptance.ts` la base PostgreSQL/pgvector aislada, dos estudiantes, dos áreas con personal y un administrador; guardar evidencias con runId y sin credenciales. Configurar INSTITUTIONAL/OFFICIAL para aceptación con originales e ISOLATED_TEST/TEST para ensayos ficticios, con bases, almacenamiento y cuentas separados. Verificar el aislamiento al arrancar el arnés; fallar si comparte recursos institucionales. La política se fija en servidor, nunca desde la petición estudiantil; usar los mismos servicios de carga, revisión, publicación, búsqueda y citas, sin convertir TEST a OFFICIAL.

## Fase 2 · Fundamentos compartidos

I0. Ejecutar antes de las tres historias. La migración debe poder aplicarse a una instalación que ya tenga consultas y citas.

- [X] T004 Escribir en `server/tests/migration.test.ts` pruebas de instalación nueva, instalación heredada y segunda ejecución sobre PostgreSQL; comprobar que perduran IDs, usuarios, originales, mensajes y citas, y que datos de ejemplo quedan fuera del portal.
- [X] T005 Ampliar `prisma/schema.prisma` con los campos y relaciones de `FEATURE/data-model.md`, incluidos lotes, trabajos, evidencia por afirmación, tickets, auditoría y outbox. Usar UUID salvo claves estables; timestamps UTC y fechas normativas inclusivas en America/Lima. Conservar autor, origen y ámbito de cada registro. Respetar literalmente estas restricciones de `FEATURE/data-model.md`: stableKey único. Cada documento representa un ámbito normativo coherente; varias versiones. No mezclar bachiller/título ni modalidades. SHA-256 único; bytes inmutables. Archivo externo al webroot; hash y tamaño comprobables. Unique(documentId,label). URL y fechas no deducidas de fecha de carga. `scope` estructurado: trámite, modalidad, semestre/facultad si aplica; vigencia explícita o motivación validada de continuidad sin fin. Cita siempre resuelve por id. Un puntero vigente por documento y ámbito. Solo apunta a generación completa de esa versión. Actualización atómica. Unique(versionId,sequence). Candidata independiente; resultados servidos inmutables. Si se corrige texto o cambia modelo, crear otra generación. Unique(generationId,physicalPage), página física 1..N. Cajas normalizadas respecto a imagen orientada y transformación al original. Correcciones conservan rawText. Toda página tiene resolución explícita. Una página física por chunk; no cortar encabezado/unidad de una fila. El fragmento d puede conservar el título y contexto de adjuntos sin perder su offset. FK restrict para chunks citados. Trabajo durable. Una ejecución activa por generación/etapa; checkpoints por página. Procesos viejos no escriben tras perder lease (token de fencing). Unique(actorId,idempotencyKey) y Unique(batchId,clientItemId). Un fallo no revierte los otros. Guardar metadatos de rechazo, no el archivo inválido como original publicado. Unique(manifestKey,expectedHash). Repetir arranque devuelve resultado existente y no restablece estados. Hash distinto requiere versión nueva/revisión, nunca overwrite.
- [X] T006 Crear la migración incremental `prisma/migrations/20261208000100_consultas_fuentes/migration.sql`. Aplicar «stableKey único», «SHA-256 único; bytes inmutables», «Unique(documentId,label)», «Unique(versionId,sequence)», «Unique(generationId,physicalPage), página física 1..N», «FK restrict para chunks citados», «Unique(actorId,idempotencyKey) y Unique(batchId,clientItemId)» y «Unique(manifestKey,expectedHash)». Garantizar un puntero por documento/ámbito y una ejecución activa por generación/etapa. Completar registros históricos antes de exigir claves obligatorias; marcar evidencia antigua sin original como histórica no verificada.
- [X] T007 Aplicar/reanudar migraciones en `prisma/migrate.ts` y `server/db/prisma.ts`; eliminar la reconstrucción automática de `.pgdata`. En `prisma/seed.ts` separar datos TEST y cuentas de instalación. Verificar T004 en una copia y asegurar que FAQ y trámites ficticios queden excluidos del portal oficial.
- [X] T008 Definir en `server/validation/schemas.ts` y `src/types.ts` los contratos de `FEATURE/contracts/api.md`: versiones, progreso, revisión esperada, solicitud idempotente, respuesta por afirmación y errores 401/403/404/409/413/422/503. Mantener transferencia, preparación, revisión y publicación como dimensiones separadas.
- [X] T009 Centralizar en `server/auth/middleware.ts` la sesión actual y las decisiones por titular, área/asignación y rol, incluidas mutaciones con protección CSRF/Origin. En `server/db/service.ts` registrar actor, acción, recurso y fecha y escribir eventos de notificación junto con la operación que los origina.

## Fase 3 · Primer tramo · Historia 3 · Administrar documentos (P1)

I1–I3, primer tramo. **Prueba independiente:** abrir una instalación nueva, recuperar los cinco originales después de reiniciar, procesar un lote mixto y publicar un FUT revisado. La aceptación completa de esta historia incluye el tramo OCR y sustitución indicado más abajo.

- [X] T010 [P] [US3] Escribir en `server/tests/catalog_upload.test.ts` pruebas P01, P02, P06, P07 y P17 para catálogo, originales, lote y recepción: cinco entradas, huellas, reintento concurrente, 64 MiB exactos, exceso 413, archivo inválido, interrupción y disco lleno.
- [X] T011 [P] [US3] Escribir en `server/tests/page_publication.test.ts` las pruebas de contrato de detalle de versión/páginas, metadatos, revisión, reproceso, publicación y retiro. Cubrir P08–P11, revisión obsoleta, página pendiente, misma clave y dos administradores.
- [X] T012 [US3] Implementar en `server/documents/storage.ts` almacenamiento fuera del directorio público: temporal en disco, límite durante transferencia, firma/apertura del PDF, SHA-256, sincronización y renombrado durable; reconciliar huérfanos y `STORAGE_MISSING` tras caída sin eliminar originales referenciados.
- [X] T013 [US3] Implementar en `server/documents/receive.ts` el alta durable de lote/item/versión/trabajo. Máximo 10 filas, metadatos por archivo y claves por actor; confirmar RECEIVED tras archivo y commit. Gestionar `WAITING → UPLOADING → RECEIVED, DUPLICATE o REJECTED`, INTERRUPTED, 200 para duplicado compatible y 409 para contenido o destino incompatible; recuperar el lote aunque otro elemento falle.
- [X] T014 [US3] Implementar en `server/documents/bootstrap.ts` y `server.ts` la importación de las cinco entradas de `FEATURE/source-inventory.json` desde `docs/fuentes-oficiales-unsch/` de la raíz. Crear `scripts/sources.ts` y las entradas `sources:verify` y `sources:bootstrap` en `package.json`, reutilizando el mismo servicio del arranque. `sources:verify` valida manifiesto, enum compartido PENDING, tamaño, SHA-256 y páginas de los cinco archivos sin escribir; `sources:verify -- --stored` comprueba además registros y bytes guardados. `sources:bootstrap` registra recepción por entrada antes de readiness, crea procedencia PENDING, publicación DRAFT y preparación QUEUED, sin exigir VERIFIED para recibir. Reutilizar la versión existente sin restablecer estados. Cada comando informa por entrada y sale con código no cero ante discrepancias. Comprobar en P01–P02/T022 que existen cinco originales guardados con huellas correctas; repetir comando y reiniciar conserva IDs, una sola versión y un solo blob por huella, también con copia renombrada. No declarar disponible para chat hasta revisar procedencia, ámbito, vigencia y publicar. Distinguir en `/api/health` proceso vivo, BD/almacenamiento disponibles, estado del catálogo y capacidad OCR.
- [X] T015 [US3] Conectar en `server/routes.ts` catálogo admin paginado, crear/consultar lotes y recibir un PDF por fila con multipart de 65 MiB y archivo máximo de 67 108 864 bytes. Conservar el alias individual con el mismo servicio y adaptar las rutas antiguas de estado a la revisión obligatoria. Retirar acceso estático amplio en `server.ts`; servir metadatos y original exacto por versión con autorización, ETag y Range 206/416.
- [X] T016 [US3] Implementar en `src/services/api.ts` y `src/pages/admin/AdminDocumentsPage.tsx` selección múltiple, nueva versión con destino por fila, dos transferencias simultáneas, reintento y reconstrucción del lote desde su URL. Mostrar fecha, responsable, fuente, versión, original guardado y disponibilidad; sondear sin solapar cada 3 s con actividad, backoff máximo 15 s y reanudación al recuperar foco.
- [X] T017 [US3] Implementar en `server/jobs/worker.ts` y `server/rag/pdf.ts` cola persistente, extracción digital por página, inventario 1..N y detección de áreas de imagen sin texto; configurar lease de 60 s, latido de 15 s y token que impida escribir después de perderlo. Separar trabajo de recepción. Dejar pendientes las páginas que requieren OCR.
- [X] T018 [US3] Implementar en `server/documents/review.ts` y `server/routes.ts` detalle de preparación, lista/detalle de páginas, edición de metadatos y revisión por generación con expectedRevision. Guardar texto original y corregido, folio físico/impreso, responsable, motivos y estados «PENDING → APPROVED o NON_SUBSTANTIVE_WITH_REASON»; el rechazo mantiene pendiente. Verificar autoridad, URL oficial, trámite, ámbito, vigencia y modificatorias.
- [X] T019 [US3] Implementar en `server/documents/index.ts` la generación candidata desde páginas revisadas, «Una página física por chunk», offsets/cajas y contexto de tablas. Persistir modelo, dimensiones, huella de texto y secuencia; impedir mezclar vectores de proveedores y bloquear READY si falta algún fragmento.
- [X] T020 [US3] Implementar en `server/documents/publication.ts` y `server/routes.ts` publicación explícita y retiro. Aplicar la política de instalación de `FEATURE/data-model.md`: únicamente OFFICIAL en INSTITUTIONAL; TEST solo en ISOLATED_TEST acreditado por T003, sin vías alternativas de publicación. Exigir provenanceStatus VERIFIED (enum PENDING/VERIFIED/REJECTED), original íntegro, vigencia explícita o motivación validada de continuidad sin fin, ámbito y generación READY de la versión con todas las páginas resueltas. En TEST la revisión acredita la fixture y fechas simuladas, nunca autoridad oficial. Bloquear por ámbito; cambiar puntero, emitir auditoría y outbox en una transacción con expectedRevision y clave idempotente.
- [X] T021 [US3] Conectar en `src/pages/admin/DocumentPreparationPage.tsx`, `src/App.tsx` y `src/services/api.ts` original frente al texto, avance de extracción/revisión/índice y decisiones por página; permitir abrir ambas fuentes, corregir, publicar y ver impedimentos reales. Configurar las dos páginas del FUT de bachiller para una primera revisión explícita.
- [X] T022 [US3] Ejecutar en `tests/e2e/catalog.spec.ts` primera instalación, reinicio, importación repetida y lote mixto con el TUPA de 39 943 743 bytes. Verificar P01–P02 y P06–P07: 5/5 originales abribles con huellas del inventario, cero duplicados y estado por archivo después de recargar.

## Fase 4 · Historia 1 · Preguntar y verificar la respuesta (P1)

I3. **Prueba independiente:** con el FUT como única fuente oficial publicada, formular las tres preguntas del quickstart. Poder abrir la página 1, inciso d, desde la afirmación sobre fotografías. Para probar esta historia aisladamente, preparar la fuente con el flujo documental ya validado.

- [X] T023 [P] [US1] Escribir en `server/tests/rag_citations.test.ts` pruebas de contratos de conversaciones, query, citas y original autorizado. Cubrir P03–P05, P11–P12: cita irrelevante, fuente futura/vencida/ajena/no validada/fallida, conflicto, cambio de modelo y fallo de proveedor o buscador.
- [X] T024 [P] [US1] Preparar en `tests/e2e/student_sources.spec.ts` el recorrido de dos citas a 390/1440 px, foco, borrador, desplazamiento, títulos largos y estados vacío/cargando/error; comprobar bytes/huella, página física y texto de la versión que se abrió.
- [X] T025 [US1] Implementar en `server/rag/repository.ts` captura de punteros y generaciones al inicio de la consulta; recuperar únicamente el corpus fijado por la política del servidor: OFFICIAL en INSTITUTIONAL, TEST solo en ISOLATED_TEST de T003. En ambos exigir validación, publicación, cobertura completa y aplicabilidad a ámbito/fecha, usando el mismo buscador y sin bypass para fixtures. Descartar puntuaciones artificiales; distinguir resultado vacío de fallo y restringir recuperación al modelo de embeddings de la generación.
- [X] T026 [US1] Implementar en `server/rag/engine.ts` y `server/gemini.ts` cobertura por parte de la pregunta, mensajes ANSWERED/PARTIAL/NO_EVIDENCE/TECHNICAL_ERROR y respaldo alto/medio/insuficiente. Validar pasaje por afirmación; explicar conflicto y parte pendiente, ofrecer ayuda cuando corresponda y documentar modo extractivo. Un fallo temporal admite reintento y respaldo nulo.
- [X] T027 [US1] Conectar en `server/routes.ts` y `server/db/service.ts` crear/listar/reabrir conversación, query idempotente, consulta de cita y lectura histórica por propietario o personal autorizado. Persistir afirmación, texto exacto, página, offsets, huella, fuente y generación junto con ejecución auditable. Impedir que la petición del estudiante seleccione TEST o lea otro hilo.
- [X] T028 [US1] Implementar en `src/components/common/DocumentViewerModal.tsx` y `src/services/api.ts` visor PDF.js del original autorizado con página física, folio si existe, pasaje y fuente oficial; distinguir historia y borrador. Recuperar foco y mensaje al cerrar o al reintentar una carga fallida.
- [X] T029 [US1] Conectar en `src/pages/student/YachayBotChatPage.tsx`, `src/pages/student/StudentDashboard.tsx` y `src/pages/student/MyQueriesPage.tsx` Inicio, consulta elegida, afirmaciones, fuentes y ayuda ofrecida; conservar borrador y posición en móvil y mostrar respuesta junto a su fuente en escritorio.
- [X] T030 [US1] Ejecutar P03–P05, P11a, P12 y P16 en `FEATURE/quickstart.md` con el FUT real publicado, consulta nueva por caso y proveedor identificado. En P11a acreditar procedencia VERIFIED y vigencia/ámbito aplicables del FUT en la primera consulta; registrar fecha, ámbito, versión, generación y evidencia de revisión. Ejecutar las cinco exclusiones (futura, vencida, sin validar, fallida y otro ámbito) sin necesitar una sucesora, con cero fragmentos inelegibles y oferta de ayuda si no hay evidencia. Registrar completo («Cuatro fotografías tamaño pasaporte», página física 1, inciso d), parcial (precio comercial sin confirmar) e insuficiente (estado individual); verificar visor, fallo/reintento y teclado en ambos tamaños. Este es el punto de aceptación del primer recorrido del FUT; P11b y sustitución/concurrencia con V1/V2 quedan en T034.

## Fase 3 · Segundo tramo · Historia 3 · Continuación del trabajo documental (P1)

I4–I5. **Prueba independiente:** procesar y revisar los tres documentos escaneados/mixtos, comprobar recuperación tras interrupciones y mantener abierta una cita anterior durante una sustitución de versión.

- [X] T031 [US3] Implementar en `server/jobs/ocr.ts` OCR en español fuera del proceso HTTP con Poppler a 300 dpi y Tesseract 5 TSV/hOCR; un proceso OCR concurrente. Normalizar cajas, rotación, encabezados, filas, unidades y notas. Registrar por página OCR_REQUIRED/OCR_RUNNING/EXTRACTED o ERROR y diagnóstico recuperable si faltan herramientas.
- [X] T032 [US3] Conectar en `server/jobs/worker.ts`, `server/routes.ts` y `src/pages/admin/DocumentPreparationPage.tsx` reintentos por página, filtros y corrección auditada de tablas, fechas y montos. Revisar decisiones junto al original y persistir checkpoints antes de tomar la siguiente página; al reindexar una publicada, crear otra generación.
- [x] T033 [US3] CR-002: clasificar los pasajes de las cinco fuentes (300 páginas), conservar originales/OCR e historia humana; habilitar automáticamente pasajes comprobados y excluir dudas localizadas sin bloquear el documento. Acreditar dos preguntas reales por PDF, diez citas abiertas, duda/ausencia/parcialidad y reinicio; no exige revisar humanamente 300 páginas. Ver T047–T052 y change-CR-002.md.
- [X] T034 [US3] Completar en `server/documents/publication.ts` y `server/rag/repository.ts` P10 y P11b para sustitución/reindexación y retiro: invalidación por revisión y lecturas en curso sobre su generación original; preservar históricas con acceso autorizado. Probar que V1 sigue disponible si V2 falla y V1 continúa vigente; hacer vencer V1 durante el procesamiento de V2 y comprobar abstención/ayuda, sin volver a V1 vencida. Bloquear publicación futura y probar dos publicaciones simultáneas (un ganador y 409), reintento idempotente e historia. Usar V1/V2 TEST exclusivamente en ISOLATED_TEST de T003, mediante el mismo recorrido real. P11a de primera versión ya se acredita en T030.
- [X] T035 [US3] Verificar con `server/tests/page_publication.test.ts` y `server/tests/catalog_upload.test.ts` reinicio con V2, misma clave/mismos bytes, conflicto entre administradores, copia ausente, caída antes/después de commit y conservación de citas históricas P08–P11/P17. Registrar esperado/observado en `FEATURE/quickstart.md`.

## Fase 5 · Historia 2 · Atención humana en Mis consultas (P1)

I6. **Prueba independiente:** empezar con una consulta parcial guardada. Usar dos estudiantes y personal de dos áreas para comprobar que un caso llega al hilo correcto y que la nota privada permanece fuera de la vista estudiantil.

- [X] T036 [P] [US2] Escribir en `server/tests/assistance_contract.test.ts` pruebas de contratos de solicitud, lectura/borrado de conversación, mensajes, asignación, derivación y cierre. Incluir doble solicitud, sesión vencida, revocación de permisos, caso sin oficina y nota interna en P13–P14.
- [X] T037 [P] [US2] Escribir en `tests/e2e/assistance.spec.ts` el recorrido estudiante → personal → estudiante y entrada por notificación o enlace de caso antiguo; comprobar que se abre el mensaje correcto tras recarga y nuevo inicio de sesión.
- [X] T038 [US2] Completar la migración de casos históricos en `prisma/migrations/20261208000200_atenciones/migration.sql`: «Un caso abierto por (studentId,conversationId,topicKey)», «areaId nullable para clasificación» y vínculo válido con el estudiante. Conservar el hilo existente o crear uno por caso antiguo sin vínculo, con mapeo único y mensajes públicos proyectados una sola vez.
- [X] T039 [US2] Implementar en `server/db/service.ts` y `server/routes.ts` solicitud explícita e idempotente desde el mensaje; área desconocida queda pendiente de asignación. Bloquear con 409 la eliminación del hilo abierto; después, archivar preservando evidencia. Incluir estado, oficina y respuesta humana en historial.
- [X] T040 [US2] Aplicar alcance de personal a lista/detalle, asignación, derivación, mensaje público, nota interna y cierre en `server/routes.ts`. Proyectar eventos públicos en hilo y notificación con id de origen único y outbox; excluir notas del JSON estudiantil, correo/notificación y contexto RAG. Preservar la bandeja y los permisos por destino.
- [X] T041 [US2] Completar gestión mínima de usuarios, áreas y auditoría de `FEATURE/contracts/api.md` en `server/routes.ts` y `src/pages/admin/AdminUsersPage.tsx`, incluyendo cambios de rol/área efectivos en la siguiente petición y registro consultable por Administración. Comprobar P14 con cuentas de ambos roles y áreas.
- [X] T042 [US2] Conectar en `src/pages/staff/StaffTicketInboxPage.tsx` y `src/pages/staff/StaffTicketDetailPage.tsx` asignación, clasificación autorizada, derivación, respuesta, nota interna y cierre; mostrar al personal la pregunta, fuentes y parte pendiente de la consulta.
- [–] T043 **RETIRADA/SUSTITUIDA POR CR-003; no acreditada como PASS.** [US2] Actualizar `src/App.tsx`, `src/components/common/Sidebar.tsx`, `src/components/common/MobileNav.tsx`, `src/components/common/NotificationPopover.tsx`, `src/pages/student/StudentDashboard.tsx`, `src/pages/student/YachayBotChatPage.tsx`, `src/pages/student/NotificationsPage.tsx` y `src/pages/student/MyQueriesPage.tsx` para solicitar ayuda desde el mensaje, seguir en Mis consultas y redirigir enlaces estudiantiles heredados por titular. Comprobar P13–P14 en navegador y por contrato. Para SC-003/P13 pedir al estudiante «¿Qué información obtuviste del documento y qué te confirmó la oficina?». Registrar su respuesta literal sin sugerirla, runId, participante seudonimizado, evaluador y referencias al pasaje/mensaje público; evaluar las dos atribuciones según la rúbrica de quickstart. Aprobar solo si ambas son correctas y no atribuye al documento lo que estaba pendiente. Una prueba automatizada de navegación no sustituye esta comprobación de comprensión; consolidar evidencia en T046.

## Fase 6 · Aceptación integrada

I7. Registrar resultados al ejecutar cada ensayo.

- [X] T044 Preparar y ejecutar en `server/tests/constitutional_rag.test.ts` el PDF D-DEMO-BACH-001 exactamente como define la constitución (P15), solo en ISOLATED_TEST de T003, pasando por los mismos servicios de carga, revisión, publicación, búsqueda y citas. No cambiar su corpus TEST ni omitir validaciones. Verificar los tres niveles y el rótulo de demostración en catálogo/respuesta/visor; comprobar que el estudiante institucional jamás recupera ni abre esa fuente y que enviar corpus/modo desde el cliente devuelve 422.
- [X] T045 Ejecutar regresión de compilación, tipos, Vitest/Supertest y Playwright sobre PostgreSQL/pgvector en `FEATURE/quickstart.md`; medir p95 del catálogo/estado ≤2 s y progreso visible ≤5 s con conexión sana. Registrar entorno, tiempos separados de OCR/chat y resultados con proveedor real frente a dobles.
- [–] T046 **RETIRADA/SUSTITUIDA POR CR-003; no acreditada como PASS.** Completar la matriz en `FEATURE/quickstart.md` para P01–P17, A1–A17 y SC-001–SC-007: esperado, observado, PASS/FAIL, runId, versión, corpus/huellas, fragmentos, tiempos y cita abierta. Adjuntar evidencia móvil y escritorio; ante fallo, corregir la tarea afectada y repetir el recorrido.

## Dependencias y ejecución en paralelo

| Trabajo | Requisito para empezar | Se puede avanzar en paralelo |
| --- | --- | --- |
| Base, T001–T009 | Materiales y contratos del plan | Tras T001, T002 y T003 usan archivos distintos. T006 depende de T005 y T007 aplica la migración. |
| US3, catálogo y recepción, T010–T022 | Base completada | T010 y T011 cubren contratos diferentes. Integrar después los cambios compartidos en rutas, catálogo y cliente. |
| US1, T023–T030 | Catálogo, recepción y publicación del FUT disponibles | T023 y T024 prueban el contrato y el recorrido visual en archivos distintos. |
| US3, OCR y sustitución, T031–T035 | Primer recorrido del FUT verificado en T030 | Tras T031, preparar el reconocimiento de otros originales mientras el revisor coteja las páginas ya extraídas. Ejecutar el ensayo de publicación concurrente con una fuente TEST aislada. |
| US2, T036–T043 | T030 y permisos de T009 | T036 y T037 son independientes. Se pueden preparar mientras prosigue el OCR; serializar ediciones en rutas compartidas. |
| Aceptación, T044–T046 | Tres historias integradas | Repetir sobre una instalación nueva y conservar la evidencia de la misma revisión antes de cerrar. |

## Estrategia de entrega y trazabilidad

| Entrega | Escenarios funcionales y éxito | Evidencia principal |
| --- | --- | --- |
| I0–I2 · Catálogo y carga | A9, A11, A14, A15; SC-005, SC-007 | P01, P02, P06, P07, P17. Cinco originales guardados y resultado por archivo. |
| I3 · MVP estudiantil | A1–A5, A11; SC-001, SC-002 (exclusiones), SC-004, SC-006 | P03–P05, P11a, P12, P16. La cita abre el FUT vigente y aplicable en su página 1, inciso d. |
| I4–I5 · Cobertura y continuidad documental | A11, A12, A16, A17; SC-002, SC-007 | P08–P10 y P11b. Consultar un anexo revisado y una cita histórica después de publicar una sucesora. |
| I6 · Atención humana | A6–A10, A13; SC-003, SC-005 | P13–P14. Respuesta pública en el hilo de origen y nota interna visible solo al personal autorizado. |
| I7 · Aceptación | A1–A17; SC-001–SC-007 | P01–P17 en quickstart, incluidos los tres ensayos TEST de P15 y su aislamiento. |

**Primer incremento demostrable.** Completar T001–T030. Administración encuentra cinco originales y conoce su estado. Publica el FUT revisado y el estudiante verifica una respuesta, abre la página correspondiente y reconoce cuándo falta evidencia. La cobertura del calendario, estatuto y anexos del TUPA se acredita al ejecutar T031–T035.

## Registro del primer incremento · 08/12/2026

T001–T030 comprobadas y marcadas. T031–T046 permanecen pendientes por el límite de
autorización. El registro de ejecución de [quickstart.md](quickstart.md) distingue
esperado/observado y los escenarios que continúan en tareas posteriores.

| Tareas | Comprobación ejecutada | Evidencia |
| --- | --- | --- |
| T001–T003 | Node 24, npm ci, Prisma, configuración y aislamiento; cuentas y arnés PostgreSQL | README de aplicación, acceptance.json, access_policy.test.ts |
| T004–T009 | Migración nueva/heredada/repetida, claves, sesión/rol y transacción de auditoría/notificación | migration.test.ts, access_policy.test.ts, auth_and_roles.test.ts |
| T010–T016 | Cinco originales PENDING, huellas, reinicio/bootstrap repetido, lote durable, 64 MiB exactos y TUPA íntegro | catalog_upload.test.ts, catalog.spec.ts, runtime.json |
| T017–T022 | Extracción digital, inventario de páginas, revisión explícita FUT, índice y publicación; bloqueo con TUPA incompleto | page_publication.test.ts, catalog.spec.ts, catalog-final.png |
| T023–T027 | Búsqueda/generación reales, afirmación y cita persistidas, P11a, parcial/insuficiente/técnico, aislamiento e idempotencia | rag_citations.test.ts, runtime.json |
| T024, T028–T030 | Cita original p. 1 inciso d, dos citas y retorno con foco/borrador/scroll, reintento, 390/768/1440 px | student_sources.spec.ts, browser-results.json, cita-fut-390.png y cita-fut-1440.png |

Evidencia en `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/first-increment/`
desde la raíz. Resultado final: **32 pruebas de servidor y 5 de navegador aprobadas**;
tipos y compilación correctos. El proveedor ejecutado fue multilingual-e5-base local con
generación EXTRACTIVE explícita. Este cierre no acredita OCR, sustitución V1/V2, atención
humana en el hilo ni aceptación global. Los bloqueos de publicación se probaron sin
aprobar los escenarios de OCR y sucesoras que permanecen en T031–T035.

## Continuación verificada — T031–T035, 2026-12-08

Continuación solicitada «Agregar PDF»: corrección dentro de T015–T021 y T031–T032, con prueba adicional de carga nueva en navegador aislado. No modifica el alcance pendiente de T033 ni inicia T036. Incluye confirmación de recepción, análisis automático, avance persistente, duplicado sin repetir OCR e indexación automática después de revisión humana completa. Evidencia ejecutada en `quickstart.md` y `evidence/automatic-upload/`: calendario nuevo recibido por interfaz, cierre/regreso de 1 a 2 páginas, reinicio y fin 6/6 OCR sin aprobación, duplicado con mismos IDs/hashes. 8 pruebas de servidor, 6 de navegador institucional y 1 de continuación de carga aislada aprobadas; el intento inicial con selector incorrecto se conserva como fallo del guion. No acredita revisión humana del calendario ni su publicación.

Se marcan **T031, T032, T034 y T035**. **T033 continúa abierta**: su extracción, bloqueo y reanudación están comprobados, pero requiere revisión humana integral y una cita positiva de un pasaje revisado del anexo. No se inicia T036. El [balance](second-increment-review.md) y el cierre actualizado de [quickstart](quickstart.md) distinguen resultados esperados de observados.

| Tarea | Evidencia de ejecución |
|---|---|
| T031 | `ocr_pipeline.test.ts`, `final-state.json`: Poppler 300 dpi/Tesseract 5.5.1 spa real, cajas y líneas; 194/96/6 páginas extraídas, ninguna aprobada automáticamente. |
| T032 | `ocr_resume.test.ts`, `ocr_review.spec.ts`, `restart-checkpoint.json`: checkpoints, fencing, fallo y reintento, corrección auditada, filtros persistentes; propuestas del asistente PENDING sin aprobación humana. |
| T033 — parcial | `page_publication.test.ts`: TUPA bloqueado con solo tres páginas; `revision-pendiente.csv`: 298 páginas aún por revisar. `pending_sources.spec.ts`: cuatro preguntas excluyen fuentes pendientes. La cita positiva TUPA/calendario sigue pendiente. |
| T034 | `version_lifecycle.test.ts`, `version-lifecycle.json`: TEST aislado V1/V2, vigencia, sustitución concurrente, lectura en curso, reindexación, retiro y cita histórica intacta tras proceso nuevo. |
| T035 | `catalog_upload.test.ts`, `page_publication.test.ts`, `version_lifecycle.test.ts`: idempotencia, rollback, recibo tras respuesta perdida, copia ausente/restaurada y referencias históricas conservadas. |

Evidencia nueva bajo `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/second-increment/`. Se conservan cinco originales y la publicación del FUT. Las correcciones propuestas por el asistente no se contabilizan como revisión humana. Suite completa 37/37 y dos regresiones nuevas de pertinencia aprobadas; los cambios posteriores del RAG se revalidan en los informes de repetición indicados en quickstart. No se acredita aceptación global ni atención humana integrada.

## CR-002 · Validación y disponibilidad automáticas

- [x] T047 [US3] Actualizar constitución 2.0.0, spec, plan, T033, contratos, modelo y pruebas; preservar versión anterior y registrar regla sustituida.
- [x] T048 [US3] Persistir validación por pasaje con método/versión/actor de sistema, contexto, huella, página, texto y dudas; reutilizar OCR y distinguir historia humana.
- [x] T049 [US3] Probar estructura local y segunda lectura regional en TUPA/calendario; excluir cifras discrepantes y ambigüedades; cache por huella/página/extractor.
- [x] T050 [US3] Encadenar Agregar PDF → extracción → validación → índice automáticamente; disponibilidad parcial, aviso administrativo, deduplicación e historia sin pasos de terminal para el usuario.
- [x] T051 [US1] Recuperar solo pasajes elegibles, distinguir edición/vigencia, citar afirmaciones y avisar dudas; presupuesto local S/ 0 y registro de llamadas externas.
- [x] T052 [US1] Ejecutar diez preguntas/citas reales, tres casos difíciles, reinicio y regresión; tabla por PDF con observado y pendientes. No declara terminado T036–T046.

### Cierre acreditado CR-002 — 2026-12-08

Se completan T033 y T047–T052. [Informe de aceptación](automatic-passages-review.md): 300/300 páginas clasificadas, cinco originales y revisiones históricas intactos, diez respuestas/citas positivas, cuatro casos difíciles y consulta posterior al reinicio. La carga aislada integral pasó desde Agregar PDF, con cierre/regreso de 1 a 2 páginas, 6/6 OCR, validación/índice automáticos, duplicado sin perder avance y consulta positiva del nuevo calendario. Los intentos fallidos y sus correcciones se conservan.

| Tareas | Evidencia observada |
|---|---|
| T047 | Constitución 2.0.0, copia 1.0.0 y change-CR-002.md; contratos/modelo/especificación/plan actualizados. |
| T048–T049 | `final-state.json`, `structure-experiment.json`, `ordered-critical-values.json`; identidad de sistema y lecturas regionales conservadas; originales/OCR/revisiones históricas sin cambios. |
| T050 | `upload-final-browser/browser-results.json` aprobado; `upload/observed.json`, `upload/answer.json`; correcciones de ruta de Windows y seguimiento EXTRACT → VALIDATE. |
| T051–T052, T033 | `browser/results.json`: diez citas; `browser/difficult.json`: cuatro casos; `final-verified-browser/browser-results.json`: 2 aprobados (reinicio separado); `final-order-restart-browser/browser-results.json`: reinicio aprobado. |
| Regresión | `full-suite.json`: 45/45; comprobación final de reglas/validación/reintento `final-order-tests.json`: 6/6. TypeScript y compilación aprobados; advertencia de tamaño de bundle. |

Las evidencias anteriores están en `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/`. T036–T046 siguen sin iniciar; no se declara la aceptación global del proyecto.

## Continuación acreditada T036–T046 · 2026-12-08

El registro anterior es histórico. Se completan **T036–T042, T044 y T045**.
La suite final de servidor pasa **56/56**; tipos y compilación correctos. La regresión
de diez respuestas oficiales abre diez citas, conserva cinco originales y excluye dudas.
El [informe](closure-review.md) y la matriz final de [quickstart](quickstart.md) registran
resultados esperados/observados, fallos iniciales, correcciones, cuentas, tiempos y capturas.

| Tarea | Evidencia acreditada |
|---|---|
| T036 | `assistance_contract.test.ts`: solicitud concurrente única, sesión vencida, clasificación/asignación/derivación/cierre, 409 al borrar hilo abierto, permisos revocados, nota excluida de RAG y mensajes públicos idempotentes. |
| T037 | `assistance.spec.ts`: estudiante → oficina → estudiante, notificación, Mis consultas, enlaces antiguos y nuevo inicio; `closure.spec.ts` repite después de reiniciar. |
| T038 | `assistance_migration.test.ts`: casos heredados con/sin vínculo, propietario correcto, proyección pública única e integridad tras repetir migración. Migraciones 00200 y 00210 aplicadas. |
| T039–T040 | Servicios/rutas en `server/assistance/`, integrados en `server/routes.ts`: recibos, revisión, outbox y eventos públicos. Contratos con dos estudiantes/dos áreas, notas privadas y cierre aprobados. |
| T041 | `admin_access.spec.ts` y `closure_admin_staff.spec.ts`: crear/editar usuario, cambiar área/estado, crear/desactivar área y consultar auditoría; contrato de revocación inmediata. |
| T042 | Asignación, nota, derivación, respuesta, original p. 4 y cierre desde interfaz; respuesta preservada al estudiante. `evidence/assistance/` y `evidence/closure/area-close.json`. |
| T043 — parcial | Navegación y permisos comprobados. Intento 01 conservado en `comprehension.json`. En el intento 02 el participante confirma acceso a la consulta cerrada, pero sus dos frases terminan en «…»: 0/2 criterios acreditados, FAIL_INCOMPLETE_RESPONSE. `comprehension-attempt-02.json` conserva respuesta literal y justificación por criterio. Casilla abierta hasta acreditar comprensión. |
| T044 | `constitutional_rag.test.ts`: D-DEMO-BACH-001 ingestado/publicado por el flujo real, 3/3 respuestas, SHA original, etiquetas TEST y exclusión OFFICIAL; `constitutional_viewer.spec.ts` abre original y aviso de demostración. |
| T045 | `closure/final-server-suite.json` 56/56; diez citas, casos difíciles, catálogo, móvil/escritorio, nuevo calendario OCR y regreso tras reinicio; p95 catálogo 1713.74 ms/estado 814.60 ms; costo S/ 0. |
| T046 — parcial | Matriz P01–P17/A1–A17/SC-001–SC-007 consolidada y actualizada con intento P13-02, acceso confirmado y 0/2 por respuesta incompleta. SC-003 no aprobado impide declarar aceptación integral; casilla abierta. |

**Balance histórico anterior a CR-003:** 50 de 52 tareas acreditadas; entonces T043/T046
dependían de P13. Este pendiente queda retirado/sustituido por el cambio aprobado, sin
alterar los resultados anteriores. El balance vigente figura a continuación.

## CR-003 · Consulta documental exclusivamente

T036–T042 acreditan un alcance histórico retirado; sus registros no se borran.
T043 (comprensión de oficina) se retira y T046 (aceptación del alcance anterior) se sustituye
por T055. Sus intentos P13 no cambian de resultado. Hay 55 identificadores: 50 acreditaciones
históricas, 2 retiradas/sustituidas y 3 tareas del cambio; no se presenta como 52/52 aprobado.

- [X] T053 Actualizar constitución 3.0.0 y artefactos CR-003; preservar versiones y evidencia del alcance anterior, retirar P13/SC-003 sin simular aprobación.
- [X] T054 Retirar atención/trámites de navegación y chat; bloquear mutaciones heredadas por servidor, mantener historial/citas y dos perfiles operativos, consultante y administrador.
- [X] T055 Verificar consultas completas/parciales/insuficientes, diez citas de los cinco PDF, acceso privado, interfaz móvil/escritorio, originales y casos históricos intactos; registrar aceptación local del nuevo alcance y mantener despliegue público separado.


### Acreditación CR-003 · 2026-12-11

T053, T054 y T055 verificadas. Evidencia: `evidence/query-only/` y `closure-review.md`.
Servidor 54/54 aplicables + 1/1 de instalación mínima; 6 contratos retirados omitidos.
Navegador 6/6 y 2/2 repetidas tras reinicio. Diez respuestas/citas reales, cinco originales
intactos, historial preservado, S/ 0. Tipos y compilación aprobados.
**Total real: 55 IDs únicos, 53 acreditados, 2 retirados/sustituidos, 0 pendientes del
alcance vigente.** La aceptación local se cierra; Cloudflare queda separado y no verificado.

Actualización posterior de despliegue (2026-12-11): acceso público temporal mediante
Cloudflare Tunnel comprobado, 3/3 pruebas públicas tras reiniciar producción y separar
credenciales administrativas. S/ 0; datos y procesamiento permanecen locales. No modifica
el conteo de tareas de esta funcionalidad. Véase `deployment-review.md`.

## CR-004: avisos claros y cerrables
- [X] T056 Documentar N01–N05 y el plan de avisos en change-CR-004.md y artefactos relacionados.
- [X] T057 Implementar un contenedor global accesible y mensajes según resultado real de documentos, acceso e historial/chat, sin avisos repetidos por sondeo.
- [X] T058 Verificar lote mixto, error/éxito de guardado, cierre con X, chat técnico/parcial, móvil/escritorio, consulta real FUT y compilación; registrar dobles frente a resultados reales.

### Acreditación CR-004
T056–T058 verificadas: tipos/compilación y 5/5 pruebas de navegador. Evidencia: APP/evidence/action-notices/README.md. Total actualizado: 58 IDs, 56 acreditados y 2 retirados/sustituidos; cero pendientes del alcance registrado. Los balances anteriores son históricos.

## CR-006: respuestas centradas en la pregunta
- [X] T059 Seleccionar oraciones completas pertinentes, conservar condiciones, tablas y citas exactas; retirar texto técnico repetido. Verificar regresión y documentar preguntas para estudiantes. Acreditación: change-CR-006.md; 6 pruebas de relevancia, 6 de RAG/citas, 10 consultas de recuperación/composición, tipos, compilación y 1 prueba real de navegador con cita FUT.

## CR-007: consultas del currículo aportado
- [X] T060 Respetar serie/semestre numérico en recuperación y composición, identificar tabla dudosa y verificar la pregunta exacta con apertura del original. Evidencia en change-CR-007.md.
- [ ] T061 Resolver y contrastar tablas de páginas 26–27 para contar asignaturas por semestre; corregir falsos conflictos en preguntas del currículo y acreditar respuestas positivas.

- [X] T062 Acreditar conteo estructurado de la serie 100 con dos lecturas, 3 consultas reales y apertura de cita multipágina. Subtarea de T061; T061 permanece abierta para otros campos y falsos conflictos.
