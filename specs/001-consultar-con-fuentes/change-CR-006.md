# CR-006 — Respuestas centradas en la pregunta

## Solicitud y alcance
El usuario pide respuestas coherentes, directas y preguntas de ejemplo. Se conserva el presupuesto S/ 0, la recuperación local, las citas y la exclusión de pasajes dudosos. No se activa un proveedor generativo externo.

## Requisitos y decisión
- Seleccionar oraciones completas pertinentes de un pasaje validado, en vez de copiarlo entero.
- Conservar condiciones, excepciones, importes decimales y contexto tabular. Para solicitudes de detalle o requisitos completos, conservar el contexto amplio.
- En formularios con párrafos separados, seleccionar el intervalo más corto que conserva los términos solicitados; no almacenar respuestas por trámite.
- La cita continúa siendo una subcadena literal del pasaje, con la misma versión y página. No cambian esquema ni contratos de almacenamiento.
- Retirar el pie técnico repetido «Modo extractivo», mantener el aviso de edición/vigencia y las excepciones de procedencia.

## Verificación observada
- Seis pruebas de relevancia/selección aprobadas. La primera ejecución detectó dos fallos del selector; se corrigieron antes de repetir.
- Seis pruebas de RAG/citas aprobadas en instalación de pruebas, incluidos respaldo parcial, ausencia, conflicto y fallo técnico.
- Diez preguntas reales: recuperación y composición contra la base local, todas conservan el dato esperado y página. Esta prueba no equivale a abrir diez citas en el navegador.
- TypeScript y compilación aprobados; permanece el aviso de tamaño del paquete cliente.
- Sin llamadas externas al modelo durante el ensayo local: el ejecutor rechaza una configuración con clave de Gemini.
- Servidor de producción local reiniciado con el cambio. Playwright: 1/1 prueba real del FUT aprobada; respuesta de fotografías y apertura del visor en página física 1. Captura local: `APP/evidence/action-notices/fut-real.png`.

## Límites
El modo actual sigue siendo extractivo. La selección mejora brevedad, pero no ofrece paráfrasis generativas ni garantiza resolver toda forma de pregunta. Las tablas conservan contexto adicional y los formularios pueden mantener etiquetas. No se declara una evaluación exhaustiva del PDF de 138 páginas. No se modifican los documentos ni su validación.
