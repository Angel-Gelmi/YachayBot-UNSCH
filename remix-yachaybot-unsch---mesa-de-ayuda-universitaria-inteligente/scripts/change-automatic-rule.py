from pathlib import Path
import json,hashlib
root=Path('..');feature=root/'specs/001-consultar-con-fuentes'
constitution=root/'.specify/memory/constitution.md'
backup=Path('evidence/auto-passages/constitution-1.0.0.md')
if not backup.exists():backup.write_bytes(constitution.read_bytes())
def change(p,old,new):
 s=p.read_text(encoding='utf8');s=s.replace(old,new);p.write_text(s,encoding='utf8')
change(constitution,'Los errores de extracción o indexación DEBEN ser\nvisibles y no habilitar documentos incompletos como evidencia válida.','Los errores de extracción, validación o indexación DEBEN ser visibles por pasaje. Solo los\npasajes comprobados se habilitan; una duda no bloquea otros pasajes válidos del documento.')
change(constitution,'**Versión**: 1.0.0','**Versión**: 2.0.0')
amendment='''
## Enmienda CR-002 ratificada por el usuario — 2026-12-08

Esta enmienda redefine la habilitación documental de los principios I, II y VI y prevalece
sobre la obligación anterior de revisión/publicación humana por página. Se conservan los
seis principios, la fecha de ratificación y las revisiones históricas; no se reclasifica una
revisión automática como humana. La versión anterior se conserva en la evidencia CR-002.

**Qué debe cumplir.** Recepción, extracción, validación de pasajes, indexación y disponibilidad
de una edición oficial DEBEN ser automáticas, para los cinco PDF iniciales y cargas futuras.
Cada pasaje DEBE quedar como validado automáticamente, dudoso, excluido con motivo o con
revisión humana histórica. El registro automático DEBE incluir método, versión, resultado,
identidad de sistema, huella, página, texto y coordenadas disponibles. No exige aprobación
humana para servir otros pasajes comprobados. Cifras, fechas, requisitos y plazos escaneados
requieren contraste regional independiente y relación comprobable con contexto, fila,
modalidad, encabezado, unidad y notas. Confianza OCR o similitud no bastan. Una discrepancia,
un encabezado ausente o ambigüedad excluyen la afirmación concluyente y producen un aviso
localizable. La lectura de una edición no prueba qué regla aplica hoy: las preguntas de
vigencia requieren además ámbito y vigencia comprobados. No inventar vigencia a partir de
la fecha de carga. Las citas anteriores conservan su versión y pasaje.

**Cómo comprobarlo.** Dos preguntas reales por PDF, al menos una parafraseada; diez citas
abiertas sobre el original, más duda de fecha, falta de cobertura y respaldo parcial.
Repetir tras reinicio, verificar copia idéntica sin repetir extracción y coexistencia de
pasajes dudosos/consultables. Registrar llamadas externas y presupuesto S/ 0: OCR, embeddings
y recuperación locales por defecto, sin PDF completo enviado por consulta. Solo declarar
5 de 5 consultables tras obtener una respuesta positiva verificable de cada documento.
Esto no acredita la finalización de atención humana ni del proyecto completo.
'''
if '## Enmienda CR-002' not in constitution.read_text(encoding='utf8'):
 with constitution.open('a',encoding='utf8') as f:f.write(amendment)
notice='''
> **Regla vigente CR-002 (2026-12-08), constitución 2.0.0.** La habilitación se decide por
> pasaje validado automáticamente; no requiere aprobación ni publicación humana por página.
> Los apartados previos que exigen todas las páginas aprobadas/publicación manual describen
> el diseño sustituido y se conservan como trazabilidad. La revisión humana histórica no se
> modifica. Consulta de edición identificada y consulta de regla vigente tienen filtros distintos.
> Implementación/aceptación del cambio: [change-CR-002.md](change-CR-002.md).

'''
for name in ['spec.md','plan.md','data-model.md','research.md','quickstart.md','tasks.md']:
 p=feature/name;s=p.read_text(encoding='utf8')
 if '> **Regla vigente CR-002' not in s:
  n=s.find('\n');s=s[:n+1]+notice+s[n+1:];p.write_text(s,encoding='utf8')
p=feature/'contracts/api.md';s=p.read_text(encoding='utf8')
if '> **Regla vigente CR-002' not in s:
 n=s.find('\n');s=s[:n+1]+notice.replace('(change-CR-002.md)','(../change-CR-002.md)')+s[n+1:];p.write_text(s,encoding='utf8')
change(feature/'plan.md','[1.0.0]','[2.0.0]')
change(feature/'spec.md','| FR-015 | Distinguir recibido, en procesamiento, requiere revisión, listo para publicar, disponible para consultas y error con motivo. Identificar páginas escaneadas incluso en PDF mixtos. Permitir reintentar fallos y revisar el reconocimiento de fechas, montos y tablas contra el original antes de publicar. | A15–A17 |','| FR-015 | Distinguir recibido, extracción, validación automática, pasajes disponibles/dudosos y error recuperable. Analizar todas las páginas; contrastar regiones críticas y habilitar solo pasajes comprobados sin aprobación humana obligatoria. Conservar contexto y procedencia de cada afirmación. | A15–A17, CR-002 |')
p=feature/'tasks.md';s=p.read_text(encoding='utf8');lines=s.splitlines();lines=[('- [ ] T033 [US3] CR-002: clasificar los pasajes de las cinco fuentes (300 páginas), conservar originales/OCR e historia humana; habilitar automáticamente pasajes comprobados y excluir dudas localizadas sin bloquear el documento. Acreditar dos preguntas reales por PDF, diez citas abiertas, duda/ausencia/parcialidad y reinicio; no exige revisar humanamente 300 páginas. Ver T047–T052 y change-CR-002.md.' if line.startswith('- [ ] T033 ') else line) for line in lines];s='\n'.join(lines)+'\n'
if 'T047 [US3]' not in s:s+='''
## CR-002 · Validación y disponibilidad automáticas

- [ ] T047 [US3] Actualizar constitución 2.0.0, spec, plan, T033, contratos, modelo y pruebas; preservar versión anterior y registrar regla sustituida.
- [ ] T048 [US3] Persistir validación por pasaje con método/versión/actor de sistema, contexto, huella, página, texto y dudas; reutilizar OCR y distinguir historia humana.
- [ ] T049 [US3] Probar estructura local y segunda lectura regional en TUPA/calendario; excluir cifras discrepantes y ambigüedades; cache por huella/página/extractor.
- [ ] T050 [US3] Encadenar Agregar PDF → extracción → validación → índice automáticamente; disponibilidad parcial, aviso administrativo, deduplicación e historia sin pasos de terminal para el usuario.
- [ ] T051 [US1] Recuperar solo pasajes elegibles, distinguir edición/vigencia, citar afirmaciones y avisar dudas; presupuesto local S/ 0 y registro de llamadas externas.
- [ ] T052 [US1] Ejecutar diez preguntas/citas reales, tres casos difíciles, reinicio y regresión; tabla por PDF con observado y pendientes. No declara terminado T036–T046.
'''
p.write_text(s,encoding='utf8')
p=feature/'source-inventory.json';d=json.loads(p.read_text(encoding='utf8'));d['publicationPolicy']='CR-002: import PENDING; automatically validate provenance and passages, index eligible edition evidence, retain doubtful passages with reasons. Current rules require separately verified scope and validity. Never record automatic checks as human review.';p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
p=Path('src/pages/admin/DocumentPreparationPage.tsx');s=p.read_text(encoding='utf8');s=s.replace('<section className="source-panel"><h2>Disponibilidad para consultas</h2>','{!v.automatic&&<section className="source-panel"><h2>Disponibilidad para consultas</h2>');s=s.replace('{v.generation.error}</p>}</section>','{v.generation.error}</p>}</section>}');p.write_text(s,encoding='utf8')
print('CR-002 synchronized; historical evidence preserved')
