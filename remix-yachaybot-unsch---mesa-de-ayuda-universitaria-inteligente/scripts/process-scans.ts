import fs from 'node:fs/promises';
import {initDatabase,prisma,closeDatabase} from '../server/db/prisma.js';
import {verifySources} from '../server/documents/bootstrap.js';
import {reprocess} from '../server/documents/reprocess.js';
import {processNext} from '../server/jobs/worker.js';
await initDatabase();await fs.mkdir('evidence/second-increment',{recursive:true});
try{
 const actor=await prisma.user.findFirstOrThrow({where:{role:'ADMIN'}});
 const before={checkedAt:new Date(),originals:await verifySources(true),publications:await prisma.documentPublication.findMany()};
 if(!before.originals.every(r=>r.ok))throw new Error('Originales no íntegros');
 if(!process.argv.includes('--resume')){
  await fs.writeFile('evidence/second-increment/before.json',JSON.stringify(before,null,2));
  const versions=await prisma.documentVersion.findMany({where:{document:{stableKey:{in:['unsch-tupa-2026','unsch-estatuto-reformado','unsch-calendario-presencial-2026-ii']}}}});
  for(const v of versions)await reprocess(v.id,actor.id);
 }
 let count=0;while(await processNext({enableOcr:true,maxPages:1})){
  count++;if(count%5===0)console.log(JSON.stringify({at:new Date(),pages:await prisma.documentPage.groupBy({by:['extractionStatus'],_count:true})}));
  if(process.argv.includes('--one'))break;
 }
 console.log(JSON.stringify({finishedAt:new Date(),pages:await prisma.documentPage.groupBy({by:['extractionStatus'],_count:true})}));
}finally{await closeDatabase();}
