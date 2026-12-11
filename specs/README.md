# Especificaciones de YachayBot UNSCH

Cada carpeta representa una funcionalidad del producto, no un turno de conversación ni un PDF. La numeración organiza el repositorio; las dependencias determinan el orden de ejecución.

| Funcionalidad | Alcance | Documentos |
|---|---|---|
| `001-consultar-con-fuentes` | Consultas con fuentes | [Spec](001-consultar-con-fuentes/spec.md) · [Plan](001-consultar-con-fuentes/plan.md) · [Tareas](001-consultar-con-fuentes/tasks.md) |
| `002-documentos-y-versiones` | Documentos y versiones | [Spec](002-documentos-y-versiones/spec.md) · [Plan](002-documentos-y-versiones/plan.md) · [Tareas](002-documentos-y-versiones/tasks.md) |
| `003-ocr-y-validacion` | OCR y validación de pasajes | [Spec](003-ocr-y-validacion/spec.md) · [Plan](003-ocr-y-validacion/plan.md) · [Tareas](003-ocr-y-validacion/tasks.md) |
| `004-usuarios-y-experiencia` | Usuarios, acceso y experiencia | [Spec](004-usuarios-y-experiencia/spec.md) · [Plan](004-usuarios-y-experiencia/plan.md) · [Tareas](004-usuarios-y-experiencia/tasks.md) |
| `005-operacion-y-despliegue` | Operación, calidad y despliegue | [Spec](005-operacion-y-despliegue/spec.md) · [Plan](005-operacion-y-despliegue/plan.md) · [Tareas](005-operacion-y-despliegue/tasks.md) |

## Cómo trabajar con Spec Kit

- `spec.md` define el comportamiento y los criterios verificables.
- `plan.md` define diseño, dependencias y verificación.
- `tasks.md` conserva una única ubicación por tarea. Los identificadores T001–T063 son globales y no se renumeran.
- Para trabajar en una funcionalidad, selecciona su carpeta con `SPECIFY_FEATURE_DIRECTORY=specs/<carpeta>`; el estado predeterminado sigue en `.specify/feature.json`.
- Los cambios de alcance CR son registros transversales, no funcionalidades independientes.

## Documentos compartidos

Se conservan estas rutas por compatibilidad con el importador, los scripts y el historial:

- [Constitución](../.specify/memory/constitution.md).
- [Modelo](001-consultar-con-fuentes/data-model.md), [API](001-consultar-con-fuentes/contracts/api.md), [investigación](001-consultar-con-fuentes/research.md), [pruebas integradas](001-consultar-con-fuentes/quickstart.md) e [inventario de fuentes](001-consultar-con-fuentes/source-inventory.json).
- [Flujos](001-consultar-con-fuentes/user-flows.md), [cierre local histórico](001-consultar-con-fuentes/history/informes/closure-review.md), [despliegue](005-operacion-y-despliegue/deployment-review.md).
- [CR-002: validación automática](001-consultar-con-fuentes/history/cambios/change-CR-002.md), [CR-003: solo consultas](001-consultar-con-fuentes/history/cambios/change-CR-003.md), [CR-004: avisos](001-consultar-con-fuentes/history/cambios/change-CR-004.md), [CR-005: excepción de fuente](001-consultar-con-fuentes/history/cambios/change-CR-005.md), [CR-006: pertinencia](001-consultar-con-fuentes/history/cambios/change-CR-006.md), [CR-007: currículo](001-consultar-con-fuentes/history/cambios/change-CR-007.md).
- [Registro previo a la organización](001-consultar-con-fuentes/history/pre-organizacion-modular/tasks.md). Sus enlaces y la palabra FEATURE describen la ubicación original; no es una segunda lista ejecutable.

## Estado al reorganizar

63 IDs únicos: 60 acreditados, 2 retirados (T043 y T046), 1 pendiente (T061, en **003-ocr-y-validacion**). T062 acredita solo el conteo de la serie 100; no resuelve todos los campos y falsos conflictos pendientes de T061. Los informes anteriores conservan los totales de su fecha.

La organización no cambia el servidor, las bases de datos, las fuentes ni las cuentas. No se adopta el dominio de membresías/productos de la imagen: esa imagen se usa únicamente como referencia de estructura.
