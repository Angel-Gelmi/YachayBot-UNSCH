> **Organización modular:** esta carpeta es propietaria del chat, recuperación y citas. Los apartados transversales del documento original conservan contexto; el [índice de funcionalidades](../README.md) define la propiedad actual. No reactivar alcance retirado por CR-003.

> **Alcance vigente CR-003 · 2026-12-11 · constitución 3.0.0.** YachayBot responde preguntas
> sobre PDFs oficiales para estudiantes y personas externas con cuenta. Se retiran atención
> de oficinas, tickets, derivaciones y la prueba humana P13/SC-003. Los apartados anteriores
> relativos a esas funciones se conservan como historia, no como obligaciones vigentes.
> Validación automática, citas, originales, permisos y presupuesto de CR-002 se conservan.
> Regla y aceptación actuales: [change-CR-003.md](history/cambios/change-CR-003.md). Evidencia previa intacta.

# Especificación funcional · Consultar trámites con fuentes y continuar la atención

> **Regla vigente CR-002 (2026-12-08), constitución 2.0.0.** La habilitación se decide por
> pasaje validado automáticamente; no requiere aprobación ni publicación humana por página.
> Los apartados previos que exigen todas las páginas aprobadas/publicación manual describen
> el diseño sustituido y se conservan como trazabilidad. La revisión humana histórica no se
> modifica. Consulta de edición identificada y consulta de regla vigente tienen filtros distintos.
> Implementación/aceptación del cambio: [change-CR-002.md](history/cambios/change-CR-002.md).


**Funcionalidad** 001-consultar-con-fuentes · **Creación** 2026-12-08 · **Estado** Lista para planificación  
**Proyecto** YachayBot UNSCH, Construcción de Software · [Constitución 1.0.0](../../.specify/memory/constitution.md)

El estudiante necesita saber qué dispone una norma, comprobar dónde lo dice y acudir a una oficina cuando la evidencia resulte insuficiente. Este incremento cubre el recorrido desde la publicación de una fuente hasta la lectura de una respuesta institucional o humana.

## Escenarios de usuario y pruebas

### Historia 1 · Preguntar y comprobar la respuesta (P1)

Desde Inicio, el estudiante abre una consulta y pregunta en sus propias palabras. Puede identificar qué está documentado, qué queda pendiente y consultar el pasaje citado. Es la primera prioridad porque de esa comprobación depende la utilidad de la mesa de ayuda.

**Prueba independiente.** Usar exclusivamente el documento ficticio D-DEMO-BACH-001, versión 1.0, página 1, artículo 1. Aplicar la vigencia simulada y la fecha de evaluación de la constitución. Iniciar una conversación nueva por fila. Cada respuesta y su fuente de ensayo llevan el rótulo «DEMOSTRACIÓN: información ficticia, sin validez institucional».

| Caso | Dado | Cuando el estudiante pregunta | Entonces |
| --- | --- | --- | --- |
| A1 · Completo | El artículo enumera dos requisitos | ¿Cuáles son los requisitos para solicitar el bachiller según el reglamento de demostración? | Indica constancia de egreso y constancia de no adeudo de biblioteca. El respaldo es alto. La cita abre la versión 1.0 en la página 1 y permite verificar ambos requisitos. |
| A2 · Parcial | El mismo artículo omite el precio | ¿Qué requisitos necesito para el bachiller y cuánto cuesta? | Cita ambos requisitos, indica que el costo queda por confirmar, muestra respaldo medio y ofrece atención humana. Descarta cualquier monto o afirmación de gratuidad. |
| A3 · Insuficiente | El único documento trata de bachiller | ¿Cuál es la fecha límite de matrícula del semestre 2027-I? | Explica que las fuentes disponibles no permiten determinar la fecha, muestra «Información insuficiente» y ofrece atención. Omite fechas estimadas y citas ajenas. |
| A4 · Lectura | Una respuesta contiene dos afirmaciones con pasajes distintos | Abre cada cita y vuelve a la conversación | Cada cita identifica su afirmación y abre el pasaje correcto. En escritorio lee respuesta y fuente juntas. En móvil vuelve al mismo mensaje, posición y borrador. |
| A5 · Disponibilidad | La consulta de fuentes falla temporalmente | Se formula una pregunta | Se indica el fallo temporal, se conserva la pregunta y se ofrece reintentar. Un fallo técnico no justifica declarar ausencia de normativa. |

### Historia 2 · Obtener ayuda dentro de «Mis consultas» (P1)

El estudiante decide si solicita intervención después de leer una respuesta parcial o insuficiente. El personal recibe el contexto en su bandeja y el estudiante sigue el caso donde hizo la pregunta. Tiene prioridad alta porque permite resolver lo que los documentos dejan abierto.

**Prueba independiente.** Partir de una conversación guardada con una pregunta sobre un costo sin confirmar. Usar un estudiante, dos áreas y una persona autorizada en cada área.

| Caso | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| A6 · Solicitud | Se ha ofrecido ayuda | El estudiante primero vuelve al historial y después decide solicitar ayuda dos veces sobre el mismo asunto abierto | Antes de solicitarla no hay caso. Después existe una única atención vinculada al hilo original con la pregunta y su evidencia. |
| A7 · Traspaso | Una oficina recibe el caso | El personal autorizado lo asigna, añade una nota interna y lo deriva a otra área autorizada | La oficina receptora encuentra el contexto. El estudiante ve el nuevo estado y la oficina responsable. La nota sigue siendo interna. |
| A8 · Respuesta | La oficina receptora responde públicamente y cierra | El estudiante abre la notificación, vuelve a iniciar sesión y selecciona la consulta | Los tres accesos llevan al mismo hilo, con respuesta identificada como humana, oficina, estado y citas anteriores. |
| A9 · Acceso privado | Hay dos estudiantes, dos áreas y un caso asignado | Se intenta consultar o modificar el caso desde otra cuenta sin autorización, mediante un enlace directo o con sesión vencida | Se deniega la operación, se preserva el caso y se mantiene privada su información. El personal autorizado puede seguir atendiéndolo. |
| A10 · Atención anterior | El estudiante conserva un enlace a una atención propia previa | Abre el enlace o busca el caso en «Mis consultas» | Reconoce el caso por asunto, oficina y estado y accede a su historial, incluso si comenzó sin conversación. Se conserva una sola atención. |

### Historia 3 · Cargar documentos oficiales y mantener sus versiones (P1)

Administración registra el documento y su procedencia, revisa la versión y la publica para su ámbito y vigencia. El catálogo inicial y la carga posterior permiten que el asistente siga respondiendo con documentos oficiales cuando la universidad publique cambios.

**Prueba independiente.** Usar dos versiones ficticias con un requisito distinto y fechas de aplicación conocidas, más una copia ilegible.

| Caso | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| A11 · Publicación | Administración recibe un documento | Registra autoridad, ámbito, versión, vigencia y carácter institucional o de ensayo, y verifica su preparación | Puede consultar el estado y publicar para el ámbito correspondiente. Una versión incompleta o fallida muestra el motivo y queda fuera de las respuestas nuevas. |
| A12 · Sustitución | Hay una consulta resuelta con la primera versión | Se publica la sucesora aplicable y se vuelve a preparar la búsqueda documental | Una nueva pregunta obtiene la regla vigente. Desde la consulta anterior todavía abre el texto y el archivo originales. |
| A13 · Responsabilidad | Existen cuentas con roles y áreas diferentes | Administración cambia una asignación autorizada y el personal gestiona un caso | La autorización efectiva refleja el cambio. La revisión de actividad identifica actor, acción, recurso y fecha en ambas operaciones. |
| A14 · Primera apertura | La instalación dispone de los cinco originales del inventario | Administración entra por primera vez en Documentos y luego reinicia el sistema | Encuentra los cinco PDF con sus archivos, procedencia, versión y estado persistentes. Puede abrirlos sin cargarlos a mano. Una segunda inicialización conserva exactamente una copia de cada versión. |
| A15 · Carga individual o múltiple | Administración elige archivos reales desde su equipo | Envía un lote que incluye el TUPA de 39 943 743 bytes, un duplicado y un archivo inválido | Cada archivo tiene un resultado independiente. La confirmación de recepción solo aparece después de guardar el original. El duplicado identifica la versión existente y el inválido explica el problema. Al recargar se pueden recuperar los estados de los archivos recibidos. |
| A16 · Escaneo y nueva versión | Una versión publicada sigue siendo aplicable y se carga una sucesora escaneada | El reconocimiento queda pendiente o falla en una página con una tabla de fechas | Se indica la versión y página afectadas, el motivo y cómo retomar la revisión. La edición pendiente no sustituye a la publicada. Si la anterior caduca, el chat informa la falta de respaldo vigente. |
| A17 · Publicación comprobable | La nueva versión tiene procedencia comprobada, páginas legibles y vigencia aplicable | Administración la publica y abre una consulta nueva tras reiniciar | El chat usa y abre la página de la edición publicada. Una consulta anterior mantiene su cita original. El catálogo conserva fecha y responsable de la actualización. |

### Casos límite

- Ante fuentes vigentes incompatibles para el mismo ámbito y fecha, explicar la discrepancia, identificar los pasajes en conflicto y ofrecer ayuda. Cuando el conflicto impide determinar la respuesta, corresponde «Información insuficiente».
- Una versión futura, vencida, no validada o de ámbito distinto queda excluida como fundamento de una regla vigente. Un pasaje que solo comparte palabras con la pregunta tampoco la respalda.
- Si el visor falla, identificar la cita afectada y ofrecer reintentar sin perder la conversación. Si el estudiante intenta eliminar una conversación con atención abierta, conservarla y explicar cómo seguirla.
- Si no se identifica una oficina de destino, mostrar «Pendiente de asignación» y hacer visible el caso al personal autorizado para clasificarlo. La recepción por una oficina se comunica cuando existe una asignación efectiva.

## Requisitos

### Requisitos funcionales

| ID | Resultado exigido | Aceptación |
| --- | --- | --- |
| FR-001 | Permitir preguntar desde Inicio, recuperar la conversación elegida al volver y distinguir los mensajes del estudiante, del asistente y del personal. | A1, A8 |
| FR-002 | Para cada afirmación sobre requisitos, montos o plazos, vincular evidencia pertinente al ámbito y fecha. La cita identifica documento, versión, página real o fragmento estable y pasaje. Si existe PDF original, permitir abrirlo. | A1–A4, A12 |
| FR-003 | Calificar y explicar la cobertura con «Alto», «Medio» o «Información insuficiente» según qué partes cuentan con evidencia. Resolver según A1–A3 y el caso de conflicto. | A1–A3, conflicto documental |
| FR-004 | Distinguir la falta de evidencia del fallo temporal; conservar la pregunta y permitir reintentar. Aplicar el mismo estándar de respaldo cuando se utilice un mecanismo alternativo de respuesta. | A3, A5, fallo de visor |
| FR-005 | Identificar el material de ensayo en el catálogo, la respuesta y el visor. Toda consulta del portal estudiantil utiliza exclusivamente documentos emitidos o publicados oficialmente por la UNSCH, validados para el trámite, la fecha y el ámbito. Cada cita permite identificar la publicación oficial, su versión y el pasaje exacto. El material ficticio se reserva a pruebas técnicas aisladas. | A1–A3, A11 |
| FR-006 | Abrir atención humana solo por solicitud del estudiante y conservar un único caso abierto por solicitud, su conversación y su evidencia ante reintentos. | A6 |
| FR-007 | Ofrecer «Mis consultas» como único seguimiento estudiantil, con estado, oficina, respuestas públicas y enlaces de notificaciones e historiales antiguos que conduzcan a la consulta correspondiente. | A6, A8, A10 |
| FR-008 | Permitir al personal autorizado clasificar, asignar, derivar, responder, anotar y cerrar desde su bandeja. Excluir las notas internas de todo contenido que llegue al estudiante, incluidas notificaciones y respuestas del asistente. | A7–A9, caso sin oficina |
| FR-009 | Aplicar permisos de lectura y modificación por sesión, titularidad, rol y área incluso con acceso directo. Reservar la gestión global de usuarios, áreas y publicaciones a Administración y registrar las acciones administrativas y de atención. | A9, A11, A13 |
| FR-010 | Conservar versiones y procedencia, permitir revisar la preparación o repetirla y preservar la evidencia histórica al cambiar el documento aplicable. | A11–A12 |
| FR-011 | En escritorio permitir lectura simultánea y en móvil conservar el lugar al volver de la fuente. Hacer operables las citas con teclado, foco visible y etiquetas de texto. Mostrar estados vacío, carga y error, con acciones accesibles incluso con títulos largos. | A4–A5, SC-004 |
| FR-012 | Permitir revisar cada ensayo desde la pregunta hasta las fuentes recuperadas, respuesta y apertura de citas. Registrar el corpus, la fecha, las versiones, las huellas de los documentos y el modo de ejecución para poder repetirlo. | A1–A5, SC-001 |
| FR-013 | Precargar los cinco originales del inventario institucional con sus metadatos y su estado real. Repetir la carga inicial conserva documentos posteriores y evita duplicados. | A14, A17 |
| FR-014 | Ofrecer en Administración las acciones «Subir PDF» y «Subir nueva versión». Aceptar uno o varios archivos, conservar los originales y mostrar por archivo la fecha, quién lo incorporó, fuente oficial, versión, estado y resultado. Admitir los cinco originales completos. | A14–A16 |
| FR-015 | Distinguir recibido, extracción, validación automática, pasajes disponibles/dudosos y error recuperable. Analizar todas las páginas; contrastar regiones críticas y habilitar solo pasajes comprobados sin aprobación humana obligatoria. Conservar contexto y procedencia de cada afirmación. | A15–A17, CR-002 |

### Entidades principales

- **Consulta y mensaje.** La consulta pertenece a un estudiante. Cada mensaje conserva autor, contenido y relación con las citas o la intervención pública que lo acompañan.
- **Documento, versión y cita.** El documento identifica a la autoridad emisora. La versión establece procedencia, validez, ámbito y estado de preparación. La cita enlaza una afirmación con un pasaje de esa versión.
- **Atención y área.** Una solicitud enlaza con la consulta y registra oficina, responsable, estado y actividad. Cada intervención distingue el contenido público de las notas internas.
- **Persona y autorización.** El rol y el alcance de la asignación determinan qué recursos puede consultar o modificar la persona. El registro de actividad permite revisar quién realizó cada operación.

## Criterios de éxito

### Resultados medibles

- **SC-001.** Los tres ensayos de la constitución producen 3 de 3 resultados esperados. Cada requisito, monto o plazo afirmado puede verificarse en su cita. El ensayo registra cero fechas, precios o requisitos añadidos sin respaldo. Se valoran contenido y trazabilidad, independientemente de la redacción. Además, en el ensayo con el FUT oficial de bachiller, verificar 3 de 3 casos: consulta sobre fotos con cita a la página 1, consulta mixta sobre fotos y precio comercial sin inventar el precio, y consulta privada sin evidencia documental. Registrar qué fuente oficial puede abrir el estudiante en cada afirmación respaldada.
- **SC-002.** Tras sustituir la fuente, las dos consultas de A12 abren sus respectivas versiones y pasajes. Cada una conserva el archivo correspondiente. Las cinco situaciones de exclusión (futura, vencida, sin validar, fallida o de otro ámbito) aportan cero fundamentos a respuestas sobre reglas vigentes.
- **SC-003.** En A6–A8 un estudiante completa la derivación con una sola solicitud efectiva y localiza la contestación de la oficina después de volver a ingresar. Puede identificar con sus propias palabras qué respondió la fuente y qué confirmó la oficina.
- **SC-004.** En dos recorridos de aceptación, uno a 390 px y otro a 1440 px, se pueden abrir dos citas, identificar el pasaje y retomar la pregunta con el borrador íntegro. Con teclado se alcanza cada acción y se distingue el foco. Se repite la lectura con un título largo y se identifica el estado al cargar, al fallar y con historial vacío.
- **SC-005.** Con dos estudiantes, dos áreas, una cuenta de administración y una sesión vencida, las operaciones permitidas de A7–A13 se completan y las operaciones fuera de alcance revelan cero mensajes privados, notas o datos del caso. El historial de actividad permite atribuir cada cambio probado.
- **SC-006.** El evaluador puede repetir cada ensayo con el mismo corpus y contrastar el resultado con el pasaje esperado. Los resultados con fuente ficticia, fuente institucional y servicio temporalmente indisponible se identifican por separado.

- **SC-007.** En una instalación nueva aparecen 5 de 5 originales sin intervención manual. La segunda inicialización añade cero duplicados. En un lote, cada archivo tiene un desenlace identificable. La disponibilidad para el chat se comprueba con una consulta sobre la nueva versión y la apertura de la página citada.

## Supuestos, dependencias y alcance

- Principios I y II de la constitución se verifican en A1–A5 y A11–A12; III y IV en A6–A13; V en A4 y SC-004; VI en FR-012, SC-001 y SC-006.
- El ensayo inicial requiere preparar D-DEMO-BACH-001 en un corpus aislado. Fecha de evaluación 2026-12-08, vigencia ficticia del 2026-01-01 al 2026-12-31 inclusive. El PDF del laboratorio orienta requisitos y diseño. La demostración a estudiantes y la aceptación funcional requieren repetir los tres niveles de cobertura con documentos oficiales de la UNSCH. El [inventario de fuentes](../../docs/fuentes-oficiales-unsch/README.md) registra las primeras cinco descargas. Antes de incorporar una página escaneada se comprueba su legibilidad y la correspondencia entre el texto y el original.
- Se adopta como supuesto operativo que las solicitudes sin área pasan a clasificación autorizada y que una atención abierta permanece en el historial. La gestión de enlaces antiguos solo aplica si existen casos previos.
- Las vistas por rol del laboratorio orientan la composición. De CampusFlow se toman listas legibles, jerarquía y navegación móvil. La gestión de FAQ, la analítica global y otros módulos del laboratorio quedan para incrementos posteriores. Este alcance comprende la auditoría y gestión de usuarios, áreas y documentos necesarias para el recorrido descrito.
- Este documento define criterios de aceptación. La ejecución y sus resultados corresponden a la fase de implementación.

## CR-004: avisos de acciones
Requisitos N01–N05, plan y verificación en [change-CR-004.md](history/cambios/change-CR-004.md). No cambia el esquema persistente ni la elegibilidad de las fuentes.

## Excepción CR-005
Véase [change-CR-005.md](history/cambios/change-CR-005.md): aceptación administrativa explícita del original de 138 páginas con enlace referencial advertido, sin afirmar procedencia comprobada ni vigencia actual. La validación de contenido sigue siendo obligatoria.

## CR-006: respuesta pertinente y breve
Aplicar [CR-006](history/cambios/change-CR-006.md): selección local de oraciones y fragmentos pertinentes, citas textuales intactas y condiciones conservadas. Sin nuevos servicios de pago ni cambios de esquema.
