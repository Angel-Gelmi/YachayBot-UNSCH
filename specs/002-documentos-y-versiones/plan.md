# Plan: Documentos y versiones

## Diseño y reutilización
server/documents, AdminDocumentsPage, almacenamiento durable y fuentes iniciales. Reutilizar recepción, bootstrap y control de revisión/concurrencia.

## Dependencias
003 procesa y valida lo recibido; 001 usa versiones elegibles; 004 restringe acciones administrativas.

## Orden de trabajo
1. Consultar requisitos y estado de las tareas de esta carpeta.
2. Respetar dependencias entre funcionalidades e historial de cambios.
3. Ejecutar solo el alcance vigente autorizado; conservar datos y evidencias anteriores.
4. Verificar el cambio antes de marcar una tarea.

## Verificación
Cinco huellas guardadas, duplicado con otro nombre, lote mixto y TUPA completo; V1/V2, caducidad, concurrencia y retiro.

## Contratos compartidos
[Modelo de datos](../001-consultar-con-fuentes/data-model.md), [API](../001-consultar-con-fuentes/contracts/api.md), [pruebas integradas](../001-consultar-con-fuentes/quickstart.md).
