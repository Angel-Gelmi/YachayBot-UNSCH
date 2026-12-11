# Plan: Usuarios, acceso y experiencia

## Diseño y reutilización
server/auth, permisos, componentes de navegación y AppNotices. T036–T042 son historia de implementación, no autorización para volver a habilitar oficinas; T043 fue retirada.

## Dependencias
Aplica transversalmente a 001–003; la operación y credenciales locales se gestionan con 005.

## Orden de trabajo
1. Consultar requisitos y estado de las tareas de esta carpeta.
2. Respetar dependencias entre funcionalidades e historial de cambios.
3. Ejecutar solo el alcance vigente autorizado; conservar datos y evidencias anteriores.
4. Verificar el cambio antes de marcar una tarea.

## Verificación
Dos cuentas separadas, denegaciones, historial, mensajes de error/éxito, avisos cerrables y pruebas móvil/escritorio.

## Contratos compartidos
[Modelo de datos](../001-consultar-con-fuentes/data-model.md), [API](../001-consultar-con-fuentes/contracts/api.md), [pruebas integradas](../001-consultar-con-fuentes/quickstart.md).

## Corrección del flujo administrativo
Reutilizar AdminLayout en las rutas compartidas del chat para ADMIN y seleccionar Sidebar por rol. Conservar URLs e historial existentes, permisos del servidor y navegación del consultante. No cambia contratos ni modelo de datos. Verificar tipos, compilación y recorrido real en navegador a 1440 y 390 px.
