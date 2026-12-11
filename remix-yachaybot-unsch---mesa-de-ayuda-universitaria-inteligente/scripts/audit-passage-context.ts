// Add context checks to already persisted CR-002 preview records without changing cited bytes/text.
import {initDatabase,prisma,closeDatabase} from '../server/db/prisma.js';
await initDatabase();
try{
 const generations=await prisma.indexGeneration.findMany({where:{version:{document:{title:{contains:'TUPA'}}}},include:{pages:{orderBy:{physicalPage:'asc'}}}});
 for(const g of generations){
  const rows=await prisma.$queryRawUnsafe<any[]>('SELECT * FROM "PassageValidation" WHERE "generationId"=$1 ORDER BY "physicalPage"',g.id);
  for(const p of rows){
   if(p.status!=='AUTO_VALIDATED'||!p.evidence.structure||!/monto|plazo|d[ií]as|requisitos/i.test(p.content)||/denominaci[oó]n del procedimiento/i.test(p.content))continue;
   const headerPage=[...g.pages].reverse().find(h=>h.physicalPage<=p.physicalPage&&/denominaci[oó]n del procedimiento administrativo/i.test(h.rawText));
   const header=rows.find(h=>h.physicalPage===headerPage?.physicalPage&&['AUTO_VALIDATED','HUMAN_HISTORICAL'].includes(h.status)&&/denominaci[oó]n del procedimiento administrativo/i.test(h.content));
   let reason=header?null:'No se confirmó el encabezado del procedimiento al que pertenece esta fila.';
   if(/plazo m[aá]ximo/i.test(p.content)&&/\d.*\d/s.test(p.content)&&!(/reconsideraci[oó]n/i.test(p.content)&&/apelaci[oó]n/i.test(p.content)))reason='Plazos en columnas sin ambos encabezados (reconsideración/apelación) dentro del pasaje.';
   const evidence={contextValidation:{procedureHeaderId:header?.id||null,physicalPage:header?.physicalPage||headerPage?.physicalPage||null,method:'procedure-context/1.0.0'}};
   await prisma.$executeRawUnsafe('UPDATE "PassageValidation" SET evidence=evidence||$2::jsonb,status=$3,reason=$4 WHERE id=$1',p.id,JSON.stringify(evidence),reason?'DOUBTFUL':p.status,reason||p.reason);
   if(reason){console.log('DOUBTFUL',p.physicalPage,p.id,reason);await prisma.auditLog.create({data:{action:'PASSAGE_CONTEXT_EXCLUDED',module:'DOCUMENTS',entityId:p.id,metadata:{actor:'SYSTEM_PASSAGE_VALIDATOR',reason,method:'procedure-context/1.0.0'}}});}
  }
 }
}finally{await closeDatabase();}
