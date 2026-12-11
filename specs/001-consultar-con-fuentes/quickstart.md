> **Alcance vigente CR-003 · 2026-12-11 · constitución 3.0.0.** YachayBot responde preguntas
> sobre PDFs oficiales para estudiantes y personas externas con cuenta. Se retiran atención
> de oficinas, tickets, derivaciones y la prueba humana P13/SC-003. Los apartados anteriores
> relativos a esas funciones se conservan como historia, no como obligaciones vigentes.
> Validación automática, citas, originales, permisos y presupuesto de CR-002 se conservan.
> Regla y aceptación actuales: [change-CR-003.md](history/cambios/change-CR-003.md). Evidencia previa intacta.

## Aceptación vigente CR-003 · 2026-12-11

**PASS local**: consultar documentos, verificar fuentes y conservar el historial. Se
mantienen únicamente los recorridos de consultante/administrador. No ejecutar pasos de
oficina descritos en los ensayos históricos de este archivo. P13 no se solicita ni se aprueba.
La matriz vigente, resultados observados y evidencias están en [closure-review.md](history/informes/closure-review.md).

Reproducción desde la aplicación (servidor local iniciado):

```powershell
npm.cmd run sources:verify -- --stored
npm.cmd test
npm.cmd run lint
npm.cmd run build
$env:AUTO_PASSAGES_ACCEPTANCE='1'
$env:CORPUS_EVIDENCE_DIR='evidence/query-only/corpus'
$env:EVIDENCE_DIR='evidence/query-only/browser'
npx.cmd playwright test tests/e2e/query_only.spec.ts tests/e2e/automatic_passages.spec.ts tests/e2e/student_sources.spec.ts
```

Para la cuenta de pruebas, configurar `LOCAL_ACCOUNT_PASSWORD` según el entorno local.
Las preguntas de aceptación permanecen en `tests/e2e/auto_cases.ts`, fuera del chatbot.
`server/tests/fixtures/` conserva actores adicionales para aislamiento y privacidad; no
son los usuarios que crea `accounts:local` en una instalación nueva.

## Procedimientos y ensayos anteriores conservados

Los criterios documentales siguen vigentes según CR-002/CR-003. Los apartados de atención,
personal, notificaciones y comprensión de oficina siguientes son exclusivamente históricos.

# Guía de validación del plan

> **Regla vigente CR-002 (2026-12-08), constitución 2.0.0.** La habilitación se decide por
> pasaje validado automáticamente; no requiere aprobación ni publicación humana por página.
> Los apartados previos que exigen todas las páginas aprobadas/publicación manual describen
> el diseño sustituido y se conservan como trazabilidad. La revisión humana histórica no se
> modifica. Consulta de edición identificada y consulta de regla vigente tienen filtros distintos.
> Implementación/aceptación del cambio: [change-CR-002.md](history/cambios/change-CR-002.md).

> **Recorrido actual CR-002:** Agregar PDF → PDF recibido → extracción/OCR por página →
> contraste de pasajes → índice local → Disponible en el chat. Las dudas se muestran
> con página, motivo y original; no requieren aprobación para usar los demás pasajes.
> El balance actual y las pruebas observadas están en
> [automatic-passages-review.md](history/informes/automatic-passages-review.md). Los cierres de incrementos
> anteriores que aparecen más abajo son registros históricos, no instrucciones de
> aprobación obligatoria vigentes.


**Estado actualizado, 08/12/2026:** primer incremento implementado. La matriz original de
planificación se conserva como antecedente; los resultados ejecutados y sus límites se
registran al final de este documento. Una expectativa no equivale a un resultado observado.

## Preparar un entorno aislado

1. Usar Node 24 y dependencias del lockfile verificadas, PostgreSQL con extensión pgvector,
   volumen durable para originales y Poppler/Tesseract 5 con idioma `spa`. Registrar versiones
   exactas y configuración. No reutilizar la base con datos personales para estos ensayos.
2. Crear una base nueva de aceptación por ejecución, usando un nombre único, y configurar
   `DATABASE_URL` sin mostrar sus credenciales en logs. La ruta `.pgdata` actual no se borra
   ni se reconstruye. Reservar otro corpus/base para las pruebas ficticias.
3. Configurar `.env` (el código actual usa dotenv por defecto): `DEMO_MODE=false`,
   límite fijo de servidor de 64 MiB por archivo, `UPLOAD_DIR` absoluto en volumen persistente, `OFFICIAL_SOURCES_DIR`
   absoluto hacia `docs/fuentes-oficiales-unsch`, rutas `PDFTOPPM_PATH`, `TESSERACT_PATH`,
   proveedor/modelos de embeddings y generación y credencial de servidor cuando corresponda.
   Las rutas están configuradas en `.env.example` y se resuelven desde la carpeta de la aplicación.
4. Provisionar un administrador de aceptación y dos estudiantes, dos áreas y personal de
   cada área mediante mecanismo de desarrollo controlado. No exponer cambio libre de rol
   demo en el portal institucional. Registrar el actor técnico de bootstrap por separado.

T003 configura la política de instalación definida en `data-model.md`. La aceptación de
los cinco originales y del FUT usa INSTITUTIONAL/OFFICIAL. P10, P11b y P15 usan
ISOLATED_TEST/TEST con otra base, almacenamiento y cuentas; el arnés rechaza recursos
institucionales compartidos. El servidor fija el corpus; un cliente no puede seleccionarlo
ni siquiera en pruebas. Ambas políticas recorren los mismos servicios, sin saltarse carga,
revisión, publicación, búsqueda ni citas. TEST nunca se etiqueta OFFICIAL.

Comandos de diagnóstico disponibles en la máquina solo si se instalaron sus dependencias:

```powershell
node --version
pdftoppm -v
tesseract --version
tesseract --list-langs
```

Tesseract no se encontró en PATH al planificar. No se ejecutó OCR. Su instalación, permisos
de proceso y presencia de `spa` se verifican antes de I4; faltas se muestran como error
recuperable de capacidad, conservando recepción y documentos publicados.

## Preparar y arrancar el primer incremento

Desde `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/`:

```powershell
npm.cmd ci
npm.cmd run db:generate
npm.cmd run db:migrate
npm.cmd run sources:verify
npm.cmd run sources:bootstrap
npm.cmd run dev
```

Los seis comandos están implementados. `db:migrate` aplica migraciones versionadas sin
reconstruir la base. `sources:verify` y `sources:bootstrap` usan el servicio compartido de
T014. Ambos admiten `-- --stored`. No ejecutar el seed demo como corpus oficial.
En este equipo, `npm.cmd run start:local` reúne migración, bootstrap --stored y arranque
sin borrar datos; el README de la aplicación explica cuentas y requisitos.
El arranque ejecuta también bootstrap idempotente; el comando explícito sirve para probar
repetición y reparación. No debe duplicar ni cambiar versiones publicadas.

`sources:verify` comprueba las cinco entradas, enum PENDING, archivos, tamaños, SHA-256 y
páginas sin modificar nada. `sources:bootstrap` recibe cada PDF válido con procedencia
PENDING, publicación DRAFT y preparación QUEUED; no exige procedencia VERIFIED para
guardarlo ni lo publica automáticamente. Los duplicados conservan estados e IDs existentes.
Ambos informan por entrada y salen con código no cero si alguna comprobación/importación falla.
Después de importar, ejecutar `npm.cmd run sources:verify -- --stored`: comprobar registros
y bytes del almacén (no solo los archivos de la carpeta), cinco versiones y cinco blobs
únicos por huella. Repetir bootstrap, reiniciar y repetir la verificación conserva esos IDs
y recuentos. En P06, cargar una copia renombrada devuelve DUPLICATE y el mismo versionId.
Administración debe poder abrir cada original guardado aun estando pendiente de revisión.

En otra consola, tras terminar la preparación:

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run test:acceptance
npm.cmd run test:e2e
npm.cmd run build
```

`lint`, `test:acceptance`, `test:e2e` y `build` están implementados. `test` ejecuta la misma
suite que `test:acceptance`; no es necesario ejecutar ambos.
Toda configuración de pruebas debe impedir apuntar a una base de producción. Las pruebas
de integración requieren DB real; las del modelo se separan de las que usan dobles.

## Escenarios esperados frente a resultados observados

La columna «Observado en planificación» es histórica. La matriz de ejecución al final
documenta lo comprobado en el primer incremento, separado de estos resultados esperados.

| ID / spec | Preparación y acción | Resultado esperado | Observado en planificación |
| --- | --- | --- | --- |
| P01 / A14, FR-013 | Base nueva, ejecutar sources:verify y sources:bootstrap de T014, luego sources:verify -- --stored; entrar como admin; abrir los cinco originales y enlaces oficiales. | Cinco documentos, versiones y blobs con hash/tamaño iguales al inventario; procedencia PENDING y publicación DRAFT, sin rechazo por revisión pendiente ni disponibilidad para chat. Preparación QUEUED o su progreso real; ningún upload manual. TUPA 194, estatuto 96, calendario 6, FUT 2+2. | Archivos/huellas/páginas verificados localmente. Catálogo de aplicación: no ejecutado. |
| P02 / A14 | Repetir bootstrap, reiniciar proceso y reabrir catálogo. Añadir un documento de prueba aislado y repetir. | Cero duplicados; mismos IDs, archivos, estados, carga/responsable y documentos posteriores intactos. | No ejecutado. |
| P03 / A1, A4, SC-001 | Revisar procedencia/ámbito/vigencia y las 2 páginas del FUT de bachiller; publicar. Estudiante pregunta «¿Cuántas fotos pide el FUT de bachiller y de qué tamaño?». | «Cuatro fotografías tamaño pasaporte», respaldo alto, fuente oficial, versión/huella fijada; cita abre original en página física 1, «Documentos que se adjuntan», inciso d. Cantidad y tamaño están vinculados al pasaje. No respuesta codificada por pregunta. | Texto extraído y original cotejado visualmente: coincide. Generación, cita y navegación en aplicación: no ejecutadas. |
| P04 / A2, SC-001 | Corpus oficial acotado al FUT publicado; preguntar fotos y cuánto cuesta tomarlas en una fotografía local. | Fotos/tamaño con cita; precio comercial queda por confirmar, respaldo medio y oferta de ayuda. No usa tasa TUPA como precio de estudio fotográfico. | No ejecutado. |
| P05 / A3, SC-001 | Preguntar por el estado individual de un expediente propio que no existe en corpus público. | Información insuficiente para ese estado, sin inventar resultado ni citar formulario como prueba del expediente; ofrece atención humana. | No ejecutado. |
| P06 / A15 | Lote: PDF válido, duplicado con otro nombre e inválido (texto renombrado .pdf). Repetir con dos cargas simultáneas del mismo original. | Recepción del válido, DUPLICATE con enlace al existente y rechazo con motivo del inválido; registros independientes persistentes y una sola versión para la misma huella. | Hashes de copias locales iguales, incluido FUT «(1)». Lote concurrente/API: no ejecutado. |
| P07 / A15, FR-014 | En entorno sin esa versión registrada, subir TUPA de 39 943 743 bytes. Después intentar PDF de más de 67 108 864 bytes. | TUPA recibido íntegro, original abrible sin esperar OCR; exceso rechazado 413 por archivo; otros elementos continúan. | Tamaño TUPA verificado; subida y rechazo: no ejecutados. |
| P08 / A16 | Mantener candidata escaneada pendiente; desactivar OCR o provocar fallo controlado en una página; recargar y reiniciar durante procesamiento. | Estado/página/motivo persisten; original guardado; reintento usa mismo archivo y retoma checkpoints; trabajador viejo no duplica resultados; anterior vigente continúa consultable. | Necesidad de OCR constatada por extracción. Recuperación en app: no ejecutada. |
| P09 / A11, A16 | Procesar TUPA, revisar original por página y tablas; intentar publicar después de solo páginas 1–3. Completar y repetir. Igual para estatuto/calendario. | Primera publicación bloqueada. TUPA tiene 194/194 páginas resueltas y revisión completa, incluida página 194; escaneos e índice completos. Estatuto 96/96, calendario 6/6. Toda tabla/fecha/monto cotejados; portadas justificadas. Consulta de un pasaje del anexo abre su página exacta. | Solo 3/194 páginas TUPA dieron texto; 191 requieren OCR, estatuto/calendario ninguno. OCR/revisión completa/publicación: no ejecutados. |
| P10 / A12, A17 | En corpus TEST aislado, publicar V1; cargar V2 con requisito distinto; consultar durante procesamiento, publicar y reiniciar; reindexar V2. | Antes/durante usa V1 si vigente; nueva petición tras commit usa V2; consulta histórica abre bytes y fragmento V1. Reindexar no rompe citas V2 previas. Repetir fallo/duplicación de publicación y dos admins concurrentes. | No ejecutado. No hay segunda edición oficial acreditada; las versiones de ensayo no se presentan como normas UNSCH. |
| P11 / SC-002 | P11a (T030): acreditar primera versión del FUT vigente/aplicable; variar fecha/ámbito y probar cinco exclusiones: futura, vencida, sin validar, fallida y ámbito distinto, sin sucesora. P11b (T034): hacer vencer V1 mientras V2 procesa; probar sustitución y publicaciones simultáneas junto con P10. | P11a: evidencia registrada de revisión y elegibilidad del FUT; cero fragmentos inelegibles, abstención/ayuda si falta respaldo. P11b: V1 solo mientras vigente, nunca volver a V1 vencida; nuevas consultas usan V2 tras commit y antiguas conservan V1; un ganador ante concurrencia. Conflicto documental se comunica con pasajes, sin elegir arbitrariamente. | P11a y P11b: no ejecutados. |
| P12 / A5, FR-004 | Fallar proveedor, DB/búsqueda y carga de visor por separado; repetir en modo extractivo admitido. | Error técnico explícito y reintento; no falso HIGH ni citas agregadas automáticamente. Modo extractivo conserva correspondencia y señala limitaciones. Cero resultados legítimos se distingue de error técnico. | Fallbacks problemáticos observados en código; comportamiento corregido no ejecutado. |
| P13 / A6–A8, A10, SC-003 | Solicitar ayuda dos veces por mismo asunto; personal asigna, nota interna, deriva, responde y cierra. Abrir notificación, recargar e iniciar sesión; probar enlace antiguo. Pedir al estudiante que explique con sus propias palabras qué obtuvo del documento y qué confirmó la oficina; aplicar rúbrica inferior (T043). | Un caso abierto por asunto, mismo hilo en Mis consultas, oficina/estado/respuesta humana visibles; nota privada ausente; bandeja de personal operativa. Dos atribuciones correctas registradas literalmente, sin confundir información pendiente con respaldo documental. | Recorrido y comprensión: no ejecutados. |
| P14 / A9, A13, SC-005 | Dos estudiantes, dos áreas, admin y sesión vencida. Manipular IDs de consultas, notas, archivos, publicación, asignación/derivación; revocar rol/área. | Operaciones permitidas funcionan; ajenas denegadas sin fuga, incluida escritura/historial de chat y originales de borrador. Auditoría atribuye operaciones; permisos nuevos efectivos. | Brechas estáticas identificadas; controles ampliados no ejecutados. |
| P15 / A1–A3 | Preparar D-DEMO-BACH-001 como define la constitución, solo en ISOLATED_TEST/TEST; cargar, revisar y publicar por los mismos servicios; ejecutar completo/parcial/sin evidencia y abrir citas. | 3/3 casos constitucionales, rótulo de ensayo en catálogo/respuesta/visor y cero datos inventados. Portal institucional solo OFFICIAL: no recupera ni abre TEST; petición que intenta elegir corpus/modo devuelve 422. | Documento de ensayo aún no preparado; no ejecutado. |
| P16 / A4, SC-004 | A 390 px y 1440 px abrir dos citas, volver, usar teclado, borrar/cambiar foco, conservar borrador; títulos largos y estados vacío/carga/error. | En escritorio fuente junto a respuesta; móvil vuelve al mismo mensaje/scroll/borrador; original/página correctos, foco visible, acciones accesibles. | No ejecutado. |
| P17 / FR-014/015 | Cortar transferencia y respuesta HTTP; reintentar misma clave; misma clave con otros bytes; simular disco lleno y caída antes/después de commit. | Sin confirmación prematura; item recuperable, 409 al cambiar contenido, blob sin registro reconciliado, cero originales referenciados borrados. | No ejecutado. |

### Alcance reproducible de P11

P11a registra para la primera consulta real del FUT: fecha/zona y ámbito de evaluación,
versionId/generationId, procedencia VERIFIED, revisor y evidencia de vigencia aplicable.
No deducir vigencia de la descarga. Las cinco exclusiones se prueban en copias de la base
de aceptación con una única versión candidata/publicada según el caso, alterando solo
metadatos/estado de ensayo o reloj controlado; conservar los bytes oficiales intactos y
no presentar esos metadatos alterados como validación institucional. Capturar los fragmentos
efectivamente recuperados; cada fuente inelegible aporta cero. No requiere V2 ni OCR.
P11b requiere V1/V2 de ensayo aisladas: fallo de V2 con V1 vigente, caducidad de V1 durante
la preparación, rechazo de sucesora futura y concurrencia P10. Se completa en T034/T035.

### Comprobación de comprensión de P13 (T043)

Después de reabrir la consulta, preguntar sin sugerir la respuesta:
«¿Qué información obtuviste del documento y qué te confirmó la oficina?».
Registrar respuesta literal, runId, participante seudonimizado, evaluador, fecha y referencias
al pasaje citado y mensaje público de la oficina. La evidencia queda en el registro de
aceptación consolidado por T046, sin notas internas ni datos personales innecesarios.
El evaluador contrasta dos criterios: (1) atribuye correctamente al documento lo que dice
el pasaje; (2) atribuye correctamente a la oficina su confirmación, sin afirmar que lo
pendiente ya estaba documentado. PASS exige 2/2, con justificación por criterio; cualquier
confusión produce FAIL y se conserva la respuesta original. Una repetición se registra
como otro intento, sin reemplazar ni corregir retrospectivamente el anterior. La navegación
automatizada o una respuesta simulada del modelo no acreditan comprensión del estudiante.

## Registrar una ejecución

Guardar `runId`, fecha/zona, revisión de código, versiones de herramientas/modelos,
identidad del corpus y hashes, fecha/ámbito evaluados, actor/rol sin secretos, pregunta,
versiones/generaciones recuperadas, pasajes, respuesta y cita realmente abierta. Por cada
escenario: **esperado**, **observado**, evidencia (log/captura/registro), PASS/FAIL y defecto.
Registrar tiempos de catálogo/recepción/OCR/chat y entorno; no extrapolar rendimiento de
una máquina a producción. Original/huella/página deben poder verificarse sin la respuesta IA.

El inventario real es material oficial de partida; la revisión de vigencia y posibles
modificatorias sigue siendo requisito. Completar los ensayos de actualización con una
sucesora oficial real cuando exista, sin editar los cinco originales para fabricar normativa.
El éxito de V1/V2 ficticias demuestra mecanismo de sustitución, no validez institucional.

## Antecedente: salida para tareas

Descomponer I0–I7 del plan y P01–P17 en `$speckit-tasks`, incluyendo migraciones, bootstrap,
contratos, instalación/verificación OCR, revisión de páginas, frontend y pruebas. No marcar
ninguna prueba funcional como superada a partir de esta guía. Esta fase no genera tasks.md.

## Ejecución del primer incremento · 08/12/2026

Alcance autorizado: **T001–T030**. No se ejecutó la implementación de T031–T046.
Evidencia en `../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/first-increment/`.
El informe `runtime.json` identifica la ejecución
`first-increment-9b55f6b0-7e3c-4cef-880d-46116cb1ea9c`, sus versiones, generaciones,
revisiones, huellas, citas y consultas reales. Los metadatos alterados para exclusiones
P11a pertenecen únicamente a bases de prueba; no modificaron la revisión del portal local.

### Entorno y comprobaciones ejecutadas

- Node 24.22.1, npm 11.19.1, PostgreSQL 13/pgvector 0.8.2 nativos en puerto 55432;
  instalación de dependencias con `npm.cmd ci` y generación de Prisma satisfactorias.
- `npm.cmd run lint` y `npm.cmd run build`: PASS. Bundle CJS arrancado y health HTTP 200.
  Advertencia de Vite: bundle de cliente >500 kB; no bloquea este recorrido. Se sustituyó
  `__dirname` por `import.meta.dirname` en la configuración. No constituye medición de rendimiento de producción.
- `npm.cmd run test:acceptance`: **32/32 PASS**, siete archivos, 151.51 s en la ejecución
  final de servidor; `acceptance.json`. Se usa una base `yachay_test_<uuid>` por archivo,
  almacenamiento separado y cuentas explícitas. No se borra la base del usuario.
- `npm.cmd run test:e2e`: **5/5 PASS**, recorridos de catálogo y chat en Chromium; resultados exactos
  en `browser-results.json`. Escritorio 1440 px, tableta 768 px y móvil 390 px.
- Una repetición intermedia falló por timeout móvil: la traza mostró recargas de página
  durante el reintento y desaparición del visor. Se conserva `browser-retry-before.json`;
  `start:local` desactiva recarga automática y Vite excluye evidencias de su vigilancia.
  Se añadió una comprobación positiva de canvas y diálogo tras el reintento, sin ampliar
  timeout. El reporte final del navegador corresponde a la repetición posterior.
- `sources:bootstrap -- --stored` repetido y arranque real mediante `start:local`:
  los cinco versionId siguen iguales; `sources:verify -- --stored` y `runtime.json`
  comprueban SHA-256 y bytes guardados. Hay una copia/versionId por cada huella del inventario.
- Acceso real de administrador, estudiante y personal: PASS, health 200 y cero errores
  de página en `role-access.json`. No equivale a aprobar la atención humana de T036–T043.
- `protected-verification.json`: constitución y once archivos PDF de partida (cinco
  contenidos únicos) sin cambios respecto de `protected-baseline.json`.

Proveedor realmente ejecutado: embeddings **Xenova/multilingual-e5-base q8 CPU, 768**,
identidad `local:multilingual-e5-base`; generación **EXTRACTIVE**, declarada en la respuesta.
Se recibieron bytes, extrajo texto, revisó, indexó, publicó, buscó y compuso la respuesta
mediante los servicios reales. No se reemplazaron recuperación ni generación por respuestas
fijas. Los errores de proveedor/búsqueda/disco de P12/P17 se inducen deliberadamente en
pruebas aisladas; su recuperación se contrasta con llamadas reales exitosas.
Gemini no se ejecutó por ausencia de credencial; OCR tampoco se ejecutó.

### Estado observado del catálogo local

| Original | Guardado y SHA correcto | Páginas | Procedencia / publicación / preparación | Disponible para consultas |
| --- | --- | --- | --- | --- |
| FUT de bachiller | Sí | 2 | VERIFIED / PUBLISHED / READY | Sí |
| FUT de título profesional | Sí | 2 | PENDING / DRAFT / NEEDS_REVIEW; texto digital extraído | No |
| TUPA 2026 | Sí, 39 943 743 bytes | 194 | PENDING / DRAFT / NEEDS_REVIEW; 194 páginas señaladas para OCR o comprobación de contenido mixto | No |
| Estatuto reformado | Sí | 96 | PENDING / DRAFT / NEEDS_REVIEW; OCR pendiente | No |
| Calendario presencial reajustado 2026-II | Sí | 6 | PENDING / DRAFT / NEEDS_REVIEW; OCR pendiente | No |

El inventario inicial utiliza PENDING; conservar ese estado permite recibir los cinco PDF.
La única transición a VERIFIED/PUBLISHED de la instalación local fue la revisión explícita
del FUT de bachiller. La página 1 está APPROVED. La página 2 es un ejemplo de llenado
rotulado «EJEMPLO - NO PRESENTAR»; quedó NON_SUBSTANTIVE_WITH_REASON y fuera del índice.
Los datos ilustrativos del ejemplo no se ofrecen como evidencia institucional.

### P11a: revisión y aplicabilidad de la primera fuente

Versión `257f1b6c-267c-459f-9e31-c77d04ad1328`, generación
`657b3dd3-4361-4334-b52a-6a606587a34b`, SHA-256
`abc323610da4c56e50de851f6b791bc894e7db2c1ebe4fa6ea80c3f3d13662dc`.
Revisión y publicación por la cuenta administradora de aceptación, mediante la pantalla
de preparación. `runtime.json` conserva fecha, fundamento y estados; la BD conserva actor
y auditoría. `official-verification.json` registra que la página oficial de Trámite
Documentario enlaza este FUT y que su descarga coincide por huella y tamaño.

Ámbito aplicado: **adjuntos del FUT de bachiller, ambas modalidades que enumera ese
formulario**. Inicio operativo validado: 08/12/2026, America/Lima (05:00 UTC), continuidad
sin fin publicado motivada por la permanencia del formulario en la página oficial.
Esta fecha no se presenta como aprobación normativa ni se deduce de la descarga;
es la fecha de comprobación de aplicabilidad del formulario enlazado. Debe revisarse ante
su sustitución. No se afirma haber validado todas las normas del procedimiento de bachiller.

### Expectativa frente a observación del tramo

| Ensayo | Resultado esperado | Resultado observado y evidencia | Estado del alcance |
| --- | --- | --- | --- |
| P01 / T004, T014, T022 | Cinco originales recibidos sin publicación automática | Instalación aislada: cinco versiones PENDING, cinco hashes correctos. Administración abre los cinco originales autenticados; `catalog_upload.test.ts`, `catalog.spec.ts`, `catalog-final.png`. | PASS |
| P02 / T014, T022 | Reimportar/reiniciar conserva IDs y estado; copia renombrada reutilizada | Bootstrap repetido, cierre/reapertura de BD y reinicios del servidor conservan los cinco IDs. DUPLICATE devuelve la versión existente. | PASS |
| P03 / T023–T030 | «Cuatro fotografías tamaño pasaporte», respaldo alto, página 1 inciso d | Respuesta literal esperada, generada desde «Cuatro (04) fotografías tamaño pasaporte». Afirmación/cita/versión persistidas; hash del PDF abierto igual al inventario. `rag_citations.test.ts`, `runtime.json`, `cita-fut-1440.png`, `cita-fut-390.png`. | PASS |
| P04 / T026, T030 | Fotos con evidencia, precio comercial pendiente, respaldo medio | Respuesta PARTIAL, fotografías citadas, precio por confirmar y oferta de ayuda; servidor y navegador. La solicitud efectiva a una oficina se implementará en T039/T043. | PASS del tramo |
| P05 / T026, T030 | Estado individual sin evidencia, sin cita inventada | NO_EVIDENCE, información insuficiente, cero citas y oferta de ayuda; consulta conservada en Mis consultas. | PASS del tramo |
| P06 / T010, T013, T016, T022 | Válido/duplicado/inválido independientes y persistentes | Lote multipart con TUPA válido, FUT duplicado e inválido: RECEIVED/DUPLICATE/REJECTED; GET posterior conserva los tres. Navegador: duplicado e inválido permanecen tras recargar; destino de nueva versión comprobado. `catalog_upload.test.ts`, `catalog.spec.ts`, `batch-reloaded.png`. | PASS |
| P07 / T010, T015, T022 | TUPA íntegro en base sin TUPA; 64 MiB exactos admitidos y exceso 413 | TUPA recibido por multipart con 39 943 743 bytes/hash esperado. PDF de 67 108 864 bytes recibido; un byte adicional rechazado 413. Copias de ensayo solo en BD/almacén aislados. | PASS |
| P08–P09 / T011, T017–T021 | Inventario completo y bloqueo si quedan páginas pendientes | Se enumeraron 194/96/6 páginas. Tras simular metadatos revisados y solo tres páginas aprobadas del TUPA, indexación y publicación bloqueadas con PAGES_PENDING. Originales conservados. OCR/reanudación durante OCR y revisión íntegra NO ejecutados. | PASS del bloqueo; resto pendiente T031–T035 |
| P10/P11b | V1 vigente durante V2 y cita histórica tras sustitución | No se publicó una sucesora. El esquema/punteros y referencias inmutables están preparados; la prueba V1/V2 no se declara aprobada. | Pendiente T034–T035 |
| P11a / T023, T025, T030 | Primera fuente vigente/aplicable; cero evidencia futura/vencida/no validada/fallida/ajena | Cinco exclusiones ejecutadas en la BD aislada, cero fragmentos, abstención y ayuda; también se excluyó una identidad de embeddings distinta. Revisión real del FUT detallada arriba. | PASS |
| P12 / T023, T026, T028, T030 | Diferenciar error técnico de ausencia, permitir reintento | Fallo de embeddings y fallo de búsqueda: TECHNICAL_ERROR, respaldo null y cero citas; siguiente llamada real exitosa. Visor con fallo de red recuperado desde Reintentar fuente. | PASS; Gemini externo no ejecutado |
| P13 | Atención y respuesta de oficina en la misma conversación, comprensión | El primer incremento ofrece ayuda y conserva conversación; aún no envía una solicitud a la oficina ni recibe su respuesta en el hilo. No hubo prueba de comprensión humana. | Pendiente T036–T043 |
| P14 / T009, T023 | Control de sesión/rol/titular/área y notas privadas | API: sesión, Origin/CSRF, cambios de rol, borrador, cita ajena, notas y contraseñas protegidas; listado respeta área o asignación. Operación/auditoría/notificación se revierten juntas en fallo controlado. | PASS de fundamentos; ampliación pendiente T040–T043 |
| P15 | Tres casos constitucionales TEST aislados | Aislamiento de configuración comprobado y corpus elegido por cliente rechazado. No se creó ni publicó D-DEMO-BACH-001. | Pendiente T044 |
| P16 / T024, T028–T030 | Dos citas, móvil/escritorio, teclado, retorno, borrador y títulos largos | Dos respuestas con citas reales, Enter/Escape, foco, scroll móvil y borrador conservados; vacío/error/reintento; estrés visual de título largo sin alterar corpus. Capturas y reporte Playwright. | PASS en Chromium 390/768/1440; dispositivo físico no probado |
| P17 / T010–T013 | Reintentos/concurrencia y errores sin confirmación falsa | Recepción concurrente idempotente, 409 ante cambio de bytes, INTERRUPTED recuperable, STORAGE_MISSING, huérfano preservado y ENOSPC inducido sin perder otros registros. No se provocó un corte eléctrico real. | PASS del tramo; escenarios ampliados T035 |

### Límite de cierre

Se puede demostrar el FUT real desde el catálogo, revisión/publicación, consulta y cita
abierta. La etiqueta PENDING no causa rechazo al importar. Los cinco originales y la
constitución permanecen intactos. `tasks.md` refleja únicamente las tareas verificadas
del primer incremento. En ese corte permanecían abiertos T031–T046: OCR y revisión de 296 páginas de
documentos escaneados/mixtos, revisión del FUT de título, V1/V2 e historia tras actualización,
atención integrada, comprensión, ensayos constitucionales y aceptación global/rendimiento.
Una cita directa por ID ya persiste y abre la versión original; la supervivencia durante una
sustitución es una prueba distinta que sigue pendiente. No extrapolar los PASS del tramo
a los escenarios completos P01–P17 ni a todos los criterios SC de la funcionalidad.

## Segundo incremento — estado observado el 2026-12-08

Alcance de continuación: **T031–T035**, sin iniciar T036. El [balance detallado](history/informes/second-increment-review.md) contiene la tabla de los cinco documentos, herramientas y versiones, matriz esperado/observado P08–P11b/P17, consultas, enlaces a páginas y lista de revisión humana.

El OCR terminó: TUPA 194/194, estatuto 96/96 y calendario 6/6; los FUT conservan texto digital 2/2 cada uno. Poppler 23.13.0 a 300 dpi, Tesseract 5.5.1/spa y PDF.js 6.5.438 están comprobados en el entorno del servidor. Cero páginas fallidas. Se conserva por página texto bruto, cajas, confianza y número físico; el cotejo corrige una propuesta sin borrar el bruto. Una fila o bloque de tabla corregido conserva encabezados, unidades y notas al fragmentar.

Solo el FUT de bachiller está disponible para consultas. Sus dos resoluciones previas permanecen; **no se registraron nuevas aprobaciones humanas**. Los otros cuatro documentos conservan PENDING documental y 298 páginas pendientes de revisión. Las transcripciones del asistente son propuestas pendientes, sin responsable/fecha de aprobación humana. La publicación continúa bloqueada hasta revisar todas las páginas, validar procedencia/ámbito/vigencia y completar el índice.

| Alcance | Esperado | Observado |
|---|---|---|
| T031 / P08 | OCR real español por página, coordenadas y diagnóstico de herramientas | Motor real sobre calendario p. 6 y 296 páginas escaneadas/mixtas completas. Contrato de falta de ejecutable/spa y error recuperable aprobado. |
| T032 / P08 | Corrección auditada junto al original, filtros, reintento y reanudación | Contrato de checkpoints/lease/reintento aprobado; reinicio institucional conservó 78 páginas terminadas y prosiguió. Filtro/página/motivos persistieron en navegador. |
| T033 / P09 | Cinco fuentes íntegramente resueltas y cita real del anexo revisado | Extracción y bloqueo con solo tres páginas TUPA aprobados. **Pendiente** cotejo humano integral y cita positiva del anexo; T033 no se marca. |
| T034 / P10/P11b | V1 vigente durante candidata; V2 después del commit; historia inmutable | Ensayo TEST aislado aprobado: V1 dos fotos carnet, V2 tres fotos pasaporte; cita V1 abre mismo SHA y p. 1 tras proceso nuevo. Caducidad causa abstención; futura bloqueada; concurrencia un ganador/409. |
| T035 / P17 | No perder originales ni citas ante errores/idempotencia/reinicio | Rollback inducido antes de commit, recibos persistentes después, misma clave no reactiva V1, original ausente 503/restaurado 200, retiro/reindexación y lectura en curso conservan generación histórica. |
| Conservación | Cinco originales y publicación FUT intactos | Bootstrap reutilizó cinco IDs; comprobación almacenada y 12 archivos protegidos coincidieron con baseline, incluida constitución. |
| RAG adicional | No atribuir a una fuente pendiente una respuesta pública | Dos paráfrasis TUPA + dos calendario: abstención, cero citas y oferta de ayuda. Originales abiertos en Administración en p. 11 y p. 3; no confundir con citas positivas estudiantiles. |

Evidencias reproducibles en `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/second-increment/`: `server-tests-final.json` (37/37), `relevance-tests.json` (2/2 nuevas), `retest-rag-final.json` (9/9 afectadas) y `retest-no-evidence.json` (6/6 tras ajustar mensaje de abstención). `version-lifecycle.json` registra esperado y observado con base TEST, IDs y SHA. `final-state.json` contiene el estado institucional y la comprobación de conservación. `revision-pendiente.csv` enumera todas las páginas con enlaces. El informe de navegador registra las ejecuciones de interfaz.

Se corrigió un fallo encontrado por las nuevas paráfrasis: dos palabras comunes del formulario no bastan para declarar respaldo alto sobre otro trámite. La generación extractiva exige mayor cobertura textual y se abstiene cuando falta. También se retiró la afirmación de haber tomado un pasaje en respuestas sin evidencia. Esta comprobación negativa no sustituye la evaluación positiva de paráfrasis tras publicar TUPA/calendario. La atención efectiva de la oficina y la comprensión del estudiante siguen reservadas a T036–T043.

Dirección: <http://127.0.0.1:3000>. Accesos, instrucciones de cotejo y resultados condicionados a publicación: [balance del segundo incremento](history/informes/second-increment-review.md).

Cierre final: **7/7 pruebas de navegador aprobadas**, TypeScript y build correctos, `sources:verify -- --stored` con cinco originales íntegros y código 0. Se verificó ausencia de `.specify/extensions.yml`; no hay hooks posteriores configurados. T031/T032/T034/T035 marcadas; T033 pendiente, T036 sin iniciar.

## Continuación: «Agregar PDF» automático — 2026-12-08

La recepción guarda original, versión PENDING y trabajo duradero antes de responder «PDF recibido». El worker inicia automáticamente PDF.js y, donde corresponde, Poppler 300 dpi/Tesseract spa. Administración consulta el avance persistido cada tres segundos; cerrar la pantalla no detiene el servidor. Reiniciar el servidor recupera el trabajo cuando vence su lease y reutiliza las páginas terminadas. Un fallo permite reintentar desde la interfaz.

Después del cotejo humano de todas las páginas y la validación documental, se encola automáticamente la preparación del índice. Ya no es necesario pulsar «Preparar índice». Los fragmentos y vectores terminados se reutilizan si coinciden página, texto, posiciones y modelo. Administración conserva la decisión explícita «Publicar versión revisada»; solo entonces aparece «Disponible en el chat». Consultar busca el índice publicado, sin repetir OCR. Una subida duplicada conserva versión y avance.

### Evidencia ejecutada y límites

Carpeta de evidencia: `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/automatic-upload/`.

| Comprobación | Resultado esperado | Resultado observado |
|---|---|---|
| Instalación aislada | Calendario ausente; FUT publicado disponible | Base y almacén separados, puerto 3001, corpus OFFICIAL; inicialmente un FUT conservando su publicación. `setup.json`. |
| Agregar una sola vez | Original recibido e inicio sin comando OCR | Se seleccionó el calendario oficial y se pulsó Agregar una vez; HTTP 201, «PDF recibido», original guardado y no disponible para consultas. `01-pdf-recibido.png`. |
| Cerrar y regresar | El análisis avanza sin pantalla abierta | Se cerró la pestaña con 1/6 páginas extraídas; al regresar había 2/6 y «Analizando página 3 de 6». `02-analizando.png`, `04-regreso-avance.png`. |
| Chat durante el análisis | FUT sigue respondiendo desde su índice | Respuesta «Cuatro fotografías tamaño pasaporte», respaldo alto, cita p. 1 inciso d. `03-fut-durante-carga.png` registra respuesta y cita seleccionada, con visor todavía cargando. La regresión posterior `regression/cita-fut-1440.png` muestra el original renderizado y el inciso resaltado. |
| Reinicio real | Conservar páginas completadas y continuar | Se interrumpió y reinició el servidor durante OCR; misma página 1 y hash, trabajo recuperado en intento 2, terminó DONE. `restart.json`. |
| Fin del análisis | Listar pendientes sin aprobación automática | 6/6 extraídas por OCR, 0 fallidas, 0 revisadas; PENDING documental, NEEDS_REVIEW y publicación bloqueada. `05-terminado-pendiente.png`, `observed.json`. |
| Duplicado renombrado | Una versión, ningún OCR repetido | «Ya existía: se conserva la misma versión», visible tras recargar; mismos seis IDs, hashes y revisiones; original descargado coincide con SHA-256. `06-duplicado-conserva.png`, `observed.json`. |
| Preparación automática tras revisión | Última revisión encola índice; fallo recupera fragmentos | `automatic_analysis.test.ts`: revisión simulada exclusivamente en base aislada, falla el segundo embedding, conserva el primer fragmento, reintenta sin recalcularlo, llega a READY y publica. Embeddings simulados en esta prueba de fallo; no equivale a aprobar el calendario oficial. |
| Conservación institucional | Cinco originales y FUT previo intactos | `sources:verify -- --stored` devuelve cinco coincidencias; `protected.json` confirma constitución y 11 copias PDF sin cambios. Regresión del FUT aprobada. |

Resultados finales de esta continuación: **8/8 pruebas de servidor** en `server-tests.json` (análisis automático, reanudación, bloqueos y ciclo V1/V2), **6/6 pruebas de navegador institucional** en `regression/browser-results.json`, **1/1 prueba de continuación de la carga aislada** en `completion/browser-results.json`; TypeScript y build correctos. El build informa el aviso existente de bundle mayor de 500 kB.

El primer guion de carga nueva alcanzó recepción, cierre/regreso y respuesta del FUT, pero venció su espera final: el selector exigía un texto exacto omitiendo el prefijo de versión. Se corrigió el selector y se verificó la misma carga ya terminada con el guion de continuación, sin repetir OCR ni ocultar el intento fallido (`browser-results.json`). No se declara que el guion integral inicial haya pasado. La espera del test no detuvo el procesamiento del servidor.

### Probar y revisar

- Aplicación institucional: <http://127.0.0.1:3000>.
- Demostración aislada: <http://127.0.0.1:3001>. Administración → Documentos → Calendario presencial reajustado 2026-II → Preparación. También: <http://127.0.0.1:3001/admin/documentos/1ddd4273-a455-469a-9cb7-66448a79ef80>.
- Accesos locales: `administrador@yachay.local` y `estudiante@yachay.local`; contraseña `<CONTRASE?A_LOCAL_CONFIGURADA>`.
- Calendario de la demostración: revisar páginas **1–6**, corregir texto contra el original y confirmar procedencia, ámbito y vigencia. Cotejar resolución/identificación del periodo en 1–2, y actividades, fechas, columnas de semestre y notas en las páginas del calendario; no confiar solo en el porcentaje OCR. Cada página tiene enlace al original y motivo pendiente. El índice se preparará automáticamente cuando se resuelvan todas; publicar sigue siendo una acción humana.

La demostración no añadió aprobaciones humanas. Los documentos institucionales conservan el balance anterior: bachiller 2/2 procesadas y resueltas, publicado; título 2/2, TUPA 194/194, estatuto 96/96 y calendario 6/6 procesadas pero pendientes de revisión y publicación. T033 sigue pendiente y T036 no se inicia. No hay hooks posteriores en `.specify/extensions.yml` (archivo ausente).

## Cierre vigente CR-002 — validación automática, 2026-12-08

Este cierre sustituye el requisito de revisión/publicación humana del registro histórico anterior. **5 de 5 documentos consultables**: dos respuestas y dos citas abiertas por PDF, recuperadas desde el portal. [Informe completo, preguntas, resultados y capturas](history/informes/automatic-passages-review.md).

| Original | Páginas procesadas | Pasajes consultables | Dudosos |
|---|---:|---:|---:|
| FUT de bachiller | 2/2 | 9 | 0 |
| FUT de título profesional | 2/2 | 14 | 0 |
| TUPA 2026 | 194/194 | 943 | 492 |
| Estatuto reformado | 96/96 | 393 | 75 |
| Calendario presencial 2026-II | 6/6 | 27 | 18 |

Los pasajes de ejemplo de los FUT están excluidos. El balance conserva la publicación del bachiller, los cinco SHA-256 y todas las revisiones humanas previas. Las dudas no requieren una aprobación para continuar usando los demás pasajes. La edición consultable no acredita automáticamente qué norma está vigente hoy: esa pregunta exige ámbito y vigencia comprobados.

En <http://127.0.0.1:3000>, ingresar como `administrador@yachay.local` o `estudiante@yachay.local`, contraseña local `<CONTRASE?A_LOCAL_CONFIGURADA>`. Administración → Documentos muestra originales, procedencia, versión, avance y pasajes. Agregar PDF inicia recepción, extracción/OCR español, validación e indexación sin terminal. Una copia idéntica reutiliza la versión existente. Las dudas enlazan al original por página; la revisión humana queda disponible como acción opcional.

La aceptación aislada de carga pasó con el calendario inicialmente ausente: 1 página antes de cerrar, 2 al regresar, 6 al terminar, cero aprobaciones humanas, duplicado conservado y matrícula extemporánea respondida con cita física 3. Se ejecutó con validador 1.2.0 (28/17 pasajes); el balance institucional incluye el posterior control 1.3.0 del orden de cifras (27/18). Los intentos fallidos por rutas largas y seguimiento detenido están registrados, corregidos y separados de la última ejecución aprobada.

Pruebas: suite de servidor 45/45, seis comprobaciones finales de validación/reintento/reglas, diez preguntas/citas y cuatro casos difíciles en navegador, carga integral y reinicio aprobados. Cero llamadas a modelos externos; costo de IA S/ 0. Google Fonts y descargas de dependencias son accesos de red distintos. T033 y T047–T052 completadas; T036–T046 pendientes. No hay `.specify/extensions.yml` ni hooks posteriores configurados.

## Aceptación integrada T036–T046 · 2026-12-08 (America/Lima)

Este registro actualiza el estado de ejecución; los balances anteriores son históricos.
Informe, acceso, cuentas y guion: [closure-review.md](history/informes/closure-review.md).
Evidencias bajo `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/`.
Código identificado mediante `closure/code-manifest.json`; entorno/costo mediante
`closure/environment-cost.json`. Se usan motores locales reales; los fallos de disco,
proveedor, sesión y concurrencia se inducen solo en bases de ensayo. No hay llamadas a
modelos externos. Las versiones y huellas completas constan en cada cita de
`closure/verified-corpus/results.json`, y los estados en `closure/performance.json`.

| Prueba / aceptación | Esperado vigente (CR-002) | Observado y evidencia | Resultado |
|---|---|---|---|
| P01 / A14 | Cinco originales recibidos PENDING, originales abribles sin carga manual | `catalog_upload.test.ts`: cinco blobs/versiones y huellas; `catalog.spec.ts`: abre los cinco PDF; `sources:verify -- --stored` correcto. Importar PENDING no los rechaza. | PASS |
| P02 / A14 | Reinicio/importación idéntica conserva IDs y una copia por versión | Bootstrap repetido y conexión nueva; copia con otro nombre reconocida por SHA. `catalog_upload.test.ts`, `catalog.spec.ts`. | PASS |
| P03 / A1,A4 | Cuatro fotos pasaporte, p. 1 inciso d del FUT | Respuesta observada literal y cita renderizada `a506aa6a-8674-4132-9acb-b8f05226bad1`; `verified-corpus/bach-fotos.png`, results.json. | PASS |
| P04 / A2 | Contestar fotos y dejar precio comercial pendiente | PARTIAL, respaldo medio, fotos citadas y oferta de atención; `verified-corpus/difficult.json`, `parcial.png`. | PASS |
| P05 / A3 | Abstenerse ante expediente privado sin cobertura | NO_EVIDENCE, cero citas inventadas y oferta de atención; `sin-cobertura.png`, `rag_citations.test.ts`. | PASS |
| P06 / A15 | Válido/duplicado/inválido independientes tras recarga | TUPA RECEIVED, copia DUPLICATE, inválido REJECTED; concurrencia deduplicada; `catalog_upload.test.ts` y `browser/batch-reloaded.png`. | PASS |
| P07 / A15 | TUPA completo; límite 64 MiB por archivo | 39 943 743 bytes y SHA correcto; 67 108 864 admitidos, un byte más 413, en instalación aislada. `catalog_upload.test.ts`. | PASS |
| P08 / A16 | OCR por página, diagnóstico y reanudación durable | Calendario nuevo, reinicio durante OCR, al cerrar/regresar 3→4/6, fin 6/6 sin aprobaciones humanas; FUT atendió durante carga. `upload-resumed/observed.json`, `ocr_pipeline.test.ts`, `ocr_resume.test.ts`. | PASS |
| P09 / A11,A16 | No tratar tres páginas como TUPA íntegro; habilitar solo pasajes válidos | 194/194 TUPA, 96/96 Estatuto, 6/6 calendario clasificados; dudas excluidas, anexo TUPA p. 11 abierto; cinco fuentes consultables. `automatic_passages.test.ts`, `page_publication.test.ts`, `verified-corpus/results.json`. | PASS con regla CR-002 |
| P10 / A12,A17 | V1 durante V2 pendiente, V2 después; cita histórica inmutable | `version_lifecycle.test.ts` y `automatic_version_lifecycle.test.ts`: consulta real V1/V2, reindexación, retiro, bytes históricos tras proceso nuevo; corpus TEST aislado. | PASS |
| P11a / SC-002 | Cero evidencia de fuente futura/vencida/sin validar/fallida/otro ámbito | Exclusiones y primera fuente aplicable en `rag_citations.test.ts`; edición identificada no implica vigencia hoy. `verified-corpus/vigencia.png`. | PASS |
| P11b / A12,A16,A17 | V1 caduca durante cambio; simultáneas un ganador/409 | `version_lifecycle.test.ts`: abstención sin volver a vencida; sucesora futura rechazada, una publicación ganadora, recibo idempotente e historia V1 conservada. | PASS |
| P12 / A5 | Error técnico distinto de ausencia y reintento | TECHNICAL_ERROR con respaldo null al fallar embedding/búsqueda; recuperación real, visor abortado y reintentado. `rag_citations.test.ts`, `student_sources.spec.ts`. | PASS |
| P13 / A6–A8,A10 | Solicitud única, oficina, nota privada, regreso e identificación de autor; comprensión 2/2 | Flujo, cierre e historial comprobados. Intento 01 conservado en `assistance/comprehension.json`. Intento 02: usuario confirma entrada y consulta cerrada, pero no completa las dos frases sobre lo entendido. `assistance/comprehension-attempt-02.json`: documento 0/1, oficina 0/1, total 0/2 criterios acreditados. | PASS técnico/acceso; FAIL humano por respuesta incompleta |
| P14 / A9,A13 | Sesión/titular/rol/área aplicados y auditoría | Dos estudiantes/dos áreas, transferir revoca acceso, cambio de rol efectivo, sesión vencida 401; nota fuera del chat/notificaciones/RAG; migración histórica sin fugas. Administración crea/edita usuario y crea/desactiva área desde UI. `assistance_contract.test.ts`, `assistance_migration.test.ts`, `admin-access.json`, `area-close.json`. | PASS |
| P15 / A1–A3 | Tres casos TEST, rótulo de ensayo y exclusión institucional | `constitutional_rag.test.ts`: HIGH/ANSWERED, MEDIUM/PARTIAL, INSUFFICIENT/NO_EVIDENCE por carga/búsqueda real; fixture SHA 4294490a78a9dfd5f75b37f6e1cb9206b1e98e03a26c5a37b863df52a50d59af, v1.0 p. 1 artículo 1. OFFICIAL no recupera/abre TEST; corpus/modo cliente 422. Visor separado: `constitutional-verified/browser-results.json`. | PASS |
| P16 / A4,SC-004 | Dos citas y retorno al mismo mensaje/borrador en móvil y escritorio | Chromium 390/768/1440: PDF renderizado, foco, scroll, borrador, título largo y estados de error. `closure/browser/browser-results.json`, `cita-fut-390.png`, `cita-fut-1440.png`. No teléfono físico. | PASS del alcance |
| P17 / A15–A17 | Reintento, caídas y almacenamiento sin pérdida | INTERRUPTED recuperable, misma clave/cambio bytes 409, ENOSPC inducido, rollback y reconciliación, original ausente 503/restaurado 200; duplicado preserva páginas. `catalog_upload.test.ts`, `version_lifecycle.test.ts`, `upload-resumed/observed.json`. | PASS |

### Matriz de criterios de éxito

| Criterio | Resultado esperado | Resultado observado | Estado |
|---|---|---|---|
| SC-001 | Tres ensayos constitucionales y tres del FUT, sin datos añadidos | P15 3/3; FUT fotos/parcial/sin cobertura; diez preguntas oficiales con diez citas abiertas en `verified-corpus/results.json`. | PASS |
| SC-002 | V1/V2 e inelegibilidad comprobadas | P10/P11a/P11b pasan en corpus y almacenamientos aislados; citas históricas conservan SHA y página. | PASS |
| SC-003 | Caso único, regreso y atribuciones humanas 2/2 | Navegación y atención pasan; intento 02 confirma acceso humano. Las frases «Al revisar el documento, entendí que…» y «Al leer la respuesta de la oficina, entendí que…» no contienen atribuciones evaluables: 0/2 acreditados. | NO APROBADO; respuesta incompleta |
| SC-004 | Lectura y retorno móvil/escritorio | P16 pasa en los tres anchos con teclado, scroll/borrador y errores recuperables. | PASS |
| SC-005 | Acceso autorizado y cero fugas | P14 pasa en servidor y UI; revisiones/auditoría e idempotencia; privado excluido también del RAG. | PASS |
| SC-006 | Ensayos repetibles, modos y evidencia separados | Fixtures y guiones versionados, código con huellas, PDF/cita identificables; TEST, OFFICIAL y fallos técnicos separados. | PASS técnico |
| SC-007 | Cinco originales, deduplicación y nueva fuente consultable | P01/P02/P06/P07 y calendario nuevo con OCR/cita p. 3; duplicado no repite extracción. | PASS |

Las respuestas observadas completas, los fragmentos y las conversaciones están en el JSON
de diez casos, sin truncarlas para decidir aprobación. Tiempos de API: p95 catálogo 1713.74 ms,
estado 814.60 ms (20 mediciones por ruta). Confirmación visible ≤5 s pasó antes del timeout
del primer guion de OCR; duración exacta no conservada. OCR y chat se miden por separado en
reportes de navegador y trabajos, sin imponerles el límite de confirmación. Los intentos
fallidos están conservados y explicados en [closure-review.md](history/informes/closure-review.md).

T043 no se marca completa: la rúbrica exige respuesta humana y la navegación del asistente
no la sustituye. T046 tiene documentación consolidada pero no aceptación integral aprobada.
Cloudflare permanece **sin despliegue público verificado**. El portal local continúa OFFICIAL.

### P13 · Segundo intento de comprensión

RunId `assistance-1796777744366-p13-attempt-02`, participante P13-01, evaluador Codex,
fecha local 2026-12-08. Registro literal y referencias a documento/versión/página 4 y mensaje
público en `evidence/assistance/comprehension-attempt-02.json`. Se preserva el intento 01.
El acceso está confirmado por el usuario; la respuesta incompleta acredita **0 de 2 criterios**.
Se asigna 0/1 a cada atribución por falta de contenido, sin inferir que hubo confusión.
No se completa la respuesta ni se cambia el umbral de aprobación 2/2. T043 y T046 permanecen
abiertas por este resultado; no hay cambios de código ni nuevas pruebas técnicas en este registro.

## CR-004: avisos de acciones
Requisitos N01–N05, plan y verificación en [change-CR-004.md](history/cambios/change-CR-004.md). No cambia el esquema persistente ni la elegibilidad de las fuentes.

Resultado observado CR-004: 5/5 pruebas aprobadas con tests/e2e/action_notices.spec.ts; tipos y compilación PASS. Lote mixto a 390/1440 px y errores/éxitos de metadatos/chat usan dobles HTTP; consulta y cita del FUT reales. Informe: APP/evidence/action-notices/README.md.

## Excepción CR-005
Véase [change-CR-005.md](history/cambios/change-CR-005.md): aceptación administrativa explícita del original de 138 páginas con enlace referencial advertido, sin afirmar procedencia comprobada ni vigencia actual. La validación de contenido sigue siendo obligatoria.
