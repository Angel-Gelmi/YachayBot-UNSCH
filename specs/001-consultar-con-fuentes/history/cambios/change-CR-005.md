# CR-005 · Excepción explícita de procedencia · 2026-12-11

El usuario autoriza aceptar el original de 138 páginas «RCU N° 3932-2024-UNSCH-CU-2018 aprobado (1)», SHA-256 `c04dba04465466296d3445ea11f5486cc08ebc7ec3ca917c0e50e3ea7fed6df4`, conservando el enlace aportado como referencial aunque no corresponda a sus bytes. No se sustituye por el PDF de 93 páginas ni se inventa verificación institucional.

Excepción administrativa explícita, auditada y vinculada a la huella inmutable. `AutomaticEdition.provenance.verified` continúa false; se registran acceptedByAdmin, acceptedOriginalSha256, actor, fecha, motivo y aviso. La excepción permite validar el contenido y recuperar los pasajes aprobados para preguntas sobre esa edición; no acredita vigencia actual. Las dudas de OCR siguen excluidas. No se aplica automáticamente a otros documentos.

Administración, respuestas y visor deben indicar: «Documento aceptado por Administración. El enlace proporcionado es referencial y no corresponde al PDF original guardado. Su procedencia no se ha comprobado por coincidencia de archivo.» Las citas abren el original local de 138 páginas. El enlace externo se etiqueta «Enlace referencial».

Contrato administrativo POST `/api/admin/document-versions/:id/source-exception`: confirm=true, motivo, expectedRevision y sha256. Exige ADMIN, borrador, discrepancia SHA comprobada y trabajo inactivo. Mantiene la procedencia documental pendiente y reanuda VALIDATE, sin repetir EXTRACT ni alterar revisiones humanas históricas. No acepta un SHA distinto ni una solicitud del estudiante.

Verificación: permisos, confirmación, SHA, marca verified=false y reanudación en `source_metadata.test.ts`; tipos y compilación. La aceptación de la excepción no equivale a haber finalizado validación/indexación de los 138 folios.

## Resultado observado
Excepción aplicada por API al original exacto: revisión 5, acceptedByAdmin=true y verified=false. Trabajo VALIDATE activo, sin repetir extracción. Captura real de Administración: APP/evidence/source-exception/admin-138.png; muestra el aviso y el enlace referencial. Prueba aislada de permisos/confirmación/huella/reanudación, tipos y compilación PASS. La validación de los 138 folios continúa en segundo plano: no se acredita todavía respuesta/cita estudiantil de esta edición.
