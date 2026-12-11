# 003-ocr-y-validacion: OCR y validación de pasajes

Estado: separación documental del alcance existente; no constituye una aceptación nueva.

## Objetivo
Procesar automáticamente texto digital y escaneos, validar por pasaje y habilitar evidencia utilizable sin exigir aprobación humana por página.

## Requisitos vigentes
- **FR-003-01** Usar PDF.js para texto digital, Poppler y Tesseract spa para escaneos; reanudar trabajos y reutilizar caché.
- **FR-003-02** Conservar página física, coordenadas, texto, huella y versión del método.
- **FR-003-03** Contrastar cifras y tablas con lecturas independientes; excluir solo el pasaje dudoso y registrar el motivo.
- **FR-003-04** Registrar identidad de sistema para validación automática; no simular revisión humana.
- **FR-003-05** Conservar la continuidad entre páginas y asociación de columnas, encabezados, unidades y filas.

## Aceptación
OCR real, reinicio, fallo por página, escaneo mixto y discrepancias. Pendiente T061: otros campos de tablas 26–27 y falsos conflictos del currículo.

## Dependencias
002 proporciona originales íntegros; 001 consume pasajes elegibles. El conteo acotado de T062 no cierra toda T061.

## Trazabilidad
Los IDs T se conservan del plan original. El alcance vigente se interpreta con la [constitución](../../.specify/memory/constitution.md), los cambios CR y el [índice](../README.md).
