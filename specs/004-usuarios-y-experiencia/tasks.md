# Tareas: Usuarios, acceso y experiencia

IDs y estados conservados del registro anterior. No se han repetido pruebas por reorganizar documentos. `[X]`/`[x]`: acreditada históricamente; `[ ]`: pendiente; `[–]`: retirada, no aprobada. Los cambios CR prevalecen sobre instrucciones históricas sustituidas.

**Dependencias:** Aplica transversalmente a 001–003; la operación y credenciales locales se gestionan con 005.

Los archivos de aplicación se resuelven desde `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/`. Las referencias `specs/...` se resuelven desde la raíz.

## Tareas asignadas

- [X] T009 Centralizar en `server/auth/middleware.ts` la sesión actual y las decisiones por titular, área/asignación y rol, incluidas mutaciones con protección CSRF/Origin. En `server/db/service.ts` registrar actor, acción, recurso y fecha y escribir eventos de notificación junto con la operación que los origina.

- [X] T036 [P] [US2] Escribir en `server/tests/assistance_contract.test.ts` pruebas de contratos de solicitud, lectura/borrado de conversación, mensajes, asignación, derivación y cierre. Incluir doble solicitud, sesión vencida, revocación de permisos, caso sin oficina y nota interna en P13–P14.

- [X] T037 [P] [US2] Escribir en `tests/e2e/assistance.spec.ts` el recorrido estudiante → personal → estudiante y entrada por notificación o enlace de caso antiguo; comprobar que se abre el mensaje correcto tras recarga y nuevo inicio de sesión.

- [X] T038 [US2] Completar la migración de casos históricos en `prisma/migrations/20261208000200_atenciones/migration.sql`: «Un caso abierto por (studentId,conversationId,topicKey)», «areaId nullable para clasificación» y vínculo válido con el estudiante. Conservar el hilo existente o crear uno por caso antiguo sin vínculo, con mapeo único y mensajes públicos proyectados una sola vez.

- [X] T039 [US2] Implementar en `server/db/service.ts` y `server/routes.ts` solicitud explícita e idempotente desde el mensaje; área desconocida queda pendiente de asignación. Bloquear con 409 la eliminación del hilo abierto; después, archivar preservando evidencia. Incluir estado, oficina y respuesta humana en historial.

- [X] T040 [US2] Aplicar alcance de personal a lista/detalle, asignación, derivación, mensaje público, nota interna y cierre en `server/routes.ts`. Proyectar eventos públicos en hilo y notificación con id de origen único y outbox; excluir notas del JSON estudiantil, correo/notificación y contexto RAG. Preservar la bandeja y los permisos por destino.

- [X] T041 [US2] Completar gestión mínima de usuarios, áreas y auditoría de `specs/001-consultar-con-fuentes/contracts/api.md` en `server/routes.ts` y `src/pages/admin/AdminUsersPage.tsx`, incluyendo cambios de rol/área efectivos en la siguiente petición y registro consultable por Administración. Comprobar P14 con cuentas de ambos roles y áreas.

- [X] T042 [US2] Conectar en `src/pages/staff/StaffTicketInboxPage.tsx` y `src/pages/staff/StaffTicketDetailPage.tsx` asignación, clasificación autorizada, derivación, respuesta, nota interna y cierre; mostrar al personal la pregunta, fuentes y parte pendiente de la consulta.

- [–] T043 **RETIRADA/SUSTITUIDA POR CR-003; no acreditada como PASS.** [US2] Actualizar `src/App.tsx`, `src/components/common/Sidebar.tsx`, `src/components/common/MobileNav.tsx`, `src/components/common/NotificationPopover.tsx`, `src/pages/student/StudentDashboard.tsx`, `src/pages/student/YachayBotChatPage.tsx`, `src/pages/student/NotificationsPage.tsx` y `src/pages/student/MyQueriesPage.tsx` para solicitar ayuda desde el mensaje, seguir en Mis consultas y redirigir enlaces estudiantiles heredados por titular. Comprobar P13–P14 en navegador y por contrato. Para SC-003/P13 pedir al estudiante «¿Qué información obtuviste del documento y qué te confirmó la oficina?». Registrar su respuesta literal sin sugerirla, runId, participante seudonimizado, evaluador y referencias al pasaje/mensaje público; evaluar las dos atribuciones según la rúbrica de quickstart. Aprobar solo si ambas son correctas y no atribuye al documento lo que estaba pendiente. Una prueba automatizada de navegación no sustituye esta comprobación de comprensión; consolidar evidencia en T046.

- [X] T053 Actualizar constitución 3.0.0 y artefactos CR-003; preservar versiones y evidencia del alcance anterior, retirar P13/SC-003 sin simular aprobación.

- [X] T054 Retirar atención/trámites de navegación y chat; bloquear mutaciones heredadas por servidor, mantener historial/citas y dos perfiles operativos, consultante y administrador.

- [X] T055 Verificar consultas completas/parciales/insuficientes, diez citas de los cinco PDF, acceso privado, interfaz móvil/escritorio, originales y casos históricos intactos; registrar aceptación local del nuevo alcance y mantener despliegue público separado.

- [X] T056 Documentar N01–N05 y el plan de avisos en specs/001-consultar-con-fuentes/history/cambios/change-CR-004.md y artefactos relacionados.

- [X] T057 Implementar un contenedor global accesible y mensajes según resultado real de documentos, acceso e historial/chat, sin avisos repetidos por sondeo.

- [X] T058 Verificar lote mixto, error/éxito de guardado, cierre con X, chat técnico/parcial, móvil/escritorio, consulta real FUT y compilación; registrar dobles frente a resultados reales.

## Historial y evidencia
[Registro anterior íntegro](../001-consultar-con-fuentes/history/pre-organizacion-modular/tasks.md). [Informes y reglas compartidas](../README.md#documentos-compartidos). Las tareas completadas no se reabren por esta reorganización.

- [X] T063 Aplicar FR-004-06 en App.tsx y Sidebar.tsx: menú administrativo estable de tres opciones, historial dentro del chat, redirección de Inicio heredado y verificación real escritorio/móvil, sin alterar navegación del consultante.

Evidencia T063 (2026-12-11): `npm run lint` y `npm run build` PASS. Playwright con sesión real de administrador a 1440 y 390 px: Documentos → chat → Mis consultas → recarga → Usuarios → Documentos, tres enlaces estables y chat activo en historial; /app/dashboard redirige al chat. Sesión de estudiante conserva sus tres enlaces e Inicio. Capturas locales en `evidence/navigation/admin-1440.png` y `admin-390.png`; ejecutor local `.runtime/check-admin-navigation.mjs`. No se modificaron PDFs, datos, permisos ni recuperación RAG.
