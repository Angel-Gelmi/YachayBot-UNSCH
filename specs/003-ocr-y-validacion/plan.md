# Plan: OCR y validación de pasajes

## Diseño y reutilización
server/jobs, server/documents/automatic.ts, passage-rules.ts y preparación administrativa. Persistir validaciones y generaciones de índice sin modificar originales.

## Dependencias
002 proporciona originales íntegros; 001 consume pasajes elegibles. El conteo acotado de T062 no cierra toda T061.

## Orden de trabajo
1. Consultar requisitos y estado de las tareas de esta carpeta.
2. Respetar dependencias entre funcionalidades e historial de cambios.
3. Ejecutar solo el alcance vigente autorizado; conservar datos y evidencias anteriores.
4. Verificar el cambio antes de marcar una tarea.

## Verificación
OCR real, reinicio, fallo por página, escaneo mixto y discrepancias. Pendiente T061: otros campos de tablas 26–27 y falsos conflictos del currículo.

## Contratos compartidos
[Modelo de datos](../001-consultar-con-fuentes/data-model.md), [API](../001-consultar-con-fuentes/contracts/api.md), [pruebas integradas](../001-consultar-con-fuentes/quickstart.md).
