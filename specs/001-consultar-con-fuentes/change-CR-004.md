# CR-004 · Avisos de acciones · 2026-12-11

Solicitud: avisos consistentes, legibles y cerrables con X, ligados al resultado real de subir/guardar PDFs y consultar. Complementa CR-003 y la constitución 3.0.0 sin alterar RAG, roles, originales ni presupuesto S/ 0.

## Requisitos y resultados esperados

- N01: un único contenedor global; icono, texto, color, X accesible «Cerrar aviso», teclado y adaptación a 390/1440 px. Éxitos transitorios; errores permanecen hasta cerrarlos. No robar foco ni bloquear formularios.
- N02: «Guardado con éxito» solo tras respuesta exitosa del servidor. PDF recibido no significa indexado ni disponible. Duplicados se informan como existentes; cada archivo de un lote conserva resultado independiente. Si falla, mostrar motivo y conservar el resultado persistente del lote.
- N03: guardar metadatos, revisión, publicar, reprocesar, eliminar y gestionar usuarios reciben mensajes específicos. No cambiar datos ni aprobar procedencia al cerrar un aviso.
- N04: consulta exitosa avisa «Respuesta lista», sin afirmar que tiene respaldo completo. Parcialidad/ausencia/ambigüedad permanecen en el hilo. HTTP/red o TECHNICAL_ERROR generan aviso de fallo, conservando el reintento existente. No mostrar éxito para un fallo técnico con HTTP 200.
- N05: sondeos y lecturas no generan avisos repetidos; los errores de un mismo recurso se deduplican. Los detalles persistentes y las respuestas no se sustituyen por mensajes temporales.

## Plan y contratos

Sonner en una única raíz React; `src/services/notices.ts` clasifica acciones explícitas por ruta y método. `request` informa después del resultado JSON confirmado, incluidos fallos de red. No se modifican contratos del servidor ni esquema persistente. Avisos locales, sin llamadas externas. Montaje por encima de páginas/visor, duración 7 s para éxito y cierre explícito para errores. Los estados de carga/procesamiento permanecen en sus pantallas.

## Verificación

Pruebas de navegador con respuestas HTTP controladas: lote recibido/duplicado/rechazado, guardar metadatos 422/200, cierre y persistencia de errores, ausencia de avisos por sondeo, chat con fallo técnico/resultado parcial. Identificar los dobles y no presentarlos como nuevas ingestiones reales. Ejecutar además una consulta real al FUT, sin modificar sus fuentes. Capturas escritorio/móvil, tipos y compilación. Evidencia en `evidence/action-notices/`.
