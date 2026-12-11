# Tareas: OCR y validación de pasajes

IDs y estados conservados del registro anterior. No se han repetido pruebas por reorganizar documentos. `[X]`/`[x]`: acreditada históricamente; `[ ]`: pendiente; `[–]`: retirada, no aprobada. Los cambios CR prevalecen sobre instrucciones históricas sustituidas.

**Dependencias:** 002 proporciona originales íntegros; 001 consume pasajes elegibles. El conteo acotado de T062 no cierra toda T061.

Los archivos de aplicación se resuelven desde `remix-yachaybot-unsch---mesa-de-ayuda-universitaria-inteligente/`. Las referencias `specs/...` se resuelven desde la raíz.

## Tareas asignadas

- [X] T017 [US3] Implementar en `server/jobs/worker.ts` y `server/rag/pdf.ts` cola persistente, extracción digital por página, inventario 1..N y detección de áreas de imagen sin texto; configurar lease de 60 s, latido de 15 s y token que impida escribir después de perderlo. Separar trabajo de recepción. Dejar pendientes las páginas que requieren OCR.

- [X] T019 [US3] Implementar en `server/documents/index.ts` la generación candidata desde páginas revisadas, «Una página física por chunk», offsets/cajas y contexto de tablas. Persistir modelo, dimensiones, huella de texto y secuencia; impedir mezclar vectores de proveedores y bloquear READY si falta algún fragmento.

- [X] T031 [US3] Implementar en `server/jobs/ocr.ts` OCR en español fuera del proceso HTTP con Poppler a 300 dpi y Tesseract 5 TSV/hOCR; un proceso OCR concurrente. Normalizar cajas, rotación, encabezados, filas, unidades y notas. Registrar por página OCR_REQUIRED/OCR_RUNNING/EXTRACTED o ERROR y diagnóstico recuperable si faltan herramientas.

- [X] T032 [US3] Conectar en `server/jobs/worker.ts`, `server/routes.ts` y `src/pages/admin/DocumentPreparationPage.tsx` reintentos por página, filtros y corrección auditada de tablas, fechas y montos. Revisar decisiones junto al original y persistir checkpoints antes de tomar la siguiente página; al reindexar una publicada, crear otra generación.

- [x] T033 [US3] CR-002: clasificar los pasajes de las cinco fuentes (300 páginas), conservar originales/OCR e historia humana; habilitar automáticamente pasajes comprobados y excluir dudas localizadas sin bloquear el documento. Acreditar dos preguntas reales por PDF, diez citas abiertas, duda/ausencia/parcialidad y reinicio; no exige revisar humanamente 300 páginas. Ver T047–T052 y specs/001-consultar-con-fuentes/history/cambios/change-CR-002.md.

- [x] T047 [US3] Actualizar constitución 2.0.0, spec, plan, T033, contratos, modelo y pruebas; preservar versión anterior y registrar regla sustituida.

- [x] T048 [US3] Persistir validación por pasaje con método/versión/actor de sistema, contexto, huella, página, texto y dudas; reutilizar OCR y distinguir historia humana.

- [x] T049 [US3] Probar estructura local y segunda lectura regional en TUPA/calendario; excluir cifras discrepantes y ambigüedades; cache por huella/página/extractor.

- [x] T050 [US3] Encadenar Agregar PDF → extracción → validación → índice automáticamente; disponibilidad parcial, aviso administrativo, deduplicación e historia sin pasos de terminal para el usuario.

- [ ] T061 Resolver y contrastar tablas de páginas 26–27 para contar asignaturas por semestre; corregir falsos conflictos en preguntas del currículo y acreditar respuestas positivas.

## Historial y evidencia
[Registro anterior íntegro](../001-consultar-con-fuentes/history/pre-organizacion-modular/tasks.md). [Informes y reglas compartidas](../README.md#documentos-compartidos). Las tareas completadas no se reabren por esta reorganización.
