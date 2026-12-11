import {it,expect} from 'vitest';
import {matchesAcademicSeries,academicSeries} from '../rag/academic-series.js';
import {composeAnswer} from '../rag/answer.js';
it('serie y semestre conservan el número y no coinciden con otra serie',()=>{
 const q='Cuantos cursos llevan los estudiantes de ingenieria de sistemas de la serie 100';
 expect(academicSeries(q)).toBe('100');expect(matchesAcademicSeries(q,'Semestre 100 impar')).toBe(true);
 expect(matchesAcademicSeries(q,'Semestre 200 impar')).toBe(false);expect(matchesAcademicSeries(q,'Sistemas de información, 100 créditos')).toBe(false);
 expect(matchesAcademicSeries('¿Cuántas fotos pide el FUT?','Cuatro fotografías')).toBe(true);
});
it('una página general de la carrera no responde un conteo de serie',async()=>{
 const a=await composeAnswer('Cuantos cursos llevan los estudiantes de ingenieria de sistemas de la serie 100',[{score:.99,content:'Los estudiantes de ingeniería de sistemas llevan cursos sobre sistemas de información.'}]);expect(a.claims).toHaveLength(0);
});
