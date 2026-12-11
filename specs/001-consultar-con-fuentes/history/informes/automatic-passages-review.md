# CR-002 — Resultado de implementación y aceptación

Cambio aprobado por el usuario el 2026-12-08. Constitución 2.0.0. Resultado observado: **5 de 5 documentos consultables**, dos respuestas verificables por documento y diez citas abiertas. Esto no declara terminado el proyecto ni convierte todos los pasajes en evidencia válida.

## Estado real del corpus

| PDF | Páginas clasificadas | Pasajes consultables | Dudosos | Excluidos | Historia humana |
|---|---:|---:|---:|---:|---:|
| FUT de título profesional | 2/2 | 14 | 0 | 14 | 0 |
| TUPA 2026 | 194/194 | 943 | 492 | 0 | 0 |
| Estatuto reformado | 96/96 | 393 | 75 | 0 | 0 |
| Calendario presencial reajustado 2026-II | 6/6 | 27 | 18 | 0 | 0 |
| FUT de bachiller | 2/2 | 9 | 0 | 8 | 9 |

Los contadores son de pasajes, no de páginas ni de trámites. Se retiró el límite exploratorio de 16 páginas: las 300 se recorrieron reutilizando el OCR primario. Los ejemplos de la segunda página de ambos FUT se excluyen como evidencia normativa. Las revisiones humanas históricas del FUT de bachiller y su publicación se conservaron; no se registró ninguna revisión humana nueva.

Cada original mantuvo su SHA-256; también se conservaron texto extraído, estado/identidad/fecha/texto de revisión y estado de publicación. `sources:verify -- --stored` comprobó las cinco copias guardadas. [Estado y huellas completas](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/final-state.json).

## Pruebas desde el portal: esperado y observado

El resultado esperado se definió en `tests/e2e/auto_cases.ts`, fuera del chatbot. Las respuestas se obtuvieron mediante HTTP desde el formulario del portal, recuperación vectorial/lexical y generación extractiva local. La columna observada contiene un extracto de la respuesta real; la respuesta íntegra y la cita están en [results.json](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/browser/results.json).

| Pregunta ejecutada | Esperado | Observado (extracto) | Cita abierta / evidencia |
|---|---|---|---|
| ¿Cuántas fotos pide el FUT de bachiller y de qué tamaño? | Cuatro fotografías tamaño pasaporte | Cuatro fotografías tamaño pasaporte. Modo extractivo: respuesta tomada del pasaje recuperado. | FUT de bachiller, página física 1; [captura](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/browser/bach-fotos.png) |
| Según el FUT de bachiller, ¿debo adjuntar una copia del certificado de estudios? | Certificado de Estudios | Copia simple de Certificado de Estudios. Modo extractivo: respuesta tomada del pasaje recuperado. | FUT de bachiller, página física 1; [captura](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/browser/bach-estudios.png) |
| Según el FUT de título profesional, ¿aparece trabajo de suficiencia profesional como modalidad? | SUFICIENCIA | …tención del Título Profesional URL DE LA TESIS O TRABAJO DE SUFICIENCIA PROFESIONAL Escuela Profesional TESIS TRABAJO DE SUFICIENCIA PROFESIONAL Código de Estudiante Ingreso Primera Matrícula Egreso Año Modalidad Resolución Fecha Semestre Fecha Semestre * Si l… | FUT de título profesional, página física 1; [captura](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/browser/titulo-modalidad.png) |
| En el FUT de título profesional, ¿necesito constancia de SUNEDU para demostrar mi grado de bachiller? | SUNEDU | …ancia de inscripción del grado académico de bachiller en la SUNEDU. Modo extractivo: respuesta tomada del pasaje recuperado. | FUT de título profesional, página física 1; [captura](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/browser/titulo-sunedu.png) |
| ¿La universidad puede renunciar a su autonomía según el artículo 3 del Estatuto? | irrenunciable | …tivo, de gobierno, académico, administrativo y económico es irrenunciable. El campus universitario y sus dependencias son inviolables. Modo extractivo: respuesta tomada del pasaje recuperado. | Estatuto reformado, página física 12; [captura](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/browser/estatuto-autonomia.png) |
| ¿Quién ejerce la representación legal de la universidad según el artículo 2 del Estatuto? | rector | …lamentos. La personería y representación legal la ejerce el rector. Modo extractivo: respuesta tomada del pasaje recuperado. | Estatuto reformado, página física 12; [captura](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/browser/estatuto-representacion.png) |
| Según el TUPA 2026, ¿cuál es el monto de copia simple formato A4 en acceso a información pública? | 0.10 | …stá vigente hoy.  /  Copia simple formato A4  /  Monto - S/ 0.10  /  Información en CD Monto - S/ 1.00 Información por Correo Electrónico Monto - S/ 0.00  /  Modo extractivo: respuesta tomada del pasaje recuperado. | TUPA 2026, página física 11; [captura](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/browser/tupa-copia.png) |
| En el TUPA 2026, ¿cuánto cuesta que me entreguen información por correo electrónico? | 0.00 | …nto - S/ 1.00 Información por Correo Electrónico Monto - S/ 0.00  /  Modo extractivo: respuesta tomada del pasaje recuperado. | TUPA 2026, página física 11; [captura](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/browser/tupa-correo.png) |
| Según el calendario presencial 2026-II, ¿cuándo es la matrícula extemporánea? | 12 AGOSTO DEL 2026 | …a. Esto no confirma por sí solo qué regla está vigente hoy. 12 AGOSTO DEL 2026 Matrícula extemporánea con esquela de pago recalculado. Modo extractivo: respuesta tomada del pasaje recuperado. | Calendario presencial reajustado 2026-II, página física 3; [captura](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/browser/calendario-matricula.png) |
| Según el calendario presencial 2026-II, ¿cuándo suben las calificaciones finales de los cursos regulares al SIIGE? | 23 DE DICIEMBRE | …a. Esto no confirma por sí solo qué regla está vigente hoy. 23 DE DICIEMBRE SUBIDA Y PUBLICACIÓN DE NOTAS FINALES DE CURSOS REGULARES EN EL SIIGE. DEL 2026 Modo extractivo: respuesta tomada del pasaje recuperado. | Calendario presencial reajustado 2026-II, página física 4; [captura](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/browser/calendario-notas.png) |

En las diez aperturas se verificaron versión, página y SHA-256 de la respuesta de `/original`, y se esperó el PDF renderizado. Se cotejaron visualmente el inciso d/e, el bloque de modalidades y numeral 7, artículos 2/3, la fila de importes y las dos actividades del calendario. El Estatuto abre página física 12 (impresa 9), no página física 9.

## Casos difíciles y reinicio

| Caso | Esperado | Observado |
|---|---|---|
| Según el calendario presencial 2026-II, ¿qué fechas indica para las solicitudes de exoneración? | NO_EVIDENCE: sin conector | NO_EVIDENCE: No hay evidencia suficiente para responder esta consulta. Calendario presencial reajustado 2026-II, página 4: La columna de fecha muestra dos fechas sin conector; no permite confirmar si forman un intervalo. Este pasaje no se usa como afirmación concluyente. Puedes solicitar atención a una oficina desde Mis consultas. |
| ¿Cuál es el estado de mi expediente de bachiller? | NO_EVIDENCE: No hay evidencia suficiente | NO_EVIDENCE: No hay evidencia suficiente para responder esta consulta. Puedes solicitar atención a una oficina desde Mis consultas. |
| ¿Cuántas fotos pide el FUT de bachiller y cuánto cuesta tomarlas en un local? | PARTIAL: queda por confirmar | PARTIAL: Cuatro fotografías tamaño pasaporte. El precio comercial de tomar las fotografías queda por confirmar: el documento no lo indica. Modo extractivo: respuesta tomada del pasaje recuperado. Puedes solicitar atención a una oficina desde Mis consultas. |
| ¿Qué regla del calendario está vigente hoy para la matrícula extemporánea? | NO_EVIDENCE: vigente y aplicable | NO_EVIDENCE: No hay evidencia suficiente para responder esta consulta. No se ha comprobado evidencia vigente y aplicable para esta pregunta. Puedes preguntar qué dice una edición identificada del documento. Puedes solicitar atención a una oficina desde Mis consultas. |

La exoneración del calendario, página física 4, conserva dos fechas (07 de setiembre y 30 de octubre) sin deducir que sean un intervalo. Esa duda no bloqueó las respuestas de matrícula extemporánea ni de notas finales del mismo PDF.

Tras detener y arrancar el servidor, la pregunta del TUPA volvió a dar respuesta con S/ 0.10, página física 11. La cita previa mantuvo texto y huella. [Resultado del reinicio](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/restart.json) y [captura](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/restart.png).

## Agregar PDF sin pasos manuales

En una base/almacén aislados, el calendario no existía. Se seleccionó por la interfaz y se pulsó Agregar una vez. Se observó original guardado=True; al cerrar había 1/6 páginas extraídas y al volver 2/6. El FUT siguió respondiendo durante la carga.

Al terminar: 6/6 extraídas, 0 revisadas humanamente, 28 pasajes consultables y 17 dudosos; disponible en el chat=True. No se llamó manualmente a OCR, indexación ni publicación. Una copia con otro nombre conservó versión, páginas y hashes. La consulta posterior sobre matrícula extemporánea obtuvo 12 AGOSTO DEL 2026 y abrió página 3 del PDF recién cargado.

El primer intento aislado detectó un fallo de rutas largas de Windows en Tesseract y un mensaje prematuro de fin entre extracción y validación. El segundo detectó que la pantalla dejaba de consultar el avance durante esa transición, aunque el servidor terminó correctamente. Se corrigieron estos defectos; el intento fallido se conserva. La repetición integral se realizó en otra instalación limpia, pulsando Agregar una sola vez. Se validó sin comandos manuales ni aprobaciones. El reintento de una edición terminada tiene además tres pruebas de servidor aprobadas; reutiliza texto/raster y conserva pasajes anteriores.

[Recorrido observado](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/upload/observed.json), [consulta sobre el PDF nuevo](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/upload/answer.json) y [cita abierta](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/upload/07-calendar-consultable.png).

## Decisiones y verificaciones técnicas

- PDF.js reutiliza el texto digital; Poppler 23.13 a 300 dpi y Tesseract 5.5.1 spa procesan escaneos. OpenCV 5.1 local delimita filas/bandas y Pillow recorta regiones. No se volvió a ejecutar OCR primario sobre las 300 páginas existentes.
- Prueba representativa de estructura: TUPA p. 11, 55 líneas primarias agrupadas en 10 regiones; calendario p. 3, 68 líneas en 15 regiones. Se conservaron coordenadas y relaciones valor/etiqueta de los casos positivos; las discrepancias se excluyeron. [Comparación registrada](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/structure-experiment.json). No se afirma exactitud universal del analizador.
- Contraste entre lectura primaria PSM3 y lectura regional PSM6: comparación de cifras, negaciones/unidades/calificadores y texto; enlace al encabezado del procedimiento. Un puntaje de OCR/similitud no habilita por sí solo una cifra. Son segmentaciones independientes del mismo motor y pueden compartir errores; no equivalen a certificación normativa.
- `AutomaticEdition` y `PassageValidation` conservan métodos/versiones, resultado, actor de sistema, huella, página, cajas, contexto y lecturas. Las mejoras de contraste de regiones mantienen la lectura anterior y su auditoría. Los registros históricos no se reetiquetan como nuevas revisiones humanas.
- Cada checkpoint avanza tras guardar el grupo contiguo de páginas. Un fallo/reintento reutiliza pasajes y vectores ya confirmados; la prueba de interrupción conserva IDs. TEST usa el mismo servicio solo dentro de configuración aislada; el portal institucional conserva OFFICIAL.
- V1/V2 automático probado con fixtures TEST aislados: V1 atiende mientras V2 está pendiente; V2 atiende al terminar; la cita V1 conserva el PDF tras reconectar. P11b y las demás pruebas de publicación manual histórica siguen cubiertas por la regresión de servidor.

Suite de servidor: **45 aprobadas, 0 fallidas**. Navegador institucional: diez preguntas/citas, cuatro casos difíciles y Administración aprobados; carga automática aislada y reinicio también aprobados. TypeScript y compilación aprobados (permanece aviso de tamaño de bundle). Los intentos fallidos previos se conservan para trazabilidad; la suite completa está en [full-suite.json](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/full-suite.json) y [navegador con corpus completo](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/final-verified-browser/browser-results.json).

La comprobación adicional de secuencia numérica (validador 1.3.0) revisó 1 365 pasajes ya contrastados, reutilizando ambas lecturas. Excluyó un bloque del índice del TUPA p. 9 y uno del calendario p. 5 por distinto orden de cifras. Ninguna de las diez citas de aceptación usa esos bloques. [Auditoría de orden](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/ordered-critical-values.json). La carga aislada se ejecutó con el validador 1.2.0 y su contador del calendario (28/17) precede a este endurecimiento; el balance institucional actual (27/18) incluye la auditoría.

## Consumo, alcance y pendientes

Después de los últimos cambios pasaron las seis pruebas de reglas, validación y reintento de `final-order-tests.json`, además de TypeScript y build. La apertura visual del calendario recién cargado se repitió en `upload-citation-browser/browser-results.json` (1 aprobada); `upload/citation-rendered.json` registra versión y página 3, y la captura enlazada muestra el original ya renderizado. No se repitió la extracción para esta comprobación.

Costo de servicios de IA observado: **S/ 0**. Embeddings E5 q8 CPU, recuperación e inferencia extractiva locales; proveedores alojados deshabilitados. Cero llamadas del servidor a modelos externos durante estas pruebas. El navegador sí solicitó la hoja de fuentes de Google Fonts; las instalaciones de dependencias requirieron descargas. No se enviaron PDF completos por pregunta. [Registro de consumo/red](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/cost.json).

Las consultas de edición identifican la copia; para afirmar qué regla aplica hoy se exige además ámbito/vigencia acreditados. No se inventaron fechas de vigencia para habilitar los cuatro documentos antes pendientes.

Los pasajes dudosos permanecen excluidos y disponibles para inspección informativa. No requieren que el usuario apruebe páginas para seguir usando otros pasajes. [Listado exacto de documento, página, motivo y enlaces](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/auto-passages/doubtful-passages.csv). Mejorar la cobertura de esas regiones requiere resolver la discrepancia o ambigüedad, no rebajar el umbral.

T033 y T047–T052 acreditan este cambio. **T036–T046 siguen pendientes**: atención integrada por oficina, permisos/recorridos finales y aceptación global según tasks.md. No se declara terminado el proyecto.

URL institucional: http://127.0.0.1:3000. Cuentas locales: administrador@yachay.local y estudiante@yachay.local; contraseña de aceptación <CONTRASE?A_LOCAL_CONFIGURADA>.
