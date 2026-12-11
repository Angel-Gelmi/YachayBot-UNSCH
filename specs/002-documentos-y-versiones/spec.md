# 002-documentos-y-versiones: Documentos y versiones

Estado: separación documental del alcance existente; no constituye una aceptación nueva.

## Objetivo
Administración incorpora PDF, identifica cada versión y comprueba qué original se guardó y qué contenido está disponible para consultas.

## Requisitos vigentes
- **FR-002-01** Precargar los cinco originales con SHA-256 y deduplicación persistente.
- **FR-002-02** Aceptar lotes con resultado individual y hasta 64 MiB por archivo; conservar el estado tras recarga.
- **FR-002-03** Guardar PENDING sin rechazarlo por falta de revisión; separar recepción de disponibilidad.
- **FR-002-04** Administrar procedencia, ámbito, vigencia, nuevas versiones y retiro sin romper citas antiguas.
- **FR-002-05** La excepción CR-005 corresponde solo al PDF autorizado de 138 páginas y exige el aviso de enlace referencial.

## Aceptación
Cinco huellas guardadas, duplicado con otro nombre, lote mixto y TUPA completo; V1/V2, caducidad, concurrencia y retiro.

## Dependencias
003 procesa y valida lo recibido; 001 usa versiones elegibles; 004 restringe acciones administrativas.

## Trazabilidad
Los IDs T se conservan del plan original. El alcance vigente se interpreta con la [constitución](../../.specify/memory/constitution.md), los cambios CR y el [índice](../README.md).
