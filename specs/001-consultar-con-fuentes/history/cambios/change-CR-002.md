# CR-002 · Habilitación automática por pasaje

Solicitud aprobada por el usuario el 2026-12-08. Sustituye la revisión/publicación humana obligatoria de todas las páginas, no la exigencia de fuentes oficiales ni de citas verificables. Constitución 1.0.0 → 2.0.0; copia previa en `evidence/auto-passages/constitution-1.0.0.md`.

## Requisitos vigentes

- FR-015/A11/A16/A17 y T033: recibir, extraer, validar pasajes e indexar sin una aprobación humana obligatoria. Contadores de consultables, dudosos y excluidos por documento. La duda se localiza por página/motivo/original y no bloquea el resto.
- FR-002/005/010: mantener identidad oficial, bytes, página, modalidad/actividad/procedimiento y edición. Para una regla vigente siguen siendo obligatorios ámbito/vigencia; una edición es consultable aunque esa vigencia no esté acreditada, con advertencia expresa.
- FR-012/SC-001/006/007: dos preguntas por PDF, paráfrasis, diez originales/citas abiertos, duda/ausencia/parcialidad, reinicio; esperado y observado separados. SC-008: 5 de 5 solo si los cinco producen una respuesta positiva verificable.
- S/ 0: procesamiento y modelos locales, sin proveedor de generación/embeddings de pago ni PDF enviado por pregunta. Registrar accesos externos para verificar procedencia por separado de llamadas a modelos.

## Modelo y contratos aplicados

`AutomaticEdition` registra generación, versión, estado VALIDATING/READY/BLOCKED/ERROR, método, actor `SYSTEM_PASSAGE_VALIDATOR`, prueba de procedencia, páginas clasificadas y fecha. No modifica `DocumentPublication` ni la revisión histórica.

`PassageValidation` registra huella original, página física, contenido exacto extraído, contexto, sección, cajas, cacheKey y prueba de lecturas. Estados: AUTO_VALIDATED, DOUBTFUL, HUMAN_HISTORICAL, EXCLUDED. Una fila válida enlaza un DocumentChunk inmutable; las dudas no entran al índice concluyente. CacheKey incluye huella/página/extractor/validador/texto/cajas/modelo. Una interpretación o propuesta previa no se transforma en revisión humana.

`GET /admin/documents` y detalle devuelven `automatic` con contadores y lista de pasajes/motivos. `availableForChat` incluye evidencia de edición lista, sin afirmar vigencia normativa. Las rutas de revisión/publicación manual se conservan para administración avanzada e historia, pero no son requisito del flujo automático. `ProcessingJob.stage=VALIDATE` sigue a EXTRACT, con checkpoint y lease. El chat usa el índice y añade la limitación de edición; no ejecuta OCR por pregunta. Citas resuelven versión original y cajas del pasaje.

## Decisiones técnicas

Reutilizar PostgreSQL, blobs SHA-256, PDF.js, OCR existente y E5 local. OpenCV local detecta líneas y bandas de tablas, sin enviar documentos a servicios. Se compara contra OCR PSM3 previo con una nueva lectura regional Tesseract español PSM6; ambos métodos y textos quedan registrados. Son lecturas separadas con segmentación distinta pero mismo motor, con errores potencialmente correlacionados: no se equiparan a una certificación normativa. Discrepancias numéricas o de contexto quedan dudosas.

Referencia primaria del método de líneas: [OpenCV morphology](https://docs.opencv.org/4.9.0/dd/dd7/tutorial_morph_lines_detection.html). La incorporación depende de la prueba representativa de correspondencia de filas, no solo de instalar la herramienta.

Se retiró el límite provisional de 16 páginas usado en la exploración. El recorrido de producción recorre todas las páginas y contrasta regiones usando el OCR ya guardado. Procesa como máximo dos páginas simultáneamente por trabajo; el checkpoint solo avanza tras completar el grupo contiguo. Una interrupción conserva los pasajes guardados y las lecturas regionales. Durante la ampliación de una edición ya habilitada, su evidencia anterior continúa disponible; una nueva versión no desplaza a la anterior antes de terminar. READY significa análisis concluido, no que todas las cifras hayan superado la validación.

Los importes/plazos del TUPA requieren además un encabezado del procedimiento contrastado, enlazado por identificador y página. Los plazos de recursos sin encabezados de reconsideración/apelación permanecen dudosos. No se deduce un intervalo a partir de dos fechas sin conector en una columna.

## Evidencia de ejecución

La aceptación ejecutada y sus resultados esperados/observados se documentan en [automatic-passages-review.md](../informes/automatic-passages-review.md). Las evidencias completas se conservan en `evidence/auto-passages/` de la aplicación; los intentos fallidos también se conservan y no se contabilizan como aprobados.

La prueba de carga nueva descubrió un fallo de Tesseract con rutas largas de Windows. El validador 1.2.0 conserva el recorte y su caché durables, pero entrega a Tesseract una copia temporal de ruta corta, que elimina al terminar. Un fallo técnico regional se informa por separado de una ambigüedad del original y permite reintentar sin subir de nuevo el PDF. El reintento conserva la generación anterior para las citas y reutiliza el texto y el raster de sus páginas.

El validador 1.3.0 exige además conservar la secuencia de cifras; no acepta los mismos importes asignados en otro orden. La auditoría de las lecturas ya guardadas excluyó dos bloques (TUPA p. 9 y calendario p. 5), sin repetir OCR ni modificar originales/citas. La pantalla mantiene el seguimiento también durante la transición EXTRACT → VALIDATE y cuando una nueva generación aún no tiene registro de validación.
