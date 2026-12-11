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
