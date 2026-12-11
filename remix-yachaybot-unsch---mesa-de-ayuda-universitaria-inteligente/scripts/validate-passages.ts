import {initDatabase,prisma,closeDatabase} from '../server/db/prisma.js';import {validateGeneration,automaticSummary} from '../server/documents/automatic.js';import fs from 'node:fs/promises';
await initDatabase();try{
 const versions=await prisma.documentVersion.findMany({where:{document:{corpusKind:'OFFICIAL'}},include:{document:true,generations:{orderBy:{sequence:'desc'},take:1}},orderBy:{pageCount:'asc'}});
 for(const v of versions){console.log('VALIDATING',v.document.title);await validateGeneration(v.generations[0].id);const s=await automaticSummary(v.id);console.log('RESULT',v.document.title,s?.available,s?.doubtful);await fs.writeFile('evidence/auto-passages/'+v.document.stableKey+'.json',JSON.stringify(s,null,2));}
}finally{await closeDatabase();}
