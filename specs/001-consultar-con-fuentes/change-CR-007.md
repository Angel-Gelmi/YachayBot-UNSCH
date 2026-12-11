# CR-007 — Consulta de la serie 100 del PDF aportado

Pregunta literal del usuario: «Cuantos cursos llevan los estudiantes de ingenieria de sistemas de la serie 100».

## Estado comprobado
PDF e58ed269-425e-436b-bfa7-754dc1d1f1d2, versión copia-c04dba044654: READY, 138 páginas clasificadas, 170 pasajes AUTO_VALIDATED y 139 DOUBTFUL. La tabla de semestres 100 impar/par ocupa las páginas físicas 26 y 27 y está DOUBTFUL por discrepancias entre lecturas. No se cambió su clasificación ni se inventó una revisión humana.

## Corrección aplicada
La recuperación y composición conservan el identificador numérico de serie/semestre como restricción. Una página genérica sobre Ingeniería de Sistemas o de otra serie ya no se usa para contestar ese conteo. Si la tabla correspondiente es dudosa, se explica específicamente por qué no se confirma el total y se ofrece el original. No hay respuestas por trámite codificadas.

## Verificación observada
- Ocho pruebas unitarias/relevancia aprobadas; tipos y compilación correctos.
- Pregunta exacta ejecutada mediante runQuery contra la base real: NO_EVIDENCE, cero citas concluyentes, referencia dudosa a página 26 de la versión correcta. Mensaje: «No puedo confirmar el número de cursos de la serie 100: la tabla correspondiente tiene diferencias de lectura y todavía no ofrece evidencia validada para contar las asignaturas».
- Navegador: estudiante abre el hilo persistido y el pasaje dudoso en página física 26. Captura local APP/evidence/series100/page26.png. La primera prueba de navegador falló al buscar una cuenta que no estaba en el archivo de credenciales; se corrigió la carga de la cuenta local y se repitió con éxito.
- Servidor de producción local reiniciado con la corrección. Sin llamadas externas de generación durante el ensayo.

## Pendiente real
Resolver la extracción estructurada de las tablas de páginas 26–27, contrastar ambas lecturas y computar el total por semestre sin confundir cursos con créditos. Todavía no existe una respuesta positiva acreditada para el conteo solicitado. Otras consultas exploratorias sobre el currículo devolvieron falsos conflictos entre pasajes distintos: falta ajustar esa comparación y evaluar consultas del documento, sin marcarlo como resuelto.

## Ampliación comprobada: conteo de la serie 100

Se cotejaron visualmente los PNG de 300 dpi de las páginas físicas 26 y 27. Resultado: columna N.º 1–6 para impar y 1–5 para par, con fila 6 en página 27. Se contrastó con Tesseract spa PSM6 aplicado solamente a la columna N.º, después de retirar las líneas de cuadrícula con OpenCV: ambas lecturas coinciden. El primer OCR regional de tablas completas todavía fallaba; no se usó para validar campos discrepantes.

Se añadieron dos pasajes acotados al índice con método `system-visual-plus-column-ocr/1.0.0`, actor `SYSTEM_ASSISTANT_VISUAL_REVIEW`, `humanReview:false`, huella original, coordenadas, lecturas regionales y páginas de continuidad. Solo se valida la enumeración; los 139 pasajes dudosos anteriores conservan su estado. Total ahora: 172 pasajes validados. Esta es una intervención del asistente registrada, no una mejora automática del OCR de todos los documentos.

`table-count.ts` calcula la cantidad desde enumeraciones continuas verificadas, exige ambos semestres para un total, evita duplicados y mezcla de versiones, y permite consultar cada semestre. No contiene preguntas o respuestas específicas. El resultado derivado se distingue del texto de las columnas citado como evidencia. La búsqueda incorpora estas evidencias estructuradas dentro de las generaciones y versiones autorizadas.

Resultados reales de runQuery sobre el PDF aportado:
- Pregunta literal del usuario: ANSWERED, 12 asignaturas en total, 6 impar y 6 par; dos citas del original correcto, páginas 26 y 26–27.
- «¿Cuántas asignaturas tiene el semestre 100 impar?»: ANSWERED, 6.
- «¿Cuántos cursos tiene el semestre 100 par?»: ANSWERED, 6.

Once pruebas unitarias/relevancia aprobadas, tipos y compilación correctos. Se amplió el visor para mostrar la continuación de una cita multipágina sin salir del mensaje. Conserva avisos de enlace referencial y de vigencia no comprobada.

Pendiente: corregir nombres y demás columnas de las tablas si se quieren responder esas preguntas, y resolver los falsos conflictos de las otras consultas del currículo. No se declara que todo el documento ni toda pregunta esté resuelta.

Cierre T062: prueba desde el portal estudiantil aprobada: pregunta enviada, respuesta de 12 asignaturas, dos citas y páginas 26 y 27 renderizadas (READY). Captura local: `APP/evidence/series100/count-positive.png`. Regresión RAG/citas: 6/6 aprobadas. Los avisos de fuente y la exclusión de otros pasajes dudosos permanecen. T061 sigue pendiente para los demás campos y conflictos.
