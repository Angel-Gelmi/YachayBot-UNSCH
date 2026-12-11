# 005-operacion-y-despliegue: Operación, calidad y despliegue

Estado: separación documental del alcance existente; no constituye una aceptación nueva.

## Objetivo
Ejecutar YachayBot de forma reproducible con presupuesto S/ 0, datos persistentes y acceso mediante Cloudflare Tunnel cuando la computadora esté encendida.

## Requisitos vigentes
- **FR-005-01** Conservar instalación reproducible, migraciones incrementales y PostgreSQL/pgvector.
- **FR-005-02** Separar la instalación TEST del portal institucional y no publicar credenciales ni datos privados.
- **FR-005-03** Ejecutar tipos, compilación y pruebas según el alcance; distinguir esperado de observado.
- **FR-005-04** Distinguir aceptación local del acceso público y de un despliegue íntegro en la nube.
- **FR-005-05** Mantener artefactos del servidor fuera del directorio público y documentar arranque/parada.

## Aceptación
Verificación de instalación, migraciones, compilación pública, regresión y acceso por Tunnel; nunca inferir disponibilidad pública de una prueba local.

## Dependencias
Da soporte a todas las funcionalidades. T046 es un cierre histórico retirado, no una aceptación vigente pendiente de simular.

## Trazabilidad
Los IDs T se conservan del plan original. El alcance vigente se interpreta con la [constitución](../../.specify/memory/constitution.md), los cambios CR y el [índice](../README.md).
