# Plan: Operación, calidad y despliegue

## Diseño y reutilización
package.json, prisma, configuración, scripts start-local/start-public/stop-public y DEPLOYMENT.md. Los datos y OCR permanecen locales.

## Dependencias
Da soporte a todas las funcionalidades. T046 es un cierre histórico retirado, no una aceptación vigente pendiente de simular.

## Orden de trabajo
1. Consultar requisitos y estado de las tareas de esta carpeta.
2. Respetar dependencias entre funcionalidades e historial de cambios.
3. Ejecutar solo el alcance vigente autorizado; conservar datos y evidencias anteriores.
4. Verificar el cambio antes de marcar una tarea.

## Verificación
Verificación de instalación, migraciones, compilación pública, regresión y acceso por Tunnel; nunca inferir disponibilidad pública de una prueba local.

## Contratos compartidos
[Modelo de datos](../001-consultar-con-fuentes/data-model.md), [API](../001-consultar-con-fuentes/contracts/api.md), [pruebas integradas](../001-consultar-con-fuentes/quickstart.md).
