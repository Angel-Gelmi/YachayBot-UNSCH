# Tareas: Documentos y versiones

IDs y estados conservados del registro anterior. No se han repetido pruebas por reorganizar documentos. `[X]`/`[x]`: acreditada históricamente; `[ ]`: pendiente; `[–]`: retirada, no aprobada. Los cambios CR prevalecen sobre instrucciones históricas sustituidas.

**Dependencias:** 003 procesa y valida lo recibido; 001 usa versiones elegibles; 004 restringe acciones administrativas.

Los archivos de aplicación se resuelven desde `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/`. Las referencias `specs/...` se resuelven desde la raíz.

## Tareas asignadas

- [X] T010 [P] [US3] Escribir en `server/tests/catalog_upload.test.ts` pruebas P01, P02, P06, P07 y P17 para catálogo, originales, lote y recepción: cinco entradas, huellas, reintento concurrente, 64 MiB exactos, exceso 413, archivo inválido, interrupción y disco lleno.

- [X] T011 [P] [US3] Escribir en `server/tests/page_publication.test.ts` las pruebas de contrato de detalle de versión/páginas, metadatos, revisión, reproceso, publicación y retiro. Cubrir P08–P11, revisión obsoleta, página pendiente, misma clave y dos administradores.

- [X] T012 [US3] Implementar en `server/documents/storage.ts` almacenamiento fuera del directorio público: temporal en disco, límite durante transferencia, firma/apertura del PDF, SHA-256, sincronización y renombrado durable; reconciliar huérfanos y `STORAGE_MISSING` tras caída sin eliminar originales referenciados.

- [X] T013 [US3] Implementar en `server/documents/receive.ts` el alta durable de lote/item/versión/trabajo. Máximo 10 filas, metadatos por archivo y claves por actor; confirmar RECEIVED tras archivo y commit. Gestionar `WAITING → UPLOADING → RECEIVED, DUPLICATE o REJECTED`, INTERRUPTED, 200 para duplicado compatible y 409 para contenido o destino incompatible; recuperar el lote aunque otro elemento falle.

- [X] T014 [US3] Implementar en `server/documents/bootstrap.ts` y `server.ts` la importación de las cinco entradas de `specs/001-consultar-con-fuentes/source-inventory.json` desde `docs/fuentes-oficiales-unsch/` de la raíz. Crear `scripts/sources.ts` y las entradas `sources:verify` y `sources:bootstrap` en `package.json`, reutilizando el mismo servicio del arranque. `sources:verify` valida manifiesto, enum compartido PENDING, tamaño, SHA-256 y páginas de los cinco archivos sin escribir; `sources:verify -- --stored` comprueba además registros y bytes guardados. `sources:bootstrap` registra recepción por entrada antes de readiness, crea procedencia PENDING, publicación DRAFT y preparación QUEUED, sin exigir VERIFIED para recibir. Reutilizar la versión existente sin restablecer estados. Cada comando informa por entrada y sale con código no cero ante discrepancias. Comprobar en P01–P02/T022 que existen cinco originales guardados con huellas correctas; repetir comando y reiniciar conserva IDs, una sola versión y un solo blob por huella, también con copia renombrada. No declarar disponible para chat hasta revisar procedencia, ámbito, vigencia y publicar. Distinguir en `/api/health` proceso vivo, BD/almacenamiento disponibles, estado del catálogo y capacidad OCR.

- [X] T015 [US3] Conectar en `server/routes.ts` catálogo admin paginado, crear/consultar lotes y recibir un PDF por fila con multipart de 65 MiB y archivo máximo de 67 108 864 bytes. Conservar el alias individual con el mismo servicio y adaptar las rutas antiguas de estado a la revisión obligatoria. Retirar acceso estático amplio en `server.ts`; servir metadatos y original exacto por versión con autorización, ETag y Range 206/416.

- [X] T016 [US3] Implementar en `src/services/api.ts` y `src/pages/admin/AdminDocumentsPage.tsx` selección múltiple, nueva versión con destino por fila, dos transferencias simultáneas, reintento y reconstrucción del lote desde su URL. Mostrar fecha, responsable, fuente, versión, original guardado y disponibilidad; sondear sin solapar cada 3 s con actividad, backoff máximo 15 s y reanudación al recuperar foco.

- [X] T018 [US3] Implementar en `server/documents/review.ts` y `server/routes.ts` detalle de preparación, lista/detalle de páginas, edición de metadatos y revisión por generación con expectedRevision. Guardar texto original y corregido, folio físico/impreso, responsable, motivos y estados «PENDING → APPROVED o NON_SUBSTANTIVE_WITH_REASON»; el rechazo mantiene pendiente. Verificar autoridad, URL oficial, trámite, ámbito, vigencia y modificatorias.

- [X] T020 [US3] Implementar en `server/documents/publication.ts` y `server/routes.ts` publicación explícita y retiro. Aplicar la política de instalación de `specs/001-consultar-con-fuentes/data-model.md`: únicamente OFFICIAL en INSTITUTIONAL; TEST solo en ISOLATED_TEST acreditado por T003, sin vías alternativas de publicación. Exigir provenanceStatus VERIFIED (enum PENDING/VERIFIED/REJECTED), original íntegro, vigencia explícita o motivación validada de continuidad sin fin, ámbito y generación READY de la versión con todas las páginas resueltas. En TEST la revisión acredita la fixture y fechas simuladas, nunca autoridad oficial. Bloquear por ámbito; cambiar puntero, emitir auditoría y outbox en una transacción con expectedRevision y clave idempotente.

- [X] T021 [US3] Conectar en `src/pages/admin/DocumentPreparationPage.tsx`, `src/App.tsx` y `src/services/api.ts` original frente al texto, avance de extracción/revisión/índice y decisiones por página; permitir abrir ambas fuentes, corregir, publicar y ver impedimentos reales. Configurar las dos páginas del FUT de bachiller para una primera revisión explícita.

- [X] T022 [US3] Ejecutar en `tests/e2e/catalog.spec.ts` primera instalación, reinicio, importación repetida y lote mixto con el TUPA de 39 943 743 bytes. Verificar P01–P02 y P06–P07: 5/5 originales abribles con huellas del inventario, cero duplicados y estado por archivo después de recargar.

- [X] T034 [US3] Completar en `server/documents/publication.ts` y `server/rag/repository.ts` P10 y P11b para sustitución/reindexación y retiro: invalidación por revisión y lecturas en curso sobre su generación original; preservar históricas con acceso autorizado. Probar que V1 sigue disponible si V2 falla y V1 continúa vigente; hacer vencer V1 durante el procesamiento de V2 y comprobar abstención/ayuda, sin volver a V1 vencida. Bloquear publicación futura y probar dos publicaciones simultáneas (un ganador y 409), reintento idempotente e historia. Usar V1/V2 TEST exclusivamente en ISOLATED_TEST de T003, mediante el mismo recorrido real. P11a de primera versión ya se acredita en T030.

- [X] T035 [US3] Verificar con `server/tests/page_publication.test.ts` y `server/tests/catalog_upload.test.ts` reinicio con V2, misma clave/mismos bytes, conflicto entre administradores, copia ausente, caída antes/después de commit y conservación de citas históricas P08–P11/P17. Registrar esperado/observado en `specs/001-consultar-con-fuentes/quickstart.md`.

## Historial y evidencia
[Registro anterior íntegro](../001-consultar-con-fuentes/history/pre-organizacion-modular/tasks.md). [Informes y reglas compartidas](../README.md#documentos-compartidos). Las tareas completadas no se reabren por esta reorganización.
