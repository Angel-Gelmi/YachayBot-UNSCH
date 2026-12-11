import pg from 'pg';import fs from 'node:fs/promises';
const setup=JSON.parse(await fs.readFile('.runtime/auto-upload-demo.json','utf8'));const c=new pg.Client({connectionString:setup.databaseUrl});await c.connect();try{
 console.log((await c.query('SELECT d.title,j.stage,j.status,j.error,g."pagesTotal",count(p.id) FILTER(WHERE p."extractionStatus" IN (\'EXTRACTED\',\'DIGITAL_EXTRACTED\')) AS extracted FROM "ProcessingJob" j JOIN "IndexGeneration" g ON g.id=j."generationId" JOIN "DocumentVersion" v ON v.id=g."versionId" JOIN "Document" d ON d.id=v."documentId" JOIN "DocumentPage" p ON p."generationId"=g.id GROUP BY d.title,j.stage,j.status,j.error,g."pagesTotal"')).rows);
 console.log((await c.query('SELECT datname,state,wait_event_type,wait_event,now()-query_start AS elapsed FROM pg_stat_activity WHERE backend_type=\'client backend\' AND state<>\'idle\'')).rows);
 console.log((await c.query('SELECT status,reason,count(*) FROM "PassageValidation" GROUP BY status,reason')).rows);
 console.log((await c.query('SELECT status,"pagesClassified",error FROM "AutomaticEdition"')).rows);
}finally{await c.end();}
