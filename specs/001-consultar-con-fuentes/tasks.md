# Tareas: Consultas con fuentes

IDs y estados conservados del registro anterior. No se han repetido pruebas por reorganizar documentos. `[X]`/`[x]`: acreditada históricamente; `[ ]`: pendiente; `[–]`: retirada, no aprobada. Los cambios CR prevalecen sobre instrucciones históricas sustituidas.

**Dependencias:** 002 aporta versiones y originales; 003 aporta pasajes elegibles; 004 verifica identidad y titularidad.

Los archivos de aplicación se resuelven desde `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/`. Las referencias `specs/...` se resuelven desde la raíz.

## Tareas asignadas

- [X] T023 [P] [US1] Escribir en `server/tests/rag_citations.test.ts` pruebas de contratos de conversaciones, query, citas y original autorizado. Cubrir P03–P05, P11–P12: cita irrelevante, fuente futura/vencida/ajena/no validada/fallida, conflicto, cambio de modelo y fallo de proveedor o buscador.

- [X] T024 [P] [US1] Preparar en `tests/e2e/student_sources.spec.ts` el recorrido de dos citas a 390/1440 px, foco, borrador, desplazamiento, títulos largos y estados vacío/cargando/error; comprobar bytes/huella, página física y texto de la versión que se abrió.

- [X] T025 [US1] Implementar en `server/rag/repository.ts` captura de punteros y generaciones al inicio de la consulta; recuperar únicamente el corpus fijado por la política del servidor: OFFICIAL en INSTITUTIONAL, TEST solo en ISOLATED_TEST de T003. En ambos exigir validación, publicación, cobertura completa y aplicabilidad a ámbito/fecha, usando el mismo buscador y sin bypass para fixtures. Descartar puntuaciones artificiales; distinguir resultado vacío de fallo y restringir recuperación al modelo de embeddings de la generación.

- [X] T026 [US1] Implementar en `server/rag/engine.ts` y `server/gemini.ts` cobertura por parte de la pregunta, mensajes ANSWERED/PARTIAL/NO_EVIDENCE/TECHNICAL_ERROR y respaldo alto/medio/insuficiente. Validar pasaje por afirmación; explicar conflicto y parte pendiente, ofrecer ayuda cuando corresponda y documentar modo extractivo. Un fallo temporal admite reintento y respaldo nulo.

- [X] T027 [US1] Conectar en `server/routes.ts` y `server/db/service.ts` crear/listar/reabrir conversación, query idempotente, consulta de cita y lectura histórica por propietario o personal autorizado. Persistir afirmación, texto exacto, página, offsets, huella, fuente y generación junto con ejecución auditable. Impedir que la petición del estudiante seleccione TEST o lea otro hilo.

- [X] T028 [US1] Implementar en `src/components/common/DocumentViewerModal.tsx` y `src/services/api.ts` visor PDF.js del original autorizado con página física, folio si existe, pasaje y fuente oficial; distinguir historia y borrador. Recuperar foco y mensaje al cerrar o al reintentar una carga fallida.

- [X] T029 [US1] Conectar en `src/pages/student/YachayBotChatPage.tsx`, `src/pages/student/StudentDashboard.tsx` y `src/pages/student/MyQueriesPage.tsx` Inicio, consulta elegida, afirmaciones, fuentes y ayuda ofrecida; conservar borrador y posición en móvil y mostrar respuesta junto a su fuente en escritorio.

- [X] T030 [US1] Ejecutar P03–P05, P11a, P12 y P16 en `specs/001-consultar-con-fuentes/quickstart.md` con el FUT real publicado, consulta nueva por caso y proveedor identificado. En P11a acreditar procedencia VERIFIED y vigencia/ámbito aplicables del FUT en la primera consulta; registrar fecha, ámbito, versión, generación y evidencia de revisión. Ejecutar las cinco exclusiones (futura, vencida, sin validar, fallida y otro ámbito) sin necesitar una sucesora, con cero fragmentos inelegibles y oferta de ayuda si no hay evidencia. Registrar completo («Cuatro fotografías tamaño pasaporte», página física 1, inciso d), parcial (precio comercial sin confirmar) e insuficiente (estado individual); verificar visor, fallo/reintento y teclado en ambos tamaños. Este es el punto de aceptación del primer recorrido del FUT; P11b y sustitución/concurrencia con V1/V2 quedan en T034.

- [X] T044 Preparar y ejecutar en `server/tests/constitutional_rag.test.ts` el PDF D-DEMO-BACH-001 exactamente como define la constitución (P15), solo en ISOLATED_TEST de T003, pasando por los mismos servicios de carga, revisión, publicación, búsqueda y citas. No cambiar su corpus TEST ni omitir validaciones. Verificar los tres niveles y el rótulo de demostración en catálogo/respuesta/visor; comprobar que el estudiante institucional jamás recupera ni abre esa fuente y que enviar corpus/modo desde el cliente devuelve 422.

- [x] T051 [US1] Recuperar solo pasajes elegibles, distinguir edición/vigencia, citar afirmaciones y avisar dudas; presupuesto local S/ 0 y registro de llamadas externas.

- [x] T052 [US1] Ejecutar diez preguntas/citas reales, tres casos difíciles, reinicio y regresión; tabla por PDF con observado y pendientes. No declara terminado T036–T046.

- [X] T059 Seleccionar oraciones completas pertinentes, conservar condiciones, tablas y citas exactas; retirar texto técnico repetido. Verificar regresión y documentar preguntas para estudiantes. Acreditación: specs/001-consultar-con-fuentes/history/cambios/change-CR-006.md; 6 pruebas de relevancia, 6 de RAG/citas, 10 consultas de recuperación/composición, tipos, compilación y 1 prueba real de navegador con cita FUT.

- [X] T060 Respetar serie/semestre numérico en recuperación y composición, identificar tabla dudosa y verificar la pregunta exacta con apertura del original. Evidencia en specs/001-consultar-con-fuentes/history/cambios/change-CR-007.md.

- [X] T062 Acreditar conteo estructurado de la serie 100 con dos lecturas, 3 consultas reales y apertura de cita multipágina. Subtarea de T061; T061 permanece abierta para otros campos y falsos conflictos.

## Historial y evidencia
[Registro anterior íntegro](../001-consultar-con-fuentes/history/pre-organizacion-modular/tasks.md). [Informes y reglas compartidas](../README.md#documentos-compartidos). Las tareas completadas no se reabren por esta reorganización.
