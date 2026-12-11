// Fresh-process verifier. Refuses to run against the institutional installation.
import crypto from 'node:crypto';
import express from 'express';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import {config} from '../server/config.js';
import {initDatabase,prisma,closeDatabase} from '../server/db/prisma.js';
import {runQuery} from '../server/rag/query.js';
import {apiRouter} from '../server/routes.js';
import {authMiddleware,verifyOrigin,createSession} from '../server/auth/middleware.js';
if(config.installationMode!=='ISOLATED_TEST')throw new Error('Solo instalación TEST aislada');
await initDatabase();try{
 const actor=process.env.TEST_STUDENT_ID!,oldId=process.env.TEST_V1_CITATION!,v2=process.env.TEST_V2_VERSION!;
 const c=await prisma.conversation.create({data:{userId:actor,title:'Reinicio en otro proceso TEST'}});
 const answer=(await runQuery(actor,c.id,'¿Cuántas fotografías pide el FUT de bachiller y de qué tamaño?',crypto.randomUUID())).assistantMessage;
 if(answer.citations[0]?.documentVersionId!==v2)throw new Error('Nueva consulta no usa V2 tras reinicio');
 const app=express();app.use(express.json(),cookieParser(),authMiddleware,verifyOrigin);app.use('/api',apiRouter);const token=await createSession(actor);
 const historical=await request(app).get('/api/citations/'+oldId).auth(token,{type:'bearer'});
 if(historical.status!==200||!historical.body.data.historical)throw new Error('Cita histórica inaccesible');
 const original=await request(app).get(historical.body.data.originalUrl).auth(token,{type:'bearer'});
 const sha256=crypto.createHash('sha256').update(original.body).digest('hex');
 if(original.status!==200||sha256!==historical.body.data.sha256)throw new Error('Original histórico diferente');
 console.log(JSON.stringify({processId:process.pid,corpus:config.corpusKind,answer:answer.content,newVersion:answer.citations[0].documentVersionId,historicalCitation:oldId,historicalPage:historical.body.data.physicalPage,originalSha256:sha256,originalStatus:original.status}));
}finally{await closeDatabase();}
