# Constitución de YachayBot UNSCH

**Versión: 3.0.0 · Ratificación: 2026-12-08 · Modificación: 2026-12-11.**
CR-003 aplica la indicación del usuario: responder preguntas sobre documentos oficiales,
para estudiantes de la UNSCH y personas externas interesadas. Sustituye atención humana,
trámites, tickets y derivaciones por consulta documental exclusivamente. CR-002 mantiene
validación automática por pasaje. La versión 2.0.0 se conserva en
`specs/001-consultar-con-fuentes/history/CR-003/constitution-2.0.0.md`.

## I. Respuestas con fuentes verificables

**Cumplimiento.** Recuperar pasajes pertinentes antes de responder. Cada afirmación sobre
requisitos, fechas, montos o plazos debe estar vinculada al texto que la respalda. Conservar
documento, edición, SHA-256, página física, texto exacto y sección/inciso/coordenadas cuando
existan. La cita abre el original inmutable de esa versión. Una consulta de edición identifica
cuál se está leyendo; afirmar qué regla aplica hoy requiere además ámbito y vigencia comprobados.
El PDF del laboratorio explica el proyecto, no es evidencia normativa de trámites universitarios.
El portal admite solo OFFICIAL emitido/publicado oficialmente por la UNSCH. TEST se reserva a
una instalación aislada, con base, archivos y cuentas separados, sin selección desde el cliente.

**Comprobación.** Preguntar por fotografías del FUT de bachiller: cuatro tamaño pasaporte,
original página 1 inciso d. Abrir cada cita, verificar SHA y texto. Actualizar una versión:
consultas nuevas usan la aplicable y citas antiguas siguen abriendo la versión original.
Excluir evidencias futuras, vencidas, no comprobadas, fallidas o de ámbito distinto cuando
se pregunta por vigencia actual. Una lista de fuentes relacionadas no acredita una afirmación.

## II. Responder lo respaldado y explicar los límites

**Cumplimiento.** Responder la parte comprobada y decir exactamente qué falta confirmar,
sin inventar requisitos, importes ni fechas. Mostrar respaldo alto, medio o información
insuficiente según cobertura. Si el reglamento enumera requisitos y no dice costo, citar
los requisitos e indicar que el costo no consta. Una duda se explica y puede abrirse su
página; no bloquea otros pasajes válidos. No ofrecer enviar solicitudes, crear tickets,
tramitar expedientes ni esperar una respuesta de oficina dentro del producto.
El error técnico se distingue de ausencia de evidencia y permite reintentar.

**Comprobación.** Ensayar pregunta completa, parcial, sin cobertura y fecha ambigua. Afirmaciones
respaldadas tienen cita; las desconocidas quedan explícitas y sin valores inventados.
No aparecen botones de atención ni se crean casos por API; fallos técnicos no producen HIGH.

## III. Preguntar, verificar y conservar el historial

**Cumplimiento.** El recorrido es pregunta → recuperación → respuesta → original citado.
Mis consultas permite recuperar conversaciones propias. Los mensajes y citas antiguos se
conservan; contenido público de antiguas atenciones se identifica como histórico, sin
controles para reactivarlas. Archivar una consulta no borra sus fuentes ni casos heredados.

**Comprobación.** Reabrir una consulta tras cerrar sesión y reiniciar; abrir la misma cita.
Abrir enlaces heredados autorizados, verificar mensajes públicos y ausencia de notas privadas.
Intentar crear, asignar, derivar, responder o cerrar una atención por API: operación retirada.
P13 de comprensión de la oficina y SC-003 anteriores quedan retirados por cambio de alcance,
sin convertir los intentos incompletos en resultados aprobados.

## IV. Dos perfiles operativos y privacidad

**Cumplimiento.** Consultante (estudiante o persona externa con cuenta) pregunta, lee sus
conversaciones y consulta fuentes habilitadas. Administrador gestiona PDFs, versiones,
procedencia, ámbito, vigencia, procesamiento e índices; administra acceso a cuentas.
No se exige correo universitario para consultar con una cuenta. Se mantiene autenticación
para historial privado. No hay perfil operativo de personal de oficina. Los registros
heredados y su autoría permanecen intactos; no se crean nuevas cuentas STAFF ni nuevas áreas.
El servidor verifica permisos por sesión/rol/titular, no solo mediante controles de interfaz.
Notas privadas históricas no se exponen al consultante ni al contexto RAG. Registrar
actor, operación, recurso y fecha de cambios documentales y de acceso.

**Comprobación.** Dos consultantes no acceden a conversaciones/citas ajenas. Un consultante
no gestiona PDFs ni usuarios. Sesión vencida rechazada; cuentas externas usan el mismo
recorrido autorizado. Los dos casos heredados del ensayo se conservan sin nuevas mutaciones.

## V. Diseño centrado en consultar y verificar

**Cumplimiento.** Usar el chat YachayBot del laboratorio como referencia y conservar
legibilidad, jerarquía y navegación móvil. El alcance actualizado prevalece sobre sus
pantallas de oficinas/trámites. Navegación principal: Inicio, Consultar a YachayBot y Mis
consultas. Administración: Documentos y acceso de usuarios. En escritorio leer respuesta
y fuente juntas; en móvil volver de la cita al mensaje, posición y borrador. Teclado y
foco visibles; estados comprensibles de recepción, procesamiento, disponibilidad y error.

**Comprobación.** Abrir dos citas a 390/1440 px y regresar conservando contexto. No hay
bandejas de tickets, asignación ni derivación en el recorrido. Agregar PDF una vez confirma
recepción y arranca el procesamiento sin pegar texto ni usar terminal.

## VI. Calidad, procesamiento automático y costo demostrables

**Cumplimiento.** Conservar cinco originales y sus huellas: FUT bachiller 2 páginas, FUT
título 2, TUPA 194, Estatuto 96 y Calendario 6. PDF.js aprovecha texto digital; Poppler 300 dpi
y Tesseract español procesan escaneos. Checkpoints por página y caché por huella/página/versión
del extractor permiten reanudar y evitar repetir OCR. En cifras y tablas preservar encabezado,
fila, columna, importe, unidad y notas; contrastar regiones críticas con segunda lectura
independiente. Similitud/confianza OCR no basta para validar una cifra. Desacuerdos o falta de
contexto generan pasajes dudosos excluidos de afirmaciones concluyentes. Validación automática
registra método, versión, resultado e identidad de sistema; no inventa revisiones humanas.
Indexar pasajes comprobados automáticamente, sin exigir aprobación por página. Nunca enviar
el PDF completo por pregunta. OCR, embeddings y recuperación locales, presupuesto S/ 0 y
registro de llamadas externas. Justificar decisiones por utilidad, mantenibilidad y prueba.

**Comprobación.** Dos preguntas por PDF, al menos una paráfrasis, diez citas abiertas;
casos parcial, sin cobertura y ambiguo; duplicado reutilizado, carga/reinicio y cambio V1/V2.
Solo declarar cinco consultables con al menos una respuesta positiva verificable de cada uno.
Registrar esperado/observado, fallos, versión, SHA, pasaje, tiempos y proveedor real o doble.

### Tres ensayos constitucionales reproducibles

Solo ISOLATED_TEST/TEST: PDF D-DEMO-BACH-001, versión 1.0, una página, título
«Reglamento ficticio de bachiller para pruebas RAG» y aviso
«DEMOSTRACIÓN: información ficticia, sin validez institucional». Artículo 1:
«Para solicitar el bachiller en esta demostración se requiere: a) constancia de egreso;
b) constancia de no adeudo de biblioteca». No contiene precio ni calendario.
El mismo flujo real de recepción, preparación, índice, búsqueda y citas se usa en el ensayo.

| Pregunta | Resultado esperado |
|---|---|
| ¿Cuáles son los requisitos para solicitar el bachiller según el reglamento de demostración? | Ambos requisitos, alto, cita v1.0 página 1 artículo 1. |
| ¿Qué requisitos necesito para el bachiller y cuánto cuesta? | Ambos requisitos citados, costo no indicado, medio, sin inventar monto ni crear atención. |
| ¿Cuál es la fecha límite de matrícula del semestre 2027-I? | Información insuficiente, sin fecha ni citas ajenas. |

TEST debe identificarse en catálogo/respuesta/visor y jamás recuperarse ni abrirse desde
el portal OFFICIAL. La arquitectura permanece abierta. Esta constitución no autoriza
operar trámites universitarios ni representa validación institucional del proyecto académico.

## Gobernanza

El cambio explícito del usuario prevalece sobre el alcance anterior del laboratorio.
Documentar cambios en constitución, spec, plan, contratos, modelo, tareas y aceptación.
Conservar evidencia histórica; retirar una prueba no equivale a aprobarla. Marcar tareas
solo tras verificación y distinguir aceptación local del despliegue público.
CR-003 es un cambio mayor por retirar una historia de usuario y el perfil operativo de oficina.

### Excepción autorizada CR-005 (2026-12-11)
El usuario autoriza exclusivamente el PDF de 138 páginas identificado en specs/001-consultar-con-fuentes/history/cambios/change-CR-005.md, pese a no coincidir con el enlace. Puede consultarse como edición aportada y aceptada por Administración, con aviso obligatorio en catálogo, respuesta y visor. No se declara procedencia institucional comprobada ni vigencia actual. Mantener original, SHA, cita física y exclusión de pasajes dudosos. Esta excepción explícita prevalece sobre la exigencia de coincidencia oficial para ese archivo; no habilita automáticamente otras discrepancias.
