import fs from 'node:fs/promises';import pg from 'pg';
const run=JSON.parse(await fs.readFile('.runtime/upload-demo.json','utf8'));if(!new URL(run.databaseUrl).pathname.startsWith('/yachay_test_upload_'))throw new Error('Not isolated');
const db=new pg.Client({connectionString:run.databaseUrl});await db.connect();try{
 const pages=(await db.query('SELECT p.id,p."physicalPage",p."textHash",p."extractionStatus",p."reviewStatus" FROM "DocumentPage" p JOIN "IndexGeneration" g ON g.id=p."generationId" JOIN "DocumentVersion" v ON v.id=g."versionId" JOIN "Document" d ON d.id=v."documentId" WHERE d.title=$1 ORDER BY p."physicalPage"',['Calendario presencial reajustado 2026-II'])).rows;
 const jobs=(await db.query('SELECT j.status,j.attempt,j.stage,j."leaseExpiresAt" FROM "ProcessingJob" j JOIN "IndexGeneration" g ON g.id=j."generationId" JOIN "DocumentVersion" v ON v.id=g."versionId" JOIN "Document" d ON d.id=v."documentId" WHERE d.title=$1',['Calendario presencial reajustado 2026-II'])).rows;
 console.log(JSON.stringify({pages,jobs}));const file='evidence/automatic-upload/restart.json';
 if(process.argv.includes('--before'))await fs.writeFile(file,JSON.stringify({beforeAt:new Date(),pages,jobs},null,2));
 if(process.argv.includes('--after')){const before=JSON.parse(await fs.readFile(file,'utf8'));const completed=before.pages.filter((p:any)=>p.extractionStatus==='EXTRACTED');const preserved=completed.every((p:any)=>pages.some((a:any)=>a.id===p.id&&a.textHash===p.textHash&&a.reviewStatus===p.reviewStatus));const result={...before,afterAt:new Date(),afterPages:pages,afterJobs:jobs,preserved};await fs.writeFile(file,JSON.stringify(result,null,2));if(!preserved)throw new Error('Checkpoint changed');}
}finally{await db.end();}
