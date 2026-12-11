import {it,expect} from 'vitest';import {compareReadings,ambiguousDate} from '../documents/passage-rules.js';
import {prepLabel,preparationRunning} from '../../src/services/documents.js';
it('la transición EXTRACT a VALIDATE no anuncia análisis terminado antes de habilitar pasajes',()=>{
 const v={originalSaved:true,pageCount:6,generation:{stage:'VALIDATE',status:'NEEDS_REVIEW',extracted:6,pendingReview:[]}};
 expect(prepLabel(v)).toContain('validación automática en cola');expect(prepLabel(v)).not.toContain('Análisis terminado');
 expect(prepLabel({...v,automatic:{status:'READY',available:3,doubtful:2}})).toContain('3 pasajes consultables');
});
it('mantiene el seguimiento en cola VALIDATE y al reintentar hasta la nueva edición',()=>{
 const v={automaticEnabled:true,generation:{id:'new',stage:'VALIDATE',status:'NEEDS_REVIEW'}};
 expect(preparationRunning(v)).toBe(true);
 expect(preparationRunning({...v,automatic:{generationId:'old',status:'READY'}})).toBe(true);
 expect(preparationRunning({...v,automatic:{generationId:'new',status:'VALIDATING'}})).toBe(true);
 expect(preparationRunning({...v,automatic:{generationId:'new',status:'READY'}})).toBe(false);
 expect(preparationRunning({...v,automatic:{generationId:'new',status:'ERROR'}})).toBe(false);
});
it('no valida una cifra por similitud alta ni convierte dos fechas en intervalo',()=>{
 expect(compareReadings('Copia simple A4 Monto S/ 0.10','Copia simple A4 Monto S/ 0.70').valid).toBe(false);
 expect(compareReadings('Copia S/ 0.10 Correo S/ 0.00','Copia S/ 0.00 Correo S/ 0.10').valid).toBe(false);
 expect(compareReadings('No requiere pago por derecho de solicitud','Requiere pago por derecho de solicitud').valid).toBe(false);
 expect(compareReadings('07 DE SETIEMBRE 30 DE OCTUBRE DEL 2026 Exoneración','07 DE SETIEMBRE 30 DE OCTUBRE DEL 2026 Exoneración').ambiguous).toBe(true);
 expect(compareReadings('12 AGOSTO DEL 2026 Matrícula extemporánea','12 AGOSTO DEL 2026 Matrícula extemporánea').valid).toBe(true);
 expect(ambiguousDate('Exoneración 07 DE SETIEMBRE 30 generación de pagos DE OCTUBRE DEL 2026',[{x:.1,w:.1,start:0,text:'07 DE SETIEMBRE 30 DE OCTUBRE DEL 2026'}])).toBe(true);
});
