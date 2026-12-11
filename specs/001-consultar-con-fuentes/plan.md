> **Organización modular:** esta carpeta es propietaria del chat, recuperación y citas. Los apartados transversales del documento original conservan contexto; el [índice de funcionalidades](../README.md) define la propiedad actual. No reactivar alcance retirado por CR-003.

> **Alcance vigente CR-003 · 2026-12-11 · constitución 3.0.0.** YachayBot responde preguntas
> sobre PDFs oficiales para estudiantes y personas externas con cuenta. Se retiran atención
> de oficinas, tickets, derivaciones y la prueba humana P13/SC-003. Los apartados anteriores
> relativos a esas funciones se conservan como historia, no como obligaciones vigentes.
> Validación automática, citas, originales, permisos y presupuesto de CR-002 se conservan.
> Regla y aceptación actuales: [change-CR-003.md](history/cambios/change-CR-003.md). Evidencia previa intacta.

# Plan de implementación: YachayBot UNSCH, consultar con fuentes

> **Regla vigente CR-002 (2026-12-08), constitución 2.0.0.** La habilitación se decide por
> pasaje validado automáticamente; no requiere aprobación ni publicación humana por página.
> Los apartados previos que exigen todas las páginas aprobadas/publicación manual describen
> el diseño sustituido y se conservan como trazabilidad. La revisión humana histórica no se
> modifica. Consulta de edición identificada y consulta de regla vigente tienen filtros distintos.
> Implementación/aceptación del cambio: [change-CR-002.md](history/cambios/change-CR-002.md).


**Funcionalidad / rama lógica**: `001-consultar-con-fuentes` | **Fecha**: 2026-12-08
**Especificación**: [spec.md](spec.md) | **Constitución**: [2.0.0](../../.specify/memory/constitution.md)
**Estado**: T001–T035 y cambio aprobado CR-002 en ejecución/aceptación; consultar `tasks.md` y el informe CR-002 para distinguir trabajo verificado de pendiente.

La carpeta no tiene repositorio Git detectado. Spec Kit resolvió la funcionalidad con
`SPECIFY_FEATURE=001-consultar-con-fuentes`; no se creó ni se afirma una rama Git real.

## Resumen

Recorrido vigente: Administración → original guardado → extracción → validación automática
de pasajes → índice consultable → pregunta del estudiante → apertura de la página exacta. Incorporar automáticamente los
cinco originales de `docs/fuentes-oficiales-unsch`, sin importar sus copias repetidas.
Guardar el archivo no equivale a habilitar evidencia. Los escaneos permanecen visibles para
Administración durante el análisis. Los pasajes comprobados se habilitan automáticamente;
los dudosos quedan localizados y excluidos de afirmaciones concluyentes. La revisión humana
es opcional y conserva su identidad histórica; no bloquea los demás pasajes.

Mantener React, Express, Prisma y recuperación híbrida; añadir almacenamiento inmutable,
trabajos persistentes por página, revisión documental, índices por generación y publicación
atómica. El primer recorrido completo utilizará el FUT de bachiller. Su respuesta de
aceptación será «Cuatro fotografías tamaño pasaporte», citando página física 1, inciso d.
Después se extiende al OCR completo y a la continuidad de atención humana en «Mis consultas».

## Contexto técnico

| Aspecto | Decisión y alcance |
| --- | --- |
| Lenguaje y ejecución | TypeScript; Node 24 (host observado: 24.22.1). Mantener versiones fijadas en lockfile al implementar y verificar compatibilidad antes de instalar. |
| Aplicación | React 19, Vite, Express 4, Prisma 6.4.1, Zod, Multer, `pdf-parse` 2.x y cliente Gemini existentes. Sin reescritura de framework. |
| Persistencia | PostgreSQL con pgvector como entorno de integración y aceptación; archivos en volumen durable configurable. PGlite actual puede mantenerse para desarrollo/pruebas compatibles, pero no acredita por sí solo la aceptación sobre PostgreSQL. |
| PDF y OCR | Adaptar `pdf-parse` por página; Poppler para rasterizar a 300 dpi; Tesseract 5 con idioma español y salida TSV/hOCR para texto y coordenadas. OCR es proceso hijo fuera del bucle HTTP. PDF.js para mostrar el original en la página física solicitada. |
| Generación | Mantener adaptador Gemini configurable. Registrar modelo de embeddings y generación; verificar disponibilidad al ejecutar, sin asumir que los nombres predeterminados funcionan. Sin vectores locales mezclados con embeddings del proveedor. |
| Pruebas | Vitest y Supertest existentes; añadir recorridos de navegador con Playwright, integración contra PostgreSQL y ensayos RAG reales separados de pruebas con dobles. |
| Plataforma | Desarrollo Windows actual; instalación reproducible con Node, PostgreSQL/pgvector, Poppler y Tesseract. Rutas a binarios configurables; invocar sin composición de comandos de shell. |
| Escala inicial | 5 originales únicos, 300 páginas físicas en total, 66 332 270 bytes. Dos FUT digitales; TUPA mixto, estatuto y calendario escaneados. Tres roles y una instalación académica. |
| Límites propuestos | 64 MiB = 67 108 864 bytes por archivo; lote de hasta 10 archivos, 2 transferencias concurrentes; 1 proceso OCR concurrente inicialmente. Estos límites son decisiones de diseño, no mediciones. |
| Objetivos de respuesta | Recepción no espera OCR ni embeddings. Catálogo/estado p95 ≤ 2 s en entorno local de aceptación; reflejar progreso en ≤ 5 s mediante sondeo sin solapar peticiones. Medir chat y OCR separadamente, sin prometer duración del TUPA. |
| Persistencia ante fallos | Original y estados sobreviven reinicios; reintentos idempotentes; arrendamiento de trabajos 60 s, latido cada 15 s y recuperación de trabajos vencidos. Los tiempos son valores iniciales configurables. |

## Comprobación de la constitución

Puerta previa a investigación: los seis principios son requisitos del diseño. Las brechas
del prototipo no se aceptan como excepciones. Puerta posterior al diseño: los artefactos
siguientes cubren los seis principios; esto no equivale a haber aprobado pruebas de ejecución.

| Principio | Respuesta del diseño | Evidencia de aceptación |
| --- | --- | --- |
| I. Fuentes verificables | Procedencia validada, elegibilidad por ámbito/fecha, página física, original y revisión de índice inmutables, cita por afirmación. | P01, P03, P09–P11 de quickstart. |
| II. Parcialidad y ayuda | Respuesta por partes, precio comercial sin confirmar, abstención y fallo técnico diferenciados; demo solo en corpus de ensayo. | P04, P05, P12, P15. |
| III. Mis consultas | Caso relacionado al hilo; respuesta humana y estado en el mismo recorrido; migración de enlaces antiguos. | P13. |
| IV. Permisos | Comprobación de titularidad/área en cada ruta; originales de borradores solo para Administración; notas excluidas del RAG. | P14. |
| V. Consultar y verificar | Fuente junto al chat, retorno móvil y foco; pantallas documentadas por rol. | P03, P16. |
| VI. Calidad | Investigación, decisiones, contratos y ensayos repetibles con esperado/observado separados. | P01–P17 y registro de ejecución. |

No hay excepciones constitucionales propuestas ni decisiones de diseño sin resolver.
La validación de vigencia por Administración y la instalación del OCR son pasos de ejecución
con reglas definidas; no autorizan publicar fuentes sin revisar.

La política de instalación definida en `data-model.md` impone OFFICIAL en el portal
institucional. Solo el arnés aislado de T003 puede arrancar ISOLATED_TEST con corpus TEST,
base, almacenamiento y cuentas propios. Utiliza los mismos servicios de carga, revisión,
publicación, búsqueda y citas para P10/P11b/P15; nunca transforma fixtures en normativa.
El estudiante no elige corpus o modo mediante su petición. Así se verifican los ensayos
constitucionales sin exponer material ficticio en el portal institucional.

## Estructura del proyecto

### Documentación de esta funcionalidad

```text
specs/001-consultar-con-fuentes/
  spec.md                         # existente, conservada
  plan.md                         # este plan e incrementos
  research.md                     # inspección, decisiones y alternativas
  data-model.md                   # entidades e invariantes
  source-inventory.json           # inventario de diseño; no ejecuta una importación
  user-flows.md                   # pantallas y estados por rol
  contracts/api.md                # interfaz propuesta y autorización
  quickstart.md                   # preparación y aceptación esperada/observada
  tasks.md                        # futuro: lo genera $speckit-tasks
```

### Código y fuentes

Prefijo `APP` en este documento: `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/`.
Los archivos nuevos indicados abajo son destinos propuestos, no creados en esta etapa.

```text
docs/fuentes-oficiales-unsch/       # originales e inventario existentes
APP/
  server.ts                       # arranque, autorización y readiness reales
  prisma/schema.prisma            # ampliar; migraciones incrementales
  prisma/seed.ts                   # separar demo de catálogo institucional
  server/documents/               # nuevo: recepción, bootstrap, revisión y publicación
  server/jobs/                    # nuevo: cola persistente y coordinación de trabajadores
  server/rag/                     # extracción por página, snapshots y recuperación
  server/auth/                    # reutilizar y completar políticas por recurso
  server/routes.ts                # conectar contratos; delegar lógica a servicios
  src/pages/admin/                # carga múltiple, detalle, revisión y publicación
  src/pages/student/              # consulta única, citas y atención humana
  src/pages/staff/                # bandeja y respuesta a la consulta
  src/components/common/          # visor original con PDF.js
  server/tests/                   # integración y contratos
  tests/e2e/                      # nuevo: recorridos por rol
```

Decisión estructural: monolito modular con trabajos persistidos en la misma base de datos.
El coordinador corre con la aplicación y delega extracción/OCR a procesos limitados;
no se necesita Redis ni un segundo servicio desplegable para esta escala. No ejecutar
varios procesos abriendo el mismo directorio PGlite; usar PostgreSQL para esa topología.

## Recorrido técnico prioritario

1. **Arranque y catálogo.** Resolver la ruta de fuentes desde la raíz configurada, no desde
   un directorio de trabajo accidental. Leer un manifiesto de exactamente cinco entradas,
   verificar SHA-256, copiar los originales al volumen administrado y registrar por entrada
   documento, versión, procedencia PENDING, publicación DRAFT y recepción. PENDING es el
   único valor inicial compartido con inventario/modelo/DTO; revisión pendiente no rechaza
   un PDF válido. T014 implementa sources:verify y sources:bootstrap, incluida comprobación
   --stored de registros y bytes guardados; reimportar conserva IDs y estados sin duplicar.
   Terminar ese registro antes de declarar
   catálogo listo; OCR continúa en segundo plano. Un error individual deja un diagnóstico
   persistente y no impide ver los otros archivos. No recorrer todos los PDF de la carpeta
   como documentos independientes. No volver a sembrar ni borrar documentos del usuario.
2. **Carga.** «Subir PDF» crea documentos; «Subir nueva versión» selecciona documento destino
   por archivo. Ambas admiten selección múltiple, con metadatos individuales y solicitudes
   separadas. El lote conserva cada resultado incluso si otro archivo falla. Sustituir el
   textarea obligatorio por selector; una corrección de OCR es edición auditada del derivado,
   no una sustitución del original por texto pegado.
3. **Recepción durable.** Transferir a temporal en disco, validar tamaño real, firma y apertura
   del PDF, calcular huella y mover al almacén inmutable. Confirmar «Recibido» únicamente
   tras archivo durable y transacción de versión, resultado de lote y trabajo. Limitar también
   proxy y tiempo de transferencia si existen; límite multipart de petición 65 MiB para dar
   margen al archivo de 64 MiB. JSON de metadatos no hereda un límite de 64 MiB.
4. **Preparación.** Crear todas las páginas 1..N, extraer y detectar cobertura insuficiente
   por página; ejecutar OCR cuando falta texto o hay zonas de imagen relevantes no cubiertas.
   No basta una suma de caracteres por documento. Guardar resultados por página, revisar
   contra original y construir una generación de índice candidata completa.
5. **Revisión y publicación.** Registrar procedencia, ámbito, vigencia, responsable y aceptación
   del texto. En tablas preservar encabezado, fila, columna, unidad y notas; fechas, montos
   y requisitos se cotejan visualmente. Requerir todas las páginas resueltas y el índice
   completo; una portada o página vacía puede marcarse no sustantiva con motivo auditado.
   La versión no se publica automáticamente al terminar OCR. La acción «Publicar» verifica
   las condiciones nuevamente en servidor y cambia el puntero en una transacción.
6. **Consulta institucional.** Recuperar exclusivamente evidencia oficial validada, publicada, completa,
   vigente y de ámbito aplicable. Capturar versión e índice utilizados al empezar cada
   consulta. Generar afirmaciones con pasajes de respaldo; no adjuntar fuentes por cercanía
   temática. Abrir el PDF original de esa versión en su página física y mostrar el inciso.

### Actualización y recuperación

La candidata no modifica ni borra los fragmentos publicados. Mientras se prepara, la versión
anterior sirve consultas si sigue vigente. Publicar la sucesora reemplaza atómicamente el
puntero para consultas iniciadas después del commit. Una petición ya iniciada termina con
el snapshot que capturó. Citas anteriores conservan archivo, texto revisado y generación de
índice. Reindexar también crea una nueva generación sin borrar la anterior.

Versiones futuras permanecen preparadas y requieren activación aplicable; no desactivan
anticipadamente la vigente. Si esta vence antes, la recuperación no la utiliza: se explica
la falta de evidencia vigente y se ofrece ayuda en la conversación. Ante publicaciones
simultáneas, el bloqueo y control de revisión producen un único ganador y conflicto 409.

## Orden de incrementos

| Incremento | Resultado entregable y reutilización | Verificación y dependencia |
| --- | --- | --- |
| I0. Base y contratos | Migraciones incrementales, storage durable, políticas de rol, DTO común; conservar modelos y sesiones existentes. Separar datos demo. | DB/readiness, migración sin pérdida, contratos y denegaciones. Base de todos. |
| I1. Cinco originales persistentes | Manifiesto, bootstrap idempotente, catálogo y apertura del original/fuente oficial aunque OCR esté pendiente. Reutilizar listado admin. | P01–P02; reinicio y doble importación no duplican. Depende I0. |
| I2. Subir y confirmar | Selector múltiple, nuevos documentos/versiones, 64 MiB, disco temporal, lotes, estados persistentes y reintentos. Reutilizar FormData/Multer y abandonar publicación automática. | P06–P08, P17, TUPA íntegro y lote mixto. Depende I1. |
| I3. Primer recorrido real | Extracción y revisión de las 2 páginas del FUT, índice candidato, publicación explícita, búsqueda filtrada, afirmaciones y visor exacto. Reutilizar engine/gemini y chat. | P03–P05, P11a, P12, P16 en T030: primera versión vigente/aplicable y cinco exclusiones, sin sucesora. La respuesta sobre fotos es puerta de salida, no se codifica como respuesta fija. Depende I2. |
| I4. OCR y revisión completa | Cola por página, OCR español, tablas, fechas y montos; 194/194 páginas del TUPA resueltas, 96/96 estatuto y 6/6 calendario. | P08–P09, fallos/reinicio/OCR ausente, revisión crítica y consulta de una página del anexo. Depende I3. |
| I5. Sustitución sin interrupción | Snapshots inmutables, publicación atómica, vigencia, concurrencia y reindexación sin borrar historia. Diseñado en I0, integrado aquí. | P10 y P11b en T034/T035: V1/V2, fallo/caducidad durante cambio, publicaciones simultáneas y cita histórica tras reinicio. Depende I3; repetir con OCR después de I4. |
| I6. Atención en Mis consultas | Vincular Ticket a Conversation y asunto, proyección de respuestas públicas, notas privadas, bandeja y derivación; enlaces heredados. | P13–P14; T043 registra respuesta literal del estudiante y evaluación 2/2 de qué aportó el documento y qué confirmó la oficina (SC-003). Depende I3 y políticas I0; validar junto con I5. |
| I7. Aceptación integrada | Repetir instalación nueva, cinco originales, carga, publicación, tres niveles de respaldo y tres roles; métricas y evidencias. | P01–P17, A1–A17, SC-001–SC-007; corregir fallos antes de declarar terminado. Depende I4–I6. |

Los nombres de incrementos no son tareas ejecutadas. `$speckit-tasks` debe descomponerlos
en cambios y pruebas conservando dependencias y las puertas de aceptación.

## Seguimiento de complejidad y límites

No se proponen violaciones a la constitución. Se justifican los estados por página y los
snapshots por los 194 folios mixtos y las citas históricas, respectivamente. Se evita una
infraestructura distribuida mientras una cola en PostgreSQL y un trabajador limitado basten.
La revisión completa de 300 páginas es trabajo real; no se sustituye por un contador de OCR.

La investigación confirmó archivos y brechas estáticas. No se arrancó la aplicación, no se
importó un corpus en su base de datos, no se ejecutó OCR ni se aprobaron pruebas funcionales.
Las versiones de dependencias, modelos accesibles, rendimiento y completitud de OCR se
verificarán en implementación. La documentación enumera esos pasos con resultado observado
«No ejecutado», sin presentarlos como funciones ya disponibles.

## CR-004: avisos de acciones
Requisitos N01–N05, plan y verificación en [change-CR-004.md](history/cambios/change-CR-004.md). No cambia el esquema persistente ni la elegibilidad de las fuentes.

## Excepción CR-005
Véase [change-CR-005.md](history/cambios/change-CR-005.md): aceptación administrativa explícita del original de 138 páginas con enlace referencial advertido, sin afirmar procedencia comprobada ni vigencia actual. La validación de contenido sigue siendo obligatoria.

## CR-006: respuesta pertinente y breve
Aplicar [CR-006](history/cambios/change-CR-006.md): selección local de oraciones y fragmentos pertinentes, citas textuales intactas y condiciones conservadas. Sin nuevos servicios de pago ni cambios de esquema.
