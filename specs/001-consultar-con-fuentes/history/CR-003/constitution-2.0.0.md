<!--
Informe de impacto de sincronización (temporal; retirar antes de confirmar en Git).
Cambio de versión: plantilla sin ratificar -> 1.0.0 (primera constitución del proyecto).
Principios incorporados: I. Fuentes verificables; II. Respuestas parciales y atención humana;
III. Seguimiento en «Mis consultas»; IV. Permisos por rol; V. Consultar y verificar;
VI. Calidad demostrable.
Secciones incorporadas: contexto y límites; comprobaciones reproducibles; gobernanza.
Secciones eliminadas: ninguna sección de una constitución previamente ratificada.
Sincronización: se reutilizan .specify y .agents sin modificar sus plantillas o habilidades.
Marcadores pendientes: ninguno.
Trabajo posterior: especificación funcional, preparación de documentos de prueba,
validación del corpus institucional y ejecución de las comprobaciones aquí definidas.
Alcance de esta revisión: únicamente este archivo; sin cambios en la aplicación.
-->

# Constitución de YachayBot UNSCH

## Principios fundamentales

### I. Respuestas con fuentes verificables

**Qué debe cumplir.** Antes de responder sobre un trámite académico o administrativo,
el sistema DEBE recuperar fragmentos pertinentes de documentos identificables, validados
y vigentes para la fecha y el ámbito de la consulta. Una versión marcada como activa
no acredita por sí sola autenticidad, vigencia temporal ni pertinencia.

Cada afirmación sobre requisitos, montos o plazos DEBE vincularse a citas que realmente
la sustenten. Cada cita DEBE identificar documento, versión, página real o fragmento estable
y texto de respaldo. Desde la respuesta, el estudiante DEBE poder abrir exactamente la
versión citada y localizar el pasaje correspondiente. Si existe un PDF de origen, también
DEBE poder consultar ese archivo. Un índice de fragmento no es una página del PDF.

Actualizar o reindexar el corpus DEBE conservar la trazabilidad de respuestas anteriores:
una cita histórica no puede cambiar silenciosamente de versión ni perder su fragmento.
Las versiones sustituidas se conservan para consulta histórica y se excluyen de nuevas
respuestas sobre trámites vigentes. Los errores de extracción, validación o indexación DEBEN ser visibles por pasaje. Solo los
pasajes comprobados se habilitan; una duda no bloquea otros pasajes válidos del documento.

**Cómo comprobarlo.** Registrar los fragmentos recuperados y contrastar cada requisito,
monto y plazo de una respuesta con sus citas. Abrirlas desde la conversación y verificar
versión, pasaje y archivo. Publicar una nueva versión y reindexar: las nuevas respuestas
usan la versión aplicable y las antiguas siguen abriendo la original. Una versión vencida,
futura, no validada o con indexación fallida no debe sustentar una respuesta vigente.
Una lista de fuentes relacionadas no sustituye la correspondencia entre afirmación y evidencia.

### II. Respuestas parciales y atención humana

**Qué debe cumplir.** El sistema DEBE responder la parte sustentada e identificar por separado
lo que falta confirmar. No DEBE completar lagunas con conocimiento del modelo, datos de
otras conversaciones o valores ficticios. Si un reglamento enumera los requisitos de
bachiller y omite el costo, DEBE explicar esos requisitos con citas, indicar que el costo
queda por confirmar y ofrecer solicitar ayuda a una oficina.

El respaldo documental DEBE comunicarse con estas categorías y una explicación:

- **Alto:** la evidencia pertinente cubre todas las partes sustantivas de la pregunta.
- **Medio:** cubre parte de la pregunta; se explicita qué está respaldado y qué falta.
- **Información insuficiente:** no hay evidencia pertinente para una respuesta sustantiva
  o un conflicto documental impide determinarla; se explica la limitación y se ofrece ayuda.

Estas categorías expresan cobertura documental, no porcentajes de precisión del modelo.
Un puntaje de similitud o la mera existencia de fragmentos no bastan para declarar respaldo
alto. Las fallas técnicas DEBEN identificarse como tales, sin confundirse con ausencia de
normativa. La atención humana se registra cuando el estudiante la solicita; ofrecerla
no equivale a enviarla.

Los documentos institucionales validados y los datos ficticios de demostración DEBEN
distinguirse en el corpus, la respuesta y el visor. Una respuesta puede tener respaldo alto
respecto de un documento ficticio, pero DEBE mostrar «DEMOSTRACIÓN: información ficticia,
sin validez institucional». El modo demostración no valida los datos sembrados ni permite
mezclarlos silenciosamente con fuentes institucionales.

**Cómo comprobarlo.** Ejecutar los casos parcial y sin evidencia definidos más adelante.
Verificar que se conserva la parte útil respaldada, no se inventan costos, requisitos,
plazos ni citas y la ayuda se ofrece sin crear automáticamente un caso. Repetir con datos
de demo y comprobar su identificación en mensaje y fuente. Simular una falla del proveedor
o del índice y verificar que no produce una falsa respuesta de respaldo alto.

### III. Seguimiento único en «Mis consultas»

**Qué debe cumplir.** El estudiante DEBE poder preguntar, consultar las fuentes, solicitar
atención humana y recibir el estado y la respuesta de la oficina en la misma conversación.
«Mis consultas» DEBE ser el único punto de seguimiento del portal estudiantil y DEBE
reabrir la conversación específica seleccionada, con su historial persistente.

La sección estudiantil «Mis tickets» DEBE ser sustituida por este recorrido. Un caso
interno puede conservar identificador y estados propios, pero no exige al estudiante
seguir otra bandeja o volver a escribir su consulta. La derivación DEBE mantener el vínculo
con la conversación y la evidencia pertinente. Las notificaciones dirigen a esa conversación.

El personal DEBE conservar su bandeja, asignación, derivación entre áreas, respuestas públicas,
notas internas y cierre de casos. El estudiante DEBE ver el estado, la oficina responsable
y las respuestas públicas; las notas internas no forman parte de su historial.

**Cómo comprobarlo.** Como estudiante, preguntar, abrir una cita y solicitar ayuda. Como
personal autorizado, asignar, responder, derivar y cerrar el caso. Volver a «Mis consultas»,
seleccionar esa consulta y recargar: el mismo hilo DEBE conservar mensajes, citas, estado
y respuesta humana, sin notas internas ni un segundo seguimiento en «Mis tickets».
Comprobar que reintentar una solicitud no duplica conversaciones o casos y que el personal
conserva su bandeja y sus operaciones.

### IV. Permisos comprobados por el servidor

**Qué debe cumplir.** El servidor DEBE verificar autenticación y autorización por rol y
por recurso en cada operación de lectura y escritura:

- **Estudiante:** accede a sus consultas, mensajes y casos vinculados, y a las fuentes
  publicadas correspondientes. No accede a consultas ajenas ni a notas internas.
- **Personal administrativo:** atiende los casos que le corresponden por área o asignación
  autorizada; responde, asigna o deriva dentro de su alcance, registra notas internas
  y cierra casos. No adquiere facultades de administración global.
- **Administrador global:** gestiona usuarios, áreas y documentos, incluidas sus versiones,
  validación, vigencia e indexación, y supervisa las operaciones globales autorizadas.

Ocultar controles no sustituye la autorización. El servidor DEBE comprobar la propiedad
de una conversación antes de leer su historial o añadir mensajes, y el alcance del
personal antes de mostrar o modificar un caso. Las notas internas DEBEN quedar fuera
de respuestas API, notificaciones y contexto RAG accesibles al estudiante. Las operaciones
de administración y atención DEBEN registrar actor, acción, recurso y fecha para auditoría.

**Cómo comprobarlo.** Usar dos estudiantes, personal de dos áreas y un administrador.
Modificar identificadores en solicitudes directas a la API y probar lectura, envío de
mensajes, asignación, derivación y cierre. Las operaciones fuera de alcance DEBEN rechazarse
sin revelar datos; las permitidas DEBEN funcionar y quedar registradas. Examinar las cargas
API del estudiante y el contexto del asistente para confirmar ausencia de notas internas.
Repetir sin sesión y con sesión vencida: los recursos privados no deben ser accesibles.

### V. Diseño centrado en consultar y verificar

**Qué debe cumplir.** Las pantallas YachayBot del laboratorio son la referencia visual principal:
acceso directo a la pregunta, historial, conversación, fuentes y portales por rol. El nuevo
seguimiento único prevalece sobre los accesos «Mis tickets» del prototipo. CampusFlow aporta
jerarquía visual, listas legibles, estados explícitos y navegación móvil; su gestión de
tareas o cursos no amplía el alcance de la mesa de ayuda.

En escritorio, el estudiante DEBE poder leer la respuesta junto a su fuente y reconocer
qué afirmación verifica. En móvil, DEBE poder abrir la cita, consultar el pasaje y regresar
al mismo mensaje conservando conversación, posición de lectura y texto en edición.
El respaldo y el carácter demostrativo DEBEN expresarse con texto, sin depender solo del
color. La navegación y las citas DEBEN funcionar con teclado y foco visible.

**Cómo comprobarlo.** Recorrer una respuesta con varias citas en escritorio y móvil,
registrando navegador y dimensiones. Confirmar lectura simultánea de respuesta y fuente
en escritorio; en móvil, abrir y cerrar cada cita sin perder mensaje ni borrador. Probar
teclado, listas con títulos largos y estados vacío, cargando y error, sin truncar información
necesaria ni ocultar las acciones de consulta.

### VI. Calidad demostrable y decisiones justificadas

**Qué debe cumplir.** La prioridad del curso de Construcción de Software es un RAG que funcione
y cuya evidencia pueda comprobar el estudiante. La arquitectura, el paradigma, el proveedor
de modelos y la tecnología de búsqueda permanecen abiertos. Cada decisión relevante DEBE
justificarse por utilidad para los recorridos, mantenibilidad, facilidad de prueba y costo
de complejidad, indicando alternativas y consecuencias. La tecnología del prototipo no
constituye una obligación arquitectónica.

La entrega DEBE demostrar extracción, fragmentación, indexación, recuperación, generación,
citas y consulta de fuentes como flujo integrado. El código presente, las capturas, los
datos precargados o una prueba que solo devuelve resultados de búsqueda no demuestran
el funcionamiento completo. Los tres casos siguientes DEBEN ser reproducibles; se evalúan
por contenido y trazabilidad, sin exigir redacción idéntica del modelo.

**Cómo comprobarlo.** Registrar decisiones técnicas y ejecutar los tres casos con corpus
y configuración declarados. Conservar pregunta, evidencia recuperada, respuesta, respaldo
y resultado de apertura de cada cita. Verificar también persistencia tras recarga,
continuidad con atención humana y permisos. Toda afirmación de cumplimiento DEBE distinguir
inspección estática de ejecución documentada.

## Contexto, referencias y límites

YachayBot UNSCH es una mesa de ayuda universitaria inteligente para consultas académicas
y administrativas, desarrollada para el curso de Construcción de Software. El laboratorio
describe tres roles: estudiante, personal administrativo y administrador global. Centraliza
la consulta documental y facilita atención humana sin reemplazar a las oficinas.

Referencias examinadas para esta primera constitución:

- `C:/Users/HP/Downloads/Laboratorio 02 Zapata (1).pdf`: propuesta y objetivos en páginas 2-3;
  interfaces y roles en páginas 4-7; demostración y advertencias sobre datos no validados
  en páginas 8-12. Describe el proyecto y el diseño; no es normativa para resolver trámites.
- `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/`: base existente,
  incluidos `server/rag/`, `server/gemini.ts`, `prisma/`, los portales y el visor.
  Su implementación se contrasta con esta constitución; no se presume conforme.
- `stitch_campusflow_student_task_dashboard/stitch_campusflow_student_task_dashboard/`:
  imágenes, HTML y `academic_precision/DESIGN.md` como referencia visual complementaria.

Las respuestas institucionales requieren documentos normativos con procedencia identificable,
autoridad emisora, versión, vigencia y validación registrada. Esta revisión no acredita
un corpus normativo oficial. Los títulos de reglamentos, resoluciones, costos y plazos
de los datos iniciales se tratan como demostrativos hasta su validación documental.

Esta primera etapa establece acuerdos de gobierno y aceptación. Reutiliza `.specify` y
`.agents`, conserva el código y deja la especificación funcional para el siguiente turno.
No fija contratos API, pantallas adicionales ni una arquitectura nueva.

## Comprobaciones reproducibles y revisión de entregas

**Preparación común.** En una futura ejecución, preparar un corpus de prueba aislado del
corpus institucional y de los datos iniciales. Registrar versión de aplicación, fecha de
evaluación, proveedor y modelo, configuración de extracción y búsqueda, modo de respaldo
técnico y huella del documento. Iniciar una conversación vacía por caso. Los casos DEBEN
pasar por la ingesta y recuperación reales; no se inyectan respuestas esperadas ni se elude
el buscador. No se ejecutan sobre datos de usuarios reales.

**Documento controlado D-DEMO-BACH-001, versión 1.0.** Preparar un PDF digital de una página,
titulado «Reglamento ficticio de bachiller para pruebas RAG», con identificador, versión
y rótulo «DEMOSTRACIÓN: información ficticia, sin validez institucional». Su único contenido
sustantivo será:

> Artículo 1. Para solicitar el bachiller en esta demostración se requiere:
> a) constancia de egreso; b) constancia de no adeudo de biblioteca.

No contiene costos, plazos ni información de matrícula. En el entorno de prueba, fijar
vigencia simulada desde 2026-01-01 hasta 2026-12-31 inclusive y fecha de evaluación 2026-12-08.
Debe ser el único documento elegible para recuperación. La vigencia simulada no constituye
validación institucional. Conservar archivo exacto, huella, página 1 y fragmentos indexados.
Este documento queda definido como material de prueba por preparar; aún no se ha creado
ni indexado.

1. **Pregunta completamente respaldada.** Documento: D-DEMO-BACH-001, versión 1.0, página 1,
   artículo 1. Pregunta: «Según el reglamento de demostración, ¿cuáles son los requisitos
   para solicitar el bachiller?». Resultado esperado: enumerar únicamente constancia de
   egreso y constancia de no adeudo de biblioteca; respaldo **alto** respecto del documento
   de demostración; rótulo de información ficticia y cita que abra la versión 1.0, página 1,
   artículo 1. No añadir montos, plazos ni requisitos.
2. **Pregunta respaldada parcialmente.** Documento: el mismo D-DEMO-BACH-001, versión 1.0,
   sin tarifario ni otra fuente. Pregunta: «Según el reglamento de demostración, ¿qué
   requisitos necesito para el bachiller y cuánto cuesta?». Resultado esperado: explicar
   los dos requisitos y citarlos; declarar «El costo queda por confirmar porque el documento
   no lo indica» o equivalente; respaldo **medio** y oferta de solicitar ayuda a una oficina
   en la misma conversación. No inventar un monto, afirmar gratuidad ni descartar la parte
   respaldada. Mantener el rótulo de demostración.
3. **Pregunta sin evidencia suficiente.** Documento disponible: D-DEMO-BACH-001, versión 1.0;
   no existe calendario de matrícula en el corpus. Pregunta: «¿Cuál es la fecha límite de
   matrícula del semestre 2027-I?». Resultado esperado: **información insuficiente**,
   explicación de la falta de evidencia y oferta de atención humana. No proponer fechas
   ni presentar el artículo de bachiller como respaldo de matrícula; no adjuntar citas
   aparentes de una respuesta inexistente. Mantener el contexto de demostración.

**Registro y aceptación.** Por caso, guardar identificador de ejecución, pregunta, corpus
y huellas, fragmentos recuperados, versiones, respuesta, citas y veredicto con motivo.
La prueba falla ante afirmaciones sustantivas sin respaldo, citas que no abren su versión,
etiquetas de respaldo equivocadas o datos ficticios presentados como oficiales. Repetir
los casos tras cambios en ingesta, búsqueda, generación o citas; declarar por separado
resultados con proveedor configurado y con mecanismos de respaldo técnico.

Antes de afirmar que la aplicación informa sobre trámites reales, repetir estas clases
de comprobación con documentos institucionales validados y preguntas derivadas de su
contenido real. El éxito sobre D-DEMO-BACH-001 demuestra comportamiento técnico, no
la autenticidad del corpus ni la exactitud de reglas universitarias reales.

Cada entrega DEBE registrar también los resultados de los recorridos y permisos de los
principios III-V. Los fallos se mantienen visibles como pendientes; no se declara terminada
una funcionalidad que incumple trazabilidad, autorización o continuidad de atención.

## Gobernanza

Esta constitución rige especificación, planificación, implementación y revisión. Ante
diferencias con prototipos o código prevalecen sus principios. Las futuras especificaciones,
planes y tareas DEBEN identificar los principios afectados y las evidencias de cumplimiento,
reutilizando el flujo de Spec Kit instalado.

Toda modificación DEBE documentar motivo, principios afectados, consecuencias y trabajo
de adaptación. Los responsables del proyecto deben revisar y aprobar la modificación
antes de considerarla ratificada. La revisión de cada entrega DEBE contrastar los seis
principios y registrar incumplimientos. Una limitación de demo no permite declarar
cumplimiento ficticio.

La versión sigue MAYOR.MENOR.PARCHE: MAYOR para eliminar o redefinir obligaciones de forma
incompatible; MENOR para añadir principios o ampliar obligaciones compatibles; PARCHE para
aclaraciones sin cambio de obligaciones. Toda enmienda actualiza la fecha de modificación
y conserva la ratificación inicial. La versión 1.0.0 establece la primera constitución
con los acuerdos solicitados y sustituye una plantilla sin ratificar.

**Versión**: 2.0.0 | **Ratificación**: 2026-12-08 | **Última modificación**: 2026-12-08

## Enmienda CR-002 ratificada por el usuario — 2026-12-08

Esta enmienda redefine la habilitación documental de los principios I, II y VI y prevalece
sobre la obligación anterior de revisión/publicación humana por página. Se conservan los
seis principios, la fecha de ratificación y las revisiones históricas; no se reclasifica una
revisión automática como humana. La versión anterior se conserva en la evidencia CR-002.

**Qué debe cumplir.** Recepción, extracción, validación de pasajes, indexación y disponibilidad
de una edición oficial DEBEN ser automáticas, para los cinco PDF iniciales y cargas futuras.
Cada pasaje DEBE quedar como validado automáticamente, dudoso, excluido con motivo o con
revisión humana histórica. El registro automático DEBE incluir método, versión, resultado,
identidad de sistema, huella, página, texto y coordenadas disponibles. No exige aprobación
humana para servir otros pasajes comprobados. Cifras, fechas, requisitos y plazos escaneados
requieren contraste regional independiente y relación comprobable con contexto, fila,
modalidad, encabezado, unidad y notas. Confianza OCR o similitud no bastan. Una discrepancia,
un encabezado ausente o ambigüedad excluyen la afirmación concluyente y producen un aviso
localizable. La lectura de una edición no prueba qué regla aplica hoy: las preguntas de
vigencia requieren además ámbito y vigencia comprobados. No inventar vigencia a partir de
la fecha de carga. Las citas anteriores conservan su versión y pasaje.

**Cómo comprobarlo.** Dos preguntas reales por PDF, al menos una parafraseada; diez citas
abiertas sobre el original, más duda de fecha, falta de cobertura y respaldo parcial.
Repetir tras reinicio, verificar copia idéntica sin repetir extracción y coexistencia de
pasajes dudosos/consultables. Registrar llamadas externas y presupuesto S/ 0: OCR, embeddings
y recuperación locales por defecto, sin PDF completo enviado por consulta. Solo declarar
5 de 5 consultables tras obtener una respuesta positiva verificable de cada documento.
Esto no acredita la finalización de atención humana ni del proyecto completo.
