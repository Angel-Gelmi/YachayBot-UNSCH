# Cierre técnico local de T036–T046 · 8 de diciembre de 2026

**Resultado:** recorrido de atención implementado y ensayado; cinco documentos oficiales
siguen consultables. La aceptación integral permanece pendiente de la comprensión humana
de P13/SC-003. No existe despliegue público Cloudflare acreditado por esta ejecución.
Las fechas del ensayo se interpretan en America/Lima; los JSON conservan timestamps UTC.

## Acceso comprobado

- Portal local: http://127.0.0.1:3000/login (en el equipo donde corre el servidor).
- Estudiantes: `estudiante@yachay.local`, `estudiante2@yachay.local`.
- Personal de Grados y títulos: `personal@yachay.local`.
- Personal de Gestión académica: `personal2@yachay.local`.
- Administración: `administrador@yachay.local` y `administrador2@yachay.local`.
- Contraseña de demostración local: `<CONTRASE?A_LOCAL_CONFIGURADA>`.
- Hilo atendido: http://127.0.0.1:3000/app/chat?conversationId=60214f76-87a5-4f6c-ae68-03ad84821f3e&messageId=f7d30da6-d97a-4907-ae0e-3d8e2b945753 . Requiere la cuenta `estudiante`.

El usuario informó «no entra. haz todo tu ya pruebas todo encargate tu». Se repitió el
inicio de sesión desde un navegador nuevo, el enlace histórico, la respuesta pública y
la apertura del calendario p. 4: PASS (`closure/access-recheck/browser-results.json`).
La causa del problema comunicado no se pudo reproducir. El servidor escucha solo en
127.0.0.1: este enlace no constituye acceso desde otro equipo ni publicación en Internet.
Para levantar nuevamente el entorno conservando datos: `npm run start:local` en la aplicación.

**Actualización P13, intento 02:** el usuario confirma que pudo entrar como estudiante y
abrir la consulta cerrada. El acceso queda confirmado también por la persona.

## Cambios y comprobaciones

La solicitud nace del mensaje y conserva pregunta, respuesta, citas y dudas. Un doble clic
crea un solo caso; si no se conoce oficina queda sin área para clasificación. Las respuestas
públicas del personal se proyectan al hilo con autor y oficina. El estudiante usa Mis consultas;
notificaciones y enlaces antiguos llegan al hilo correcto. Cerrar o archivar conserva evidencia.

El servidor verifica titularidad, rol, área y asignación en cada operación. Una derivación
quita el acceso al área anterior. Las notas internas no entran en el JSON del estudiante,
notificaciones, outbox público ni contexto del RAG. La gestión de usuarios/áreas y los cambios
de atención generan auditoría. Se añadieron recibos de idempotencia para reintentar mensajes
y control de revisión para evitar derivaciones basadas en un estado antiguo.

La migración `20261208000200_atenciones` reconstruye vínculos históricos y proyecta una sola
vez mensajes públicos; la `20261208000210_assistance_receipts` añade revisión y recibos.
Las migraciones se ensayaron en una base heredada aislada, incluida segunda ejecución.
La implementación reside principalmente en `server/assistance/{service,routes}.ts`,
`StaffCasePage.tsx`, `UserAccessPage.tsx`, `AssistancePanel.tsx` y `LegacyCaseRedirect.tsx`.
Contratos y modelo de datos registran estas decisiones. No se cambiaron los cinco originales.

El ensayo P15 detectó dos detalles del RAG: un artículo separado de sus incisos y variaciones
lingüísticas de «requisitos». Se conservaron las enumeraciones con su artículo y se ajustó
la normalización general de términos. Las preguntas de prueba siguen fuera del chatbot.
La repetición de las diez preguntas oficiales confirmó también la paráfrasis sobre SUNEDU.

## Evidencia de la atención

RunId: `assistance-1796777744366`. Caso: `d0915749-4a73-4eb8-9fc9-03827732c4b8`.
Se preguntó por las fechas de solicitudes de exoneración del calendario 2026-II.
El bot indicó que dos fechas sin conector no acreditan un intervalo y ofreció atención.
La oficina recibió documento, versión y página 4; asignó, anotó y derivó a Gestión académica.
La respuesta pública de ensayo fue:

> Ensayo de atención: la redacción del calendario requiere confirmación de la unidad responsable. No podemos confirmar que las dos fechas formen un intervalo.

Se comprobó la respuesta en el mismo hilo por notificación, Mis consultas, enlace heredado,
recarga y nuevo inicio de sesión, además de después de reiniciar el servidor. Finalmente
la oficina cerró el caso por interfaz y el estudiante conservó el historial. Dos estudiantes
y personal de dos áreas comprobaron el aislamiento; ninguna nota interna llegó al estudiante.

P13 humano se registra en `evidence/assistance/comprehension.json`, participante P13-01,
evaluador Codex y respuesta literal del usuario. Resultado **NOT_EVALUABLE_ACCESS_REPORTED**:
no hubo explicación del documento ni del mensaje de la oficina. La prueba automatizada
acredita navegación, no comprensión; las dos puntuaciones quedan null, sin inventar un 2/2.
No se solicita otro intento durante esta ejecución por indicación del usuario.

**Segundo intento recibido (registro literal):**

> Pude entrar como estudiante y abrir la consulta cerrada.
>
> Al revisar el documento, entendí que…
> Al leer la respuesta de la oficina, entendí que…

Evidencia: `evidence/assistance/comprehension-attempt-02.json`, runId
`assistance-1796777744366-p13-attempt-02`, participante P13-01, evaluador Codex.
La atribución al documento obtiene **0/1** y la atribución a la oficina **0/1**: ambas
frases están incompletas y no expresan información que se pueda contrastar. Resultado
actual **0/2 criterios acreditados, FAIL_INCOMPLETE_RESPONSE** (se exige 2/2).
Esto no demuestra una comprensión incorrecta; falta contenido para acreditarla.
El intento previo permanece intacto. Acceso logrado y comprensión aprobada son resultados
separados. T043 y T046 siguen abiertas hasta acreditar las dos atribuciones.

## Cinco originales conservados

| PDF | Páginas procesadas | Pasajes consultables | Dudosos excluidos de afirmaciones concluyentes | Disponibilidad |
|---|---:|---:|---:|---|
| FUT bachiller | 2/2 | 9 | 0 | Sí; publicación histórica conservada |
| FUT título profesional | 2/2 | 14 | 0 | Sí |
| TUPA 2026 | 194/194 | 943 | 492 | Sí, por pasaje |
| Estatuto reformado | 96/96 | 393 | 75 | Sí, por pasaje |
| Calendario presencial 2026-II | 6/6 | 27 | 18 | Sí, por pasaje |

Los FUT tienen además 8 y 14 fragmentos no normativos excluidos; no son dudas.
Las nueve revisiones humanas históricas del FUT de bachiller no se reclasificaron como
validaciones automáticas. `sources:verify -- --stored` confirmó las cinco huellas.
La tabla acredita consulta de las ediciones identificadas; no presume vigencia de toda
regla a partir de la fecha de descarga. P11a/b y el caso «vigente hoy» verifican ese filtro.

## Carga autónoma repetida

En la base aislada `yachay_test_upload_ce51649854bc4efa9e209e7260f59f1a` se recibió por
Agregar PDF el calendario original, cuando solo existía el FUT de bachiller. Se observó
«PDF recibido» después del guardado. El primer guion agotó 120 s esperando la primera
página bajo carga concurrente de pruebas; no fue un rechazo ni pérdida del PDF.
Se reinició el servidor durante OCR y se continuó con el mismo archivo y versión
`765d35c6-6f8c-4caf-9288-77abc57733e6`. Al cerrar/regresar a Administración avanzó de
3 a 4 páginas y terminó 6/6. La validación e indexación fueron automáticas, sin aprobación
humana; una consulta posterior abrió p. 3 con «12 AGOSTO DEL 2026». Las dudas de p. 4
siguen excluidas. Durante el proceso el FUT contestó cuatro fotos pasaporte, p. 1 inciso d.
Subir el duplicado conservó IDs, huellas y revisiones de páginas; no repitió el OCR.

## Resultados y límites de medición

Evidencias relativas a `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/`:

- `closure/final-server-suite.json`: **56/56 pruebas aprobadas**, resultado final completo
  de Vitest/Supertest. `closure/typecheck.log` y `closure/build.log` conservan tipos y compilación.
- `assistance/verified/browser-results.json`, `assistance/restart.json`,
  `closure/access-recheck/browser-results.json`, `closure/area-close-browser/browser-results.json`:
  atención, regreso, cierre y privacidad.
- `closure/admin-final/browser-results.json`: creación/edición de usuario, área, estado y auditoría.
- `closure/verified-corpus/results.json`: diez preguntas, respuestas, IDs, versiones, SHA-256,
  extractos, páginas y apertura real. `difficult.json`: ambigüedad, ausencia, parcialidad y vigencia.
- `closure/browser/browser-results.json`: catálogo y retorno de citas en Chromium 390/768/1440 px.
  Su fallo inicial de paráfrasis se corrige y repite en `closure/verified-browser/browser-results.json`.
- `closure/constitutional.json` y `closure/constitutional-verified/browser-results.json`:
  P15 TEST aislado, tres niveles y rótulo del original ficticio; OFFICIAL rechaza TEST.
- `closure/upload/01-pdf-recibido.png`, `closure/upload-resumed/{observed,answer}.json` y
  `closure/upload-resumed-browser/browser-results.json`: recepción, reanudación y cita nueva.
- `closure/performance.json`: 20 lecturas de catálogo y 20 de estado; p95 1713.74 ms y
  814.60 ms respectivamente (límite 2000 ms). La aserción de confirmación visible ≤5000 ms
  pasó antes del timeout de OCR; no se guardó su duración exacta. Son tiempos de interfaz/API,
  no promesas de OCR ni de generación en menos de 5 segundos.
- `closure/environment-cost.json`: Node 24.22.1, PostgreSQL/pgvector local, E5 local cuantizado,
  generación extractiva, Poppler 300 dpi y Tesseract 5.5.1 spa. Cero llamadas registradas a modelos
  externos, proveedor hospedado deshabilitado, costo S/ 0. El navegador sí solicitó Google Fonts.
- `closure/code-manifest.json`: huellas de los archivos de código de esta revisión; no hay Git.

Se conservaron los intentos fallidos: dos contratos con servidor de desarrollo antiguo en
memoria, selector/timeout administrativo, el timeout de OCR y un selector TEST con codificación
incorrecta. Se corrigieron y repitieron; no se borran sus registros ni se cuentan como PASS.
TypeScript, generación Prisma y compilación fueron correctos. Persiste una advertencia
de tamaño de bundle. Móvil se ensayó con viewport Chromium; no se usó teléfono físico.

## Guion de cinco minutos para el docente

1. **0:00–1:00, Administración.** Abrir Documentos, mostrar cinco originales, fuente, huella y
   «Original guardado» frente a «Disponible para consultas». Agregar otra copia del calendario:
   se reconoce duplicado y conserva trabajo. Para mostrar una carga nueva sin alterar el portal,
   usar las capturas del ensayo aislado recepción → avance 3/6 a 4/6 → 6/6 → cita.
2. **1:00–2:00, estudiante.** Preguntar por cantidad/tamaño de fotos para bachiller. Abrir la cita:
   original de la versión conservada, p. 1 inciso d. Regresar al mismo mensaje.
3. **2:00–3:00, estudiante.** Preguntar por las fechas de exoneración del calendario 2026-II.
   Mostrar la duda y p. 4; solicitar atención a Grados y títulos una sola vez.
4. **3:00–4:00, personal.** Asignar el caso, registrar una nota interna, derivar a Gestión académica.
   Con `personal2`, responder que la redacción requiere confirmación de la unidad responsable.
   No presentar una fecha no acreditada como confirmación universitaria.
5. **4:00–5:00, estudiante.** Abrir notificación/Mis consultas y mostrar la respuesta en el mismo
   hilo, autor/oficina, nota interna ausente y cita histórica conservada. Cerrar desde personal
   y mostrar el estado final. El ensayo guardado permite demostrarlo sin repetir operaciones.

## Estado de entrega

T036–T042 y T044–T045 se marcan únicamente con pruebas aprobadas. T043 conserva su casilla
abierta por la comprensión humana: intento 02, 0/2 por respuesta incompleta; su implementación,
navegación y acceso confirmado por el usuario sí están verificados.
T046 contiene la matriz consolidada, pero permanece abierta hasta acreditar SC-003.
El estado local no equivale a proyecto completo ni a despliegue público. Cloudflare:
sin URL pública, despliegue ni pruebas públicas realizadas; servicios locales y PDFs intactos.
