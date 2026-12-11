> **Alcance vigente CR-003 · 2026-12-11 · constitución 3.0.0.** YachayBot responde preguntas
> sobre PDFs oficiales para estudiantes y personas externas con cuenta. Se retiran atención
> de oficinas, tickets, derivaciones y la prueba humana P13/SC-003. Los apartados anteriores
> relativos a esas funciones se conservan como historia, no como obligaciones vigentes.
> Validación automática, citas, originales, permisos y presupuesto de CR-002 se conservan.
> Regla y aceptación actuales: [change-CR-003.md](history/cambios/change-CR-003.md). Evidencia previa intacta.

# Recorrido de pantallas por rol

Diseño de comportamiento, sin cambios de UI implementados. La composición mantiene
YachayBot del laboratorio y adopta de CampusFlow listas legibles, jerarquía y navegación móvil.
No añade un gestor de tareas universitarias.

## Administración: primer acceso → publicación → prueba

1. **Documentos.** Cinco filas iniciales: título, versión, fuente oficial, ámbito, vigencia,
   cargado por/fecha; dos indicadores separados: «Original guardado» y «Disponible en chat».
   Los estados provienen del servidor, no de la presencia de una versión o un contador de chunks.
   Acciones «Abrir original», «Fuente oficial», «Ver preparación», «Subir nueva versión».
   TUPA puede indicar «Guardado · OCR pendiente 191/194 · No disponible». No mostrar «Vigente»
   mientras sus fechas y ámbito no estén revisados. Reiniciar conserva las filas.
2. **Subir PDF.** Selector de uno o varios archivos y límite visible de 64 MiB por archivo.
   Cada fila tiene título, versión, fuente oficial, autoridad, ámbito y vigencia; identidad
   de usuario/fecha se registran en servidor. Validación de metadatos por fila. Botón «Subir»;
   no exige copiar el texto del PDF. Permite corregir una fila sin rehacer las demás.
3. **Subir nueva versión.** Desde un documento preselecciona destino; si se eligen varios
   archivos, exige confirmar destino/versión por fila. No publica sucesoras en orden de llegada.
   Siempre muestra cuál edición sigue disponible y por qué una candidata aún no lo está.
4. **Resultado del lote.** Progreso de transferencia por archivo. «Recibido» incluye hora,
   responsable y enlace al original después de confirmación durable. «Ya existía» enlaza
   a la versión original; «Rechazado» explica formato/tamaño; «Interrumpido» permite reintentar.
   El lote tiene URL propia y se puede reabrir tras recarga. Cancelar selección no borra recibidos.
5. **Detalle de preparación.** Contadores separados: extracción, revisión e índice; lista
   numerada de todas las páginas. Filtro pendientes/error; motivo y reintento por página.
   La ausencia de OCR muestra «Reconocimiento no disponible» y conserva el original.
6. **Revisión por página.** Original a un lado, texto reconocido y filas de tabla al otro.
   Página física visible y folio impreso separado. Cotejar requisitos, fechas, importes,
   monedas, encabezados, notas y relación entre columnas. Corregir conserva texto inicial;
   aprobar registra responsable/fecha. Marcar portada/vacía exige motivo. No hay botón de
   aprobación masiva que oculte las páginas sin revisar.
7. **Listo para publicar.** Resumen de fuente, ámbito, vigencia, revisiones e índice completo.
   Explica qué versión reemplaza. Si faltan datos, lista los impedimentos y enlaza a su
   corrección. «Publicar» es acción explícita; al terminar, consultar estado confirmado.
8. **Comprobación.** «Probar consulta» abre un ensayo identificado como administrativo o
   dirige a una sesión estudiantil autorizada; no altera el corpus de ese estudiante.
   Verificar pregunta real, versión/página abiertas y guardar evidencia. Administración
   puede volver a lista y ver carga y disponibilidad en una misma fila.

Las cinco copias iniciales están accesibles sin carga manual. La importación no aprueba
automáticamente su vigencia ni reconoce todos los escaneos: publicación requiere revisión.

## Estudiante: preguntar → verificar → continuar

Inicio → nueva pregunta → conversación guardada en «Mis consultas». Cada respuesta distingue
afirmaciones respaldadas, información pendiente, nivel de respaldo y eventual error técnico.
Junto a «Cuatro fotografías tamaño pasaporte» aparece la cita «FUT de bachiller · página 1
· inciso d»; abrirla muestra el original y su procedencia oficial, no una transcripción suelta.

En 1440 px, conversación y fuente se leen juntas. En 390 px, la fuente ocupa una vista
temporal con «Volver a la consulta»; cerrar o volver restaura messageId, scroll, foco y
borrador. Navegar entre citas mantiene clara la afirmación seleccionada. Estados de carga
y error ofrecen reintentar sin borrar conversación. Teclado alcanza citas y controles.

Si una parte no está cubierta, el estudiante conserva lo sustentado y puede «Solicitar
atención a una oficina». La acción explica el contexto enviado y solo crea un caso al
confirmar solicitud. «Mis consultas» muestra estado/oficina; la respuesta pública aparece
en el mismo hilo con nombre/rol y oficina. Notificaciones vuelven al mensaje exacto.
No existe «Mis tickets» como seguimiento paralelo. Los enlaces antiguos a casos propios
redirigen al hilo migrado sin perder mensajes; enlaces ajenos no revelan información.

## Personal: bandeja → caso → respuesta

Bandeja de su área/asignación → detalle del caso con pregunta, fuentes consultadas y partes
pendientes → asignar/derivar → responder o registrar nota interna → cerrar. Las acciones
públicas y privadas se distinguen antes de enviar. Las notas nunca se proyectan al estudiante.
Al derivar, el área receptora ve contexto y la anterior pierde permisos no conservados por
la política; el estudiante ve el cambio de oficina. Casos sin área están en clasificación
solo para quienes tengan esa facultad. No hay controles de administración global.

## Estados transversales a verificar

Vacío, cargando, error, texto/títulos largos, conexión interrumpida, sesión vencida, fuente
histórica y documento retirado. Estado siempre con texto; el color es apoyo. La fila de
catálogo no presenta «Disponible» si solo existe el archivo, y la conversación histórica
no convierte una versión vencida en vigente al abrirla.
