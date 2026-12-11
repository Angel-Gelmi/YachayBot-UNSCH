// CR-002 migration: remove the temporary preview ceiling, preserving all completed passages/citations.
import {initDatabase,prisma,closeDatabase} from '../server/db/prisma.js';
import {validateGeneration,automaticSummary} from '../server/documents/automatic.js';
await initDatabase();
try {
 const editions=await prisma.$queryRawUnsafe<any[]>(`SELECT DISTINCT a.* FROM "AutomaticEdition" a JOIN "PassageValidation" p ON p."generationId"=a."generationId" WHERE p.reason LIKE 'Segunda lectura regional pendiente:%' OR a.status='VALIDATING'`);
 for(const e of editions)await prisma.$transaction(async tx=>{
  const pending=await tx.$queryRawUnsafe<any[]>(`SELECT id FROM "PassageValidation" WHERE "generationId"=$1 AND reason LIKE 'Segunda lectura regional pendiente:%' LIMIT 1`,e.generationId);if(!pending.length)return;
  await tx.$executeRawUnsafe(`DELETE FROM "PassageValidation" WHERE "generationId"=$1 AND status='DOUBTFUL' AND "chunkId" IS NULL AND reason LIKE 'Segunda lectura regional pendiente: límite local%'`,e.generationId);
  await tx.$executeRawUnsafe('UPDATE "AutomaticEdition" SET "pagesClassified"=16 WHERE "generationId"=$1',e.generationId);
 });
 await Promise.all(editions.map(async e=>{console.log('Continuando',e.versionId);await validateGeneration(e.generationId,undefined,{resume:true});const s=await automaticSummary(e.versionId);console.log('COMPLETO',e.versionId,s?.available,s?.doubtful);}));
}finally{await closeDatabase();}
