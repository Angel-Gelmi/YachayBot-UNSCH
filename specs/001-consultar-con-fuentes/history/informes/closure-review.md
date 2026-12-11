# Aceptación local · CR-003 · 11 de diciembre de 2026

**Resultado observado: PASS para el alcance vigente de consultas documentales.**
YachayBot analiza PDFs oficiales y responde preguntas con citas para estudiantes UNSCH y
personas externas con cuenta. Administración gestiona documentos y accesos. La interfaz
activa y las mutaciones del servidor ya no ofrecen trámites, tickets ni atención de oficinas.

Esta aceptación sustituye el cierre anterior, conservado íntegro en
[history/CR-003/closure-review.md](../CR-003/closure-review.md).
La regla autorizada está en [change-CR-003.md](../cambios/change-CR-003.md) y la constitución 3.0.0.
P13/SC-003 de comprensión de oficina se retiró por cambio de alcance: **no se aprobó 2/2**.
Sus intentos y respuestas literales permanecen intactos. No se pide otro intento humano.

## Acceso local

- URL: http://127.0.0.1:3000/login, en el equipo que ejecuta el servidor.
- Administrador: `administrador@yachay.local`.
- Consultante: `estudiante@yachay.local`.
- Contraseña del consultante de demostración: `<CONTRASE?A_LOCAL_CONFIGURADA>`.
- Después de habilitar el túnel se separó la clave de Administración; está en
  `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/.runtime/acceso-administrador.txt`.
- Si se apaga el servidor: `npm.cmd run start:local` desde la carpeta de la aplicación.
- Una persona externa puede usar una cuenta creada por Administración con su correo y un
  identificador local; no se exige dominio UNSCH. No se implementó acceso anónimo.

`accounts:local` crea únicamente administrador y consultante en una instalación nueva;
repetirlo no cambia claves ni duplica cuentas. Los seis usuarios de ensayos existentes se
conservan por integridad del historial. Las cuentas STAFF no aparecen como perfiles nuevos
ni disponen de bandeja de atención. Los casos YC-A433BCC8 (CLOSED, Gestión académica) y
YC-639E67BA (PENDING, sin asignación) se conservaron, incluso después de reiniciar.
La respuesta histórica sigue atribuida al caso cerrado; no se generó otra respuesta de oficina.

## Estado comprobado del corpus

**5 de 5 documentos consultables**, con al menos dos respuestas positivas por documento.
Consultable no significa que cada pasaje esté validado ni que toda edición siga vigente hoy.
Las cifras dudosas permanecen excluidas de respuestas concluyentes.

| PDF | Páginas clasificadas / total | Pasajes disponibles | Dudosos | Disponible |
|---|---:|---:|---:|---|
| Calendario presencial reajustado 2026-II | 6 / 6 | 27 | 18 | Sí |
| Estatuto reformado | 96 / 96 | 393 | 75 | Sí |
| FUT de bachiller | 2 / 2 | 9 | 0 | Sí |
| FUT de título profesional | 2 / 2 | 14 | 0 | Sí |
| TUPA 2026 | 194 / 194 | 943 | 492 | Sí |

Se ejecutó `sources:verify --stored`: una sola versión/copia por huella y cinco originales
íntegros. El arranque repitió `sources:bootstrap --stored` y reutilizó las cinco versiones.
Se conservaron la publicación de bachiller, OCR, coordenadas, índices y conversaciones.

| Pregunta ensayada | Documento | Página física abierta | Resultado |
|---|---|---:|---|
| ¿Cuántas fotos pide el FUT de bachiller y de qué tamaño? | FUT de bachiller | 1 | Respuesta y original: PASS |
| Según el FUT de bachiller, ¿debo adjuntar una copia del certificado de estudios? | FUT de bachiller | 1 | Respuesta y original: PASS |
| Según el FUT de título profesional, ¿aparece trabajo de suficiencia profesional como modalidad? | FUT de título profesional | 1 | Respuesta y original: PASS |
| En el FUT de título profesional, ¿necesito constancia de SUNEDU para demostrar mi grado de bachiller? | FUT de título profesional | 1 | Respuesta y original: PASS |
| ¿La universidad puede renunciar a su autonomía según el artículo 3 del Estatuto? | Estatuto reformado | 12 | Respuesta y original: PASS |
| ¿Quién ejerce la representación legal de la universidad según el artículo 2 del Estatuto? | Estatuto reformado | 12 | Respuesta y original: PASS |
| Según el TUPA 2026, ¿cuál es el monto de copia simple formato A4 en acceso a información pública? | TUPA 2026 | 11 | Respuesta y original: PASS |
| En el TUPA 2026, ¿cuánto cuesta que me entreguen información por correo electrónico? | TUPA 2026 | 11 | Respuesta y original: PASS |
| Según el calendario presencial 2026-II, ¿cuándo es la matrícula extemporánea? | Calendario presencial reajustado 2026-II | 3 | Respuesta y original: PASS |
| Según el calendario presencial 2026-II, ¿cuándo suben las calificaciones finales de los cursos regulares al SIIGE? | Calendario presencial reajustado 2026-II | 4 | Respuesta y original: PASS |

Las respuestas observadas completas, pasajes, IDs de citas, versiones, huellas y las diez
capturas están en [corpus/results.json](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/query-only/corpus/results.json). Se comprobó SHA-256
de los bytes descargados, página física y renderizado del original en cada apertura.
El FUT de bachiller sigue respondiendo «Cuatro fotografías tamaño pasaporte», página 1,
inciso d. TUPA conserva S/ 0.10 para copia simple A4 y S/ 0.00 para correo electrónico,
en la página física 11, identificando la edición consultada.

## Matriz del alcance actual: esperado frente a observado

| Criterios / tareas | Esperado | Observado y evidencia | Estado |
|---|---|---|---|
| FR-001–005, P01–P05, SC-001/002, T051/T055 | Responder solo lo respaldado y abrir fuente exacta | Diez respuestas y diez originales; versión/SHA/página cotejados, `corpus/results.json` | PASS |
| FR-003–005, P06/P07 | Distinguir parcialidad, ausencia, ambigüedad y fallo técnico | Cuatro casos difíciles: fecha sin conector, expediente sin cobertura, fotos/costo parcial y vigencia no comprobada; errores técnicos en suite RAG | PASS |
| FR-007, A10, P12/P16, T054/T055 | Conservar historial y volver al mensaje | 1440, 768 y 390 px: foco, borrador y posición conservados; fallo de descarga recuperable; recarga y reinicio | PASS |
| FR-009, A9/A13, P14, SC-005, T054 | Dos perfiles actuales, titularidad y protección del historial | API: 401/403, 410 para mutaciones retiradas, 422 para STAFF nuevo; nota interna ausente; cuenta externa real en base aislada | PASS |
| FR-010–015, A11–A17, P08–P11b/P17, SC-004/006/007 | Conservar originales, carga, OCR, deduplicación y versiones | Suite documental y ciclo de versiones sin fallos; `source-stored.log`, catálogo de cinco originales y recuperación tras reinicio | PASS |
| P15/T044 | TEST aislado, OFFICIAL único en portal | Prueba constitucional y aislamiento de corpus aprobados en suite; no selección de corpus por petición | PASS |
| T053 | Regla y trazabilidad consistentes | Constitución 3.0.0, CR-003 y archivo de artefactos/evidencia anterior | PASS |
| T054 | Retirar oficina sin destruir registros | Interfaz sin acciones, servidor bloquea escrituras; ambos casos históricos conservados | PASS |
| T055 | Aceptación reproducible de consultas | 55 pruebas de servidor aprobadas, 6 de navegador y 2 repetidas tras reinicio; tipos/build correctos | PASS |
| FR-006/008, A6–A8, P13/SC-003, T043 | Flujo y comprensión de oficina | Retirados por autorización CR-003; evidencia anterior intacta, sin simular 2/2 | RETIRADO |
| T046 | Aceptación integral anterior | Sustituida por T055, conservando informe y resultados anteriores | SUSTITUIDO |

## Ejecuciones y límites

- [server-suite.json](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/query-only/server-suite.json): 54 aprobadas, 0 fallidas, 6 omitidas del
  contrato de oficina retirado. [local-accounts.json](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/query-only/local-accounts.json): 1/1.
  Total de servidor: **55 aprobadas y 6 omitidas**, sin presentar omitidas como PASS.
- [browser/browser-results.json](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/query-only/browser/browser-results.json): 6/6.
  [restart/browser-results.json](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/query-only/restart/browser-results.json): 2/2 después de detener
  y arrancar nuevamente el servidor. Conservación del hilo histórico y cita FUT en móvil.
- `typecheck.log` y `build.log`: `npm run lint` y `npm run build`, código de salida 0.
- El corpus oficial de esta instalación no se volvió a procesar: se reutilizaron OCR,
  texto, cajas y pasajes. Los ensayos de recepción/publicación/versiones se hicieron en
  bases y almacenes de prueba separados. Las pruebas viejas de oficina quedaron omitidas.
- [environment-cost.json](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/query-only/environment-cost.json): embeddings E5 locales, generación
  extractiva, **0 llamadas a modelos externos, S/ 0**. Hubo solicitudes de tipografía a
  Google Fonts en el navegador; no se afirma ausencia total de tráfico externo.
- [code-manifest.json](../../../../remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/evidence/query-only/code-manifest.json) registra las huellas del código probado.
  El entorno no contiene repositorio Git; no se inventó un commit.

El sistema explica la duda del calendario p. 4: dos fechas sin conector no acreditan un
intervalo. Se puede abrir el pasaje dudoso y seguir preguntando por otras filas validadas.
Los 585 pasajes dudosos de los cinco PDF no se convirtieron en respuestas concluyentes.
La calidad de redacción actual es extractiva y no equivale a conversación libre con un
modelo generativo externo. Se distingue consultar una edición de afirmar vigencia actual.

## Tareas y demostración

El inventario contiene **55 identificadores únicos T001–T055**: **53 acreditados** (incluyen
50 históricos y T053–T055) y **2 retirados/sustituidos**, T043 y T046. No hay tareas abiertas
del alcance vigente. Esto no convierte las antiguas tareas de oficina en funciones activas.

Guion de cinco minutos: ingresar como administrador, abrir Documentos y un original;
mostrar fuente, pasajes disponibles/dudosos y «Agregar PDF» (una copia idéntica conserva
su avance); ingresar como consultante, preguntar por las fotografías del FUT; abrir página 1,
inciso d, y volver al mensaje; preguntar por el intervalo del calendario y abrir su duda;
terminar mostrando Mis consultas. No crear un trámite ni representar una oficina real.

**Aceptación local: cerrada para CR-003.** Posteriormente se comprobó acceso público
temporal por Cloudflare Tunnel con 3/3 pruebas tras reiniciar producción. Los datos y el
procesamiento siguen locales, conforme a la decisión de mantener S/ 0. No es alojamiento
íntegro en Cloudflare. URL, resultados y limitaciones: [deployment-review.md](../../../005-operacion-y-despliegue/deployment-review.md).
No quedan solicitudes de comprensión humana para este alcance.

## Aceptación adicional CR-004 · avisos de acciones
PASS: T056–T058, tipos y compilación, 5/5 pruebas de interfaz. Cuatro pruebas con HTTP controlado y una consulta/cita real FUT; evidencia y límites en APP/evidence/action-notices/README.md. 58 tareas identificadas: 56 acreditadas, 2 retiradas/sustituidas, cero pendientes actuales. Cloudflare Tunnel entrega el cliente actualizado (HTTP 200); almacenamiento local conservado. Este resultado no convierte los dobles de interfaz en nuevas ingestiones reales.
