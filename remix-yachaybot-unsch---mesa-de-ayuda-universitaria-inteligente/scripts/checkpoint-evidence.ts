import fs from 'node:fs/promises';
import {initDatabase,prisma,closeDatabase} from '../server/db/prisma.js';
await initDatabase();try{
 const file='evidence/second-increment/restart-checkpoint.json';
 const pages=await prisma.documentPage.findMany({where:{extractionStatus:{in:['EXTRACTED','DIGITAL_EXTRACTED']}},select:{id:true,generationId:true,physicalPage:true,textHash:true,reviewStatus:true}});
 if(process.argv.includes('--before')){await fs.writeFile(file,JSON.stringify({beforeAt:new Date(),completed:pages,publications:await prisma.documentPublication.findMany(),jobs:await prisma.processingJob.findMany()},null,2));console.log('Checkpoint antes de reinicio: '+pages.length+' páginas completas.');}
 else{const saved=JSON.parse(await fs.readFile(file,'utf8'));const unchanged=saved.completed.every((p:any)=>pages.some(q=>q.id===p.id&&q.textHash===p.textHash&&q.reviewStatus===p.reviewStatus));const pubs=await prisma.documentPublication.findMany();const publishedUnchanged=JSON.stringify(saved.publications)===JSON.stringify(pubs);const result={...saved,afterAt:new Date(),afterCompleted:pages.length,completedUnchanged:unchanged,publishedUnchanged,jobsAfter:await prisma.processingJob.findMany()};await fs.writeFile(file,JSON.stringify(result,null,2));console.log(JSON.stringify({before:saved.completed.length,after:pages.length,unchanged,publishedUnchanged}));if(!unchanged||!publishedUnchanged||pages.length<=saved.completed.length)throw new Error('Reanudación todavía no acreditada.');}
}finally{await closeDatabase();}
