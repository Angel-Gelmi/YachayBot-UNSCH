# YachayBot UNSCH

Asistente de consultas universitarias basado en documentos, con recuperación de pasajes, análisis de PDF y citas al original.

- [Aplicación e instrucciones](remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/README.md)
- [Despliegue](remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/DEPLOYMENT.md)
- [Especificaciones por funcionalidad](specs/README.md)
- [Tareas y estado por funcionalidad](specs/README.md#estado-al-reorganizar)
- [Constitución](.specify/memory/constitution.md)
- [Fuentes oficiales](docs/fuentes-oficiales-unsch/README.md)

Las credenciales, las bases de datos, los archivos de ejecución y las evidencias locales no se publican. Configura tu entorno con `.env.example`; las referencias a contraseñas en la documentación son marcadores, no claves de acceso.

Este repositorio contiene el código del proyecto. Publicarlo en GitHub no despliega automáticamente el servidor ni los servicios locales de OCR y base de datos.

## Organizaci?n del proyecto

Abre **[YachayBot.code-workspace](YachayBot.code-workspace)** en VS Code para ver la aplicaci?n con un nombre corto y las carpetas agrupadas. Los archivos generados se ocultan en esa vista; siguen en el disco.

| Ubicaci?n | Contenido |
| --- | --- |
| `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/` | Aplicaci?n: `src` interfaz, `server` API y RAG, `prisma` datos, `scripts` herramientas, `tests` pruebas. |
| `docs/fuentes-oficiales-unsch/` | Los cinco PDF originales del cat?logo y sus fuentes. |
| `docs/referencias/campusflow/` | Referencia visual hist?rica, independiente de la aplicaci?n. |
| `specs/` | Requisitos, planificaci?n, cambios e informes de aceptaci?n. |
| `.specify/` y `.agents/` | Constituci?n, plantillas y habilidades de Spec Kit. |

Usa **npm** y `package-lock.json` para instalar las dependencias. Se conserva la ruta f?sica de la aplicaci?n porque los servicios locales y las rutas de datos dependen de ella.

Consulta el [registro de organizaci?n](docs/organizacion.md) para conocer los archivos retirados y las comprobaciones realizadas.

- [Preguntas probadas para el chatbot](docs/preguntas-para-yachaybot.md)
