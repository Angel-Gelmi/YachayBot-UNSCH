import {academicSeries} from './academic-series.js';
export function courseCountAnswer(query:string,chunks:any[]){
 const q=query.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const series=academicSeries(query);
 if(!series||!/cuant|numero|cantidad|total/.test(q)||!/cursos|asignaturas/.test(q))return null;
 const parity=/\bimpar\b/.test(q)?'impar':/\bpar\b/.test(q)?'par':null;
 const candidates=chunks.filter(c=>{const t=c.validationEvidence?.tableCount;return t?.series===series&&t.complete===true&&(!parity||t.parity===parity)&&Array.isArray(t.ordinals)&&t.ordinals.length>0&&t.ordinals.every((n:number,i:number)=>n===i+1);});
 if(!candidates.length)return null;
 // Never add different editions or duplicate representations of the same table.
 if(new Set(candidates.map(c=>c.documentVersionId)).size!==1)return null;
 const tables=[...new Map(candidates.map(c=>[c.validationEvidence.tableCount.parity,c])).values()];
 if(!parity&&(!tables.some(c=>c.validationEvidence.tableCount.parity==='par')||!tables.some(c=>c.validationEvidence.tableCount.parity==='impar')))return null;
 tables.sort((a,b)=>a.validationEvidence.tableCount.parity==='impar'?-1:1);
 const total=tables.reduce((n,c)=>n+c.validationEvidence.tableCount.ordinals.length,0);
 return {claims:tables.map((c,i)=>({chunk:c,quote:c.content,text:(i===0&&!parity?`La serie ${series} tiene ${total} asignaturas entre ambos semestres. `:'')+`Semestre ${series} ${c.validationEvidence.tableCount.parity}: ${c.validationEvidence.tableCount.ordinals.length} asignaturas.`})),unansweredParts:[],mode:'STRUCTURED_COUNT'};
}
