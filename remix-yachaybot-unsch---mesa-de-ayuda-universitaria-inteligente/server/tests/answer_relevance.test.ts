import {it,expect} from 'vitest';
import {composeAnswer,focusedQuote} from '../rag/answer.js';
import {queryScope} from '../rag/repository.js';
it('el documento de título conserva su ámbito aunque pregunte por el grado de bachiller',()=>{
 expect(queryScope('En el FUT de título profesional, constancia de SUNEDU del grado de bachiller')).toBe('TITULO_PROFESIONAL');
});
it('etiquetas comunes de un formulario no respaldan otra consulta ni se presentan como respuesta alta',async()=>{
 const header={id:'unit-header',score:0.9,content:'GRADO ACADÉMICO DE BACHILLER. Correo Electrónico. Información Étnica. Primera Matrícula. Semestre. Documentos que se adjuntan.'};
 for(const question of ['¿Cuánto pago para que me manden por correo electrónico la información pública que solicité a la UNSCH?','Quiero pedir información pública de la universidad por email, ¿me cobran por enviármela?','¿Qué días son las matrículas regulares del semestre presencial 2026-II?','Estoy en presencial, ¿cuándo me toca matricularme de forma regular para 2026-II?']){
  const result=await composeAnswer(question,[header]);expect(result.claims).toHaveLength(0);expect(result.unansweredParts).not.toHaveLength(0);
 }
});
it('conserva extracción genérica cuando el pasaje sí cubre los términos consultados',async()=>{
 const content='Matrícula regular del semestre presencial 2026-II: del 10 al 11 de agosto de 2026.';
 const result=await composeAnswer('¿Qué días son las matrículas regulares del semestre presencial 2026-II?',[{id:'unit-row',score:0.9,content}]);
 expect(result.claims).toHaveLength(1);expect(result.claims[0].quote).toBe(content);
});

it('selecciona una oración pertinente y conserva la cita literal',()=>{
 const text='La universidad desarrolla investigación. El rector ejerce la representación legal de la universidad. La sede se encuentra en Ayacucho.';
 const quote=focusedQuote('¿Quién ejerce la representación legal de la universidad?',text);
 expect(quote).toBe('El rector ejerce la representación legal de la universidad.');expect(text.includes(quote)).toBe(true);
});
it('no corta importes decimales ni condiciones de la respuesta',()=>{
 const text='La oficina brinda atención. La copia simple cuesta S/ 0.10 por hoja. Excepto cuando se aplica una exoneración. La biblioteca tiene otro horario.';
 expect(focusedQuote('¿Cuánto cuesta la copia simple?',text)).toBe('La copia simple cuesta S/ 0.10 por hoja. Excepto cuando se aplica una exoneración.');
});
it('mantiene encabezados y filas tabulares y las solicitudes amplias',()=>{
 const table='Procedimiento | Unidad | Importe\nCopia | Hoja | 0.10';expect(focusedQuote('¿Cuánto cuesta una copia?',table)).toBe(table);
 const list='Adjuntar constancia. Adjuntar certificado.';expect(focusedQuote('¿Cuáles son todos los requisitos?',list)).toBe(list);
});
