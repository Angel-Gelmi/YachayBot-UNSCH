# Balance de T031–T035 — 8 de diciembre de 2026

El procesamiento terminó; la revisión humana de cuatro documentos no se ha realizado. No se publicaron por disponer de OCR. La publicación previa del FUT de bachiller y las huellas de los originales se conservan. T036 no se inició.

## Estado observado

| Documento | Páginas físicas | Extraídas | Texto digital detectado | OCR realizado | Resoluciones de revisión registradas | Disponible en chat |
|---|---:|---:|---:|---:|---:|---|
| FUT de bachiller | 2 | 2 | 2 | 0 | 2 previas | Sí |
| FUT de título profesional | 2 | 2 | 2 | 0 | 0 | No |
| TUPA 2026 | 194 | 194 | 3 | 194 | 0 | No |
| Estatuto reformado | 96 | 96 | 0 | 96 | 0 | No |
| Calendario presencial reajustado 2026-II | 6 | 6 | 0 | 6 | 0 | No |

Los cinco originales están guardados. No hay páginas con error de extracción. Las tres páginas mixtas del TUPA conservan el texto digital y también pasaron por OCR: las columnas no se suman. Las dos resoluciones del FUT de bachiller son anteriores a este incremento; una página aprobada y otra no sustantiva con motivo. No se atribuyen a una nueva revisión humana. Hay **298 páginas pendientes** en los otros cuatro documentos.

Las transcripciones propuestas por el asistente para calendario y FUT de título permanecen PENDING, sin reviewedBy ni reviewedAt. Se corrigieron ocho registros que habían contado indebidamente ese cotejo como aprobación; la corrección está auditada en `proposals-reclassified.json`. Los scripts de propuestas ya no llaman al servicio de aprobación humana.

## Entorno y funcionamiento

Servidor local: <http://127.0.0.1:3000>. Administración: `administrador@yachay.local`; estudiante: `estudiante@yachay.local`; personal: `personal@yachay.local`. Contraseña local de estas cuentas: `<CONTRASE?A_LOCAL_CONFIGURADA>`. Para arrancar después de cerrar la aplicación: `npm.cmd run start:local` desde la carpeta de la aplicación.

Node 24.22.1, PDF.js 6.5.438, Poppler 23.13.0, Tesseract 5.5.1 con spa. Poppler renderiza a 300 dpi y Tesseract produce TSV con coordenadas, líneas y confianza. Ejemplo real persistido: calendario, página 6, 672 caracteres y 169 cajas. No es una transcripción aprobada: omite datos de la matriz, por lo que se preparó una propuesta para cotejar.

El trabajo guarda cada página antes de continuar. Se comprobó un reinicio real mientras se procesaban los documentos: las 78 páginas completas conservaron su texto y resolución en ese momento; después del reinicio había 80 completas y la cola continuó hasta finalizar. `restart-checkpoint.json` registra ese momento anterior a la reclasificación de propuestas. La selección de página/filtro, corrección pendiente y diagnóstico permanecen al recargar.

El portal institucional mantiene OFFICIAL fijado en servidor. El proveedor actual usa embeddings locales reales multilingual-e5-base y generación extractiva del pasaje recuperado. No se añadió ninguna respuesta por trámite. La prueba con Gemini sigue fuera de lo observado, pues no hay una credencial configurada.

## Qué debe cotejar una persona

Abrir los enlaces como administrador. El archivo `evidence/second-increment/revision-pendiente.csv` de la aplicación enumera **cada una de las 298 páginas**, su motivo, tokens numéricos no validados y enlace directo. La confianza OCR solo prioriza el cotejo; no acredita exactitud.

| Documento y páginas | Dato o decisión pendiente | Abrir |
|---|---|---|
| TUPA, 1–194 | Procedencia, vigencia y ámbito; en cada ficha, título/código, requisito, importe, moneda/unidad, plazo hábil o calendario, encabezado y notas. Resolver también portadas e índices con motivo. | [Primera página](http://127.0.0.1:3000/admin/documentos/219b9ed8-c691-402e-b678-9da91844553f?page=1) |
| TUPA, 11 (impresa 6) | Ficha PE123299E43 de acceso a información pública: correo electrónico S/ 0.00; no confundir con copia A4 S/ 0.10 o CD S/ 1.00. Plazo 10 días hábiles y salvedad de la descripción. | [Ficha del anexo](http://127.0.0.1:3000/admin/documentos/219b9ed8-c691-402e-b678-9da91844553f?page=11) |
| TUPA, 194 (impresa 189) | Última tabla de sedes: asociar oficina, dirección y horario correcto. Esta página sí se procesó; no equivale a revisar todo el anexo. | [Última página](http://127.0.0.1:3000/admin/documentos/219b9ed8-c691-402e-b678-9da91844553f?page=194) |
| Estatuto, 1–96 | Artículo, numeral, remisiones, fechas y texto íntegro frente al original; cifras y palabras de baja confianza figuran por página en CSV. Todavía no se ha acreditado un cotejo humano de ninguna página. | [Primera página](http://127.0.0.1:3000/admin/documentos/c50d8f14-7df1-496a-9101-f8b8678880a9?page=1) |
| Calendario, 1–2 | Resolución 1618-2026, fecha 22 JUL 2026 — OCR confundió el día —, aprobación 2026-II y autoridades. | [Resolución](http://127.0.0.1:3000/admin/documentos/2fa19cb0-b182-4d27-80af-45a5953a58e1?page=1) |
| Calendario, 3 | Matrícula regular del 10 al 11 de agosto de 2026; conservar condiciones de ingenierías, currículo, pagos y tutoría con su fila. | [Fila de matrícula](http://127.0.0.1:3000/admin/documentos/2fa19cb0-b182-4d27-80af-45a5953a58e1?page=3) |
| Calendario, 4 | Inicio de clases 31 de agosto. La fila de exoneración imprime «07 DE SETIEMBRE 30 DE OCTUBRE DEL 2026», sin conector: confirmar el intervalo con DGA. Separar actividades 2026-II de preparación 2027-I. | [Página con ambigüedad](http://127.0.0.1:3000/admin/documentos/2fa19cb0-b182-4d27-80af-45a5953a58e1?page=4) |
| Calendario, 5 | Notas de aplazados 30–31 diciembre; final del semestre 31 diciembre; vacaciones 1 enero 2027. OCR omitió filas coloreadas. | [Fechas finales](http://127.0.0.1:3000/admin/documentos/2fa19cb0-b182-4d27-80af-45a5953a58e1?page=5) |
| Calendario, 6 | Matriz semanal, encabezados y total 83 días lectivos; OCR confunde dígitos y omite el total. Cotejar cada celda de la propuesta. | [Matriz](http://127.0.0.1:3000/admin/documentos/2fa19cb0-b182-4d27-80af-45a5953a58e1?page=6) |
| FUT de título, 1–2 | Página 1: adjuntos 1–13, inciso 4 fotografías y recibo sin inventar un monto. Página 2: «EJEMPLO - NO PRESENTAR»; decidir y justificar su exclusión como no sustantiva. | [Página 1](http://127.0.0.1:3000/admin/documentos/37f5c31e-ca74-4195-8da0-496b717bc01b?page=1) · [Página 2](http://127.0.0.1:3000/admin/documentos/37f5c31e-ca74-4195-8da0-496b717bc01b?page=2) |

## Consultas adicionales: esperado frente a observado

Se prepararon estas preguntas para el mismo recorrido del portal, sin ramas por pregunta en el código:

| Fuente | Dos formulaciones | Esperado después de revisión y publicación |
|---|---|---|
| TUPA, página física 11 | «¿Cuánto pago para que me manden por correo electrónico la información pública que solicité a la UNSCH?» / «Quiero pedir información pública de la universidad por email, ¿me cobran por enviármela?» | Información por correo electrónico: S/ 0.00, respaldado por la ficha PE123299E43, versión exacta y página 11. |
| Calendario, página física 3 | «¿Qué días son las matrículas regulares del semestre presencial 2026-II?» / «Estoy en presencial, ¿cuándo me toca matricularme de forma regular para 2026-II?» | Del 10 al 11 de agosto de 2026, conservando ámbito y condiciones de la fila, versión exacta y página 3. |

Estas cifras se leyeron visualmente del original para definir el resultado esperado; **no son respuestas positivas acreditadas del RAG**. La prueba positiva y su cita estudiantil siguen pendientes de revisión completa, validación documental y publicación. Abrir un original como administrador no equivale a abrir una cita generada por el chat. El detalle de las consultas realmente ejecutadas y sus respuestas se conserva en `pending-paraphrases.json`.

**Resultado observado:** las cuatro formulaciones devolvieron «No hay evidencia suficiente para responder esta consulta», cero citas y oferta de atención desde Mis consultas. La primera ejecución detectó que el modo extractivo consideraba suficientes dos palabras comunes y citaba un encabezado ajeno del FUT. Se corrigió exigiendo mayor cobertura de los términos consultados y se añadió una regresión. El informe de ese fallo se conserva; no se presenta como una ejecución correcta. La ausencia de evidencia ya no añade la frase «respuesta tomada del pasaje recuperado».

La consulta del FUT mantuvo «Cuatro fotografías tamaño pasaporte», respaldo alto y cita en página física 1, inciso d. El precio comercial sin evidencia conservó respaldo parcial; la consulta individual de expediente se abstuvo. El visor permite volver con Escape también si el foco está fuera del panel de escritorio.

## Matriz de comprobaciones de este tramo

| Prueba | Resultado esperado | Observado y límite |
|---|---|---|
| P08 | Fallo OCR diagnosticado, reintento por página, reanudación sin repetir completas | PASS de contrato y reinicio institucional. Simulación explícita para pérdida de lease y falta de spa; motor real probado por separado. |
| P09 | Bloquear TUPA con solo tres páginas resueltas; procesar todas y revisar antes de publicar | PASS del bloqueo y extracción 194/96/6. **Pendiente** revisión humana integral, publicación y cita positiva del anexo. |
| P10 | V1 durante V2 pendiente; V2 tras publicar; cita V1 conservada | PASS con documentos TEST, almacenamiento y base aislados; búsqueda y generación reales, PDF histórico por API autenticada. |
| P11a | No recuperar fuente futura, vencida, pendiente, fallida o ámbito ajeno | PASS de regresión FUT; también identidad de embeddings distinta excluida. |
| P11b | Abstenerse al vencer V1; sucesora futura bloqueada; un ganador concurrente | PASS: NO_EVIDENCE con ayuda y cero citas vencidas; publicación futura rechazada; un éxito y un 409. |
| P17 ampliado | Reintentos idempotentes y fallos no pierden originales/citas | PASS: rollback inducido antes del commit, recibo tras respuesta perdida, clave vieja no reactiva V1, PDF ausente 503/restaurado 200, historia después de proceso nuevo. Corte eléctrico físico no ensayado. |
| Estado de carga | Cinco originales íntegros y una versión por huella tras reinicio/importación repetida | PASS de `verifySources(true)` y bootstrap reutilizado; publicación FUT idéntica. |
| Paráfrasis TUPA/calendario | No usar borradores ni otra fuente como sustituto | PASS de las cuatro preguntas en portal. Respuesta positiva pendiente tras revisión, como se distingue arriba. |

La entrega conserva 37 pruebas de servidor aprobadas en la suite completa, más dos pruebas nuevas de pertinencia aprobadas. Tras los cambios del RAG se repitieron sus pruebas afectadas, incluidas citas y V1/V2. TypeScript y compilación pasan. La compilación mantiene el aviso de bundle mayor de 500 kB.

**Cierre final del navegador: 7/7 aprobadas**, incluida apertura de originales, recarga de lote/filtro, las cuatro paráfrasis pendientes y FUT con cita abierta/retorno por teclado a 1440, 768 y 390 píxeles. `npm.cmd run sources:verify -- --stored` terminó con código 0 y cinco resultados `ok: true` al cerrar. Las pruebas de servidor repetidas tras la corrección del texto de abstención terminaron 6/6; el ensayo anterior de V1/V2 no se altera por ese ajuste de mensaje.

## Evidencias

Todas las rutas siguientes son relativas a la aplicación, bajo `evidence/second-increment/`:

- `final-state.json`: versiones, estados, herramientas, muestra OCR, cinco huellas almacenadas, importación repetida y publicación conservada.
- `revision-pendiente.csv`: lista exhaustiva de páginas y enlaces de cotejo.
- `server-tests-final.json`, `browser-results.json`: resultados automatizados de esta ejecución.
- `version-lifecycle.json`: esperado y observado de V1/V2, caducidad, concurrencia, reinicio en proceso nuevo, retiro y reindexación.
- `restart-checkpoint.json`: reanudación real del OCR institucional.
- `cita-fut-1440.png`, `cita-fut-768.png`, `cita-fut-390.png`: cita del FUT abierta en escritorio y móvil.
- `original-unsch-tupa-2026.png`, `original-unsch-calendario-presencial-2026-ii.png`: originales abiertos en Administración; no son citas estudiantiles.

T033 permanece pendiente por la revisión humana integral y la demostración positiva del pasaje del anexo. Ninguna de esas acciones se sustituye por marcar todas las páginas como aprobadas.
