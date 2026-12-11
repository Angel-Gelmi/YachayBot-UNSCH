import {initDatabase,prisma,closeDatabase} from '../server/db/prisma.js';import fs from 'node:fs/promises';
await initDatabase();try{
 const results=[];
 for(const [title,page,needle] of [['TUPA',11,'Copia simple formato A4'],['Calendario',3,'Matrícula extemporánea']] as const){
  const v=await prisma.documentVersion.findFirstOrThrow({where:{document:{title:{contains:title}}},include:{document:true,generations:{orderBy:{sequence:'desc'},take:1,include:{pages:{where:{physicalPage:page}}}}}});const g=v.generations[0],p=g.pages[0];
  const rows=await prisma.$queryRawUnsafe<any[]>('SELECT * FROM "PassageValidation" WHERE "generationId"=$1 AND "physicalPage"=$2 ORDER BY "createdAt"',g.id,page);const match=rows.find(r=>r.content.includes(needle));
  if(!match||match.status!=='AUTO_VALIDATED')throw new Error('La fila representativa no supera validación: '+title);
  const primaryLines=p.rawText.split('\n'),related=primaryLines.filter(line=>match.boxes.some((w:any)=>line.includes(w.text)&&w.text.length>3));
  results.push({document:v.document.title,version:v.version,page,method:match.evidence.structure,primaryLineCount:primaryLines.length,structuredRegionCount:rows.length,observedRow:match.content,boxes:match.boxes,comparison:match.evidence.refinement?.comparison||match.evidence.comparison,secondaryReading:match.evidence.refinement?.second||match.evidence.second,contextValidation:match.evidence.contextValidation,primaryRelatedLines:related,assessment:'La banda conserva los valores y sus etiquetas en una región con cajas verificables. Se mantiene solo si la lectura regional coincide; las demás regiones discrepantes se excluyen. No se afirma exactitud universal de tablas.'});
 }
 await fs.writeFile('evidence/auto-passages/structure-experiment.json',JSON.stringify(results,null,2));console.log(results.map(r=>({document:r.document,page:r.page,primaryLines:r.primaryLineCount,regions:r.structuredRegionCount,comparison:r.comparison})));
}finally{await closeDatabase();}
