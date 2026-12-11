# CR-003 · YachayBot responde consultas documentales

**Aprobación:** indicación explícita del usuario de limitar el sistema a analizar PDFs y
responder preguntas para estudiantes UNSCH y personas externas interesadas, sin trámites.
**Aplicación:** 2026-12-11, America/Lima. Constitución 3.0.0.

## Alcance vigente

Administración incorpora PDFs oficiales → recepción durable → extracción digital/OCR →
validación de pasajes → indexación automática → consultante pregunta → respuesta con
evidencia → apertura del original en la página física citada. Se conserva historial propio.
Se mantienen cinco originales, sus huellas, versiones, citas antiguas y validación automática
de CR-002. El presupuesto sigue en S/ 0 y no se habilitan modelos externos.

Hay dos perfiles operativos: **consultante** y **administrador**. Consultante comprende
estudiantes y personas externas; el enum persistente STUDENT se reutiliza para no romper
sesiones/historial. Se admite correo externo con cuenta; no se introduce acceso anónimo ni
registro público en este cambio. Administración puede crear una cuenta con correo externo
y un identificador local. Las cuentas STAFF antiguas conservan autoría y datos; su acceso
visible conduce a consultas, sin bandeja de oficina ni facultades de gestión documental.

`accounts:local` aprovisiona únicamente administrador y consultante sin alterar claves
existentes. Los seis actores de las pruebas históricas permanecen en fixtures aislados;
no se crean oficinas en una instalación operativa nueva. La ruta de perfil de maqueta
redirige al chat, sin mostrar datos académicos ficticios ni formularios simulados.

Se retiran solicitudes a oficinas, tickets, asignación, derivación, respuesta pública nueva,
notas nuevas y cierre de atenciones. Los mensajes públicos anteriores se identifican como
históricos y las notas privadas siguen protegidas. No se borran ni se cierran artificialmente
YC-A433BCC8 y YC-639E67BA. P13 de comprensión de oficina/SC-003 se retira: los intentos
previos conservan sus resultados; no se presentan como 2/2 ni como tareas aprobadas.

## Requisitos y contratos actualizados

| Artefacto anterior | Regla vigente |
|---|---|
| FR-001/002/003/004/005 | Pregunta, citas, cobertura, error recuperable y OFFICIAL se mantienen; no se ofrece atención humana. |
| FR-006 y FR-008, A6–A8 | Retirados como flujos activos; solo conservación de datos y lectura autorizada heredada. |
| FR-007, A10 | Mis consultas es historial documental. Los enlaces antiguos autorizados abren el hilo histórico sin acciones de atención. |
| FR-009, A9/A13, P14, SC-005 | Mantener titularidad, sesión, privacidad, administrador/consultante y auditoría; operaciones de oficina retiradas. |
| FR-010–015, A11–A17 | Mantener originales, versiones, carga múltiple, 64 MiB, progreso, deduplicación, OCR y citas históricas según CR-002. |
| P13/SC-003, T043 | Retirados por alcance; no aprobados retroactivamente. |
| T046 | Aceptación anterior sustituida por T055; informes anteriores se conservan como historia. |
| P01–P12/P15–P17, SC-001/002/004/006/007 | Vigentes para consulta documental; referencias a oferta de oficina se sustituyen por explicar límites y reformular/verificar fuentes. |

`server/query-only.ts` aplica la política antes de las rutas antiguas. POST/PATCH/PUT/DELETE
de `/tickets...`, `/chat/conversations/:id/assistance` y gestión de `/admin/areas` o
`/admin/procedures` devuelven 410 `CONSULTATION_ONLY` con sesión (401 sin sesión).
Crear/convertir usuario a STAFF devuelve 422 `ROLE_RETIRED`. No basta ocultar botones.
Lecturas de casos históricos mantienen sus permisos existentes; el servidor no los reabre.
Archivar conversación conserva mensajes, citas y el estado de los casos heredados.
Las respuestas nuevas persisten `suggestCreateTicket:false`. Los valores históricos no
se reescriben; su interfaz no ejecuta la antigua sugerencia. No se despacha nuevo outbox de
atención desde el servidor. El procesamiento documental permanece habilitado.

No se requiere migración destructiva ni borrar tablas/cuentas. Los modelos de casos y sus
relaciones permanecen para historia. Los campos de citas, índices y almacenamiento no cambian.
La navegación de consultante contiene Inicio, Consultar a YachayBot y Mis consultas.
Administración contiene Documentos, Usuarios y acceso al chat. Las rutas antiguas de trámites,
FAQs, notificaciones y personal redirigen a consultas; los enlaces de caso por ID conservan
lectura autorizada de su hilo. El rótulo del producto cambia a «Asistente de consultas UNSCH».

## Verificación

| Comprobación | Esperado | Evidencia prevista |
|---|---|---|
| API fuera de alcance | Ningún actor crea/modifica casos; originales/historia no cambian | `query_only.test.ts` |
| Persona externa | Cuenta con correo no UNSCH puede abrir consulta, no administrar PDF | `query_only.test.ts` en base aislada |
| Historial | Casos cerrado/pendiente conservados, respuesta antigua atribuida, nota privada ausente | `query_only.spec.ts` |
| Interfaz | Sin trámites/atenciones; dos opciones actuales al crear usuario; cinco PDFs disponibles | `query_only.spec.ts` |
| RAG | Diez preguntas positivas y sus citas; parcial, insuficiente, ambigua y vigencia | `automatic_passages.spec.ts` |
| Móvil/escritorio | Abrir citas y regresar conservando mensaje/borrador | `student_sources.spec.ts` |
| Versiones/carga | Continuidad, huellas, límites, OCR y aislamiento conservados | Suite de servidor/documentos |

La suite antigua de seis contratos de oficina se conserva como `describe.skip` con etiqueta
HISTÓRICO retirado por CR-003. Esas pruebas omitidas no cuentan como aprobadas. Las pruebas
de permisos históricos, migración y RAG se mantienen; sus expectativas de oferta de atención
se cambian a `false`. El resultado observado se registra al terminar, sin reutilizar el
56/56 histórico como prueba de esta revisión.

## Registro de ejecución

PASS local, 2026-12-11: 55 pruebas de servidor aplicables aprobadas (54 + 1 de cuentas),
6 contratos de oficina omitidos; 6 pruebas de navegador y 2 después de reiniciar; diez
respuestas/citas y cinco originales intactos. Tipos/build aprobados. Costo S/ 0 y 0 llamadas
a modelos externos. Matriz, datos observados y limitaciones: [closure-review.md](../informes/closure-review.md).
T053–T055 acreditadas; 53 de 55 IDs acreditados y 2 retirados/sustituidos. Cloudflare no verificado.
