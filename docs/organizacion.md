# Organizaci?n del repositorio ? 11 de diciembre de 2026

Cambios autorizados por el propietario:

- Retiradas seis copias PDF id?nticas por SHA-256 a los cinco originales can?nicos. Se mantienen los originales, sus rutas y el inventario hist?rico. Espacio de copias retiradas: 66 444 593 bytes.
- Retirado `bun.lock`: el proyecto usa npm, sus scripts y `package-lock.json`.
- Referencia CampusFlow trasladada a `docs/referencias/campusflow/`, eliminando la doble carpeta contenedora.
- A?adidos ?ndice de carpetas y espacio de trabajo de VS Code con nombres legibles.

Se conservan el c?digo, las pruebas, los informes, las habilidades y los scripts de diagn?stico: no hay evidencia suficiente para considerarlos desechables. Tampoco se modifican `.runtime`, `.data`, `.pgdata`, credenciales, conversaciones, OCR, ?ndices o archivos originales subidos por Administraci?n. La ruta del servidor permanece igual.

Los archivos retirados y la ubicaci?n anterior de las referencias siguen recuperables en el historial Git. No se reescribe ese historial.

## Verificaci?n ejecutada

- `npm run lint`: correcto (`tsc --noEmit`).
- `npm run sources:verify -- --stored`: 5 de 5 originales guardados coinciden con sus huellas.
- No se necesit? reiniciar el servidor ni modificar el comportamiento de la aplicaci?n.
