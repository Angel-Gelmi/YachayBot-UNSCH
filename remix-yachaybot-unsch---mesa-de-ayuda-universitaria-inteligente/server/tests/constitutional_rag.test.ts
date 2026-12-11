import {it,expect,vi} from 'vitest';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import request from 'supertest';
import {actors,app} from './fixtures/http.js';
import {prisma} from '../db/prisma.js';
import {config} from '../config.js';
import {createBatch,receiveFile} from '../documents/receive.js';
import {processNext} from '../jobs/worker.js';
import {reviewMetadata,reviewPage} from '../documents/review.js';
import {indexGeneration} from '../documents/index.js';
import {publish} from '../documents/publication.js';
import {runQuery} from '../rag/query.js';
it('P15 corpus TEST aislado y tres respuestas constitucionales por ingesta real',async()=>{
 const a=await actors();expect(config.corpusKind).toBe('TEST');
 const batch=await createBatch(a.administrador.id,[{fileName:'D-DEMO-BACH-001.pdf',title:'Reglamento ficticio de bachiller para pruebas RAG',versionLabel:'1.0',scope:'BACHILLER',sourceUrl:'https://fixtures.invalid/D-DEMO-BACH-001.pdf'}]);
 const r=await receiveFile(batch.items[0].id,path.resolve('server/tests/fixtures/D-DEMO-BACH-001.pdf'),a.administrador.id);await processNext();
 const v=await prisma.documentVersion.findUniqueOrThrow({where:{id:r.versionId},include:{generations:{include:{pages:true}},originalBlob:true}});const g=v.generations[0];
 await reviewMetadata(v.id,a.administrador.id,{expectedRevision:v.revision,sourceUrl:v.sourceUrl,scope:'BACHILLER',effectiveFrom:'2026-01-01',effectiveUntil:'2026-12-31',validityBasis:'Vigencia simulada, fixture constitucional TEST; no constituye validación institucional.',confirmProvenance:true});
 for(const p of g.pages)await reviewPage(v.id,p.physicalPage,a.administrador.id,{generationId:g.id,expectedRevision:p.revision,decision:'APPROVE',reason:'Cotejo automatizado del texto controlado TEST contra fixture; no revisión humana institucional.'});
 await indexGeneration(g.id);await publish(v.id,a.administrador.id,{generationId:g.id,expectedRevision:1,idempotencyKey:crypto.randomUUID()});
 const questions=[['Según el reglamento de demostración, ¿cuáles son los requisitos para solicitar el bachiller?','HIGH','ANSWERED'],['Según el reglamento de demostración, ¿qué requisitos necesito para el bachiller y cuánto cuesta?','MEDIUM','PARTIAL'],['¿Cuál es la fecha límite de matrícula del semestre 2027-I?','INSUFFICIENT','NO_EVIDENCE']];
 const results:any[]=[];vi.useFakeTimers({toFake:['Date']});vi.setSystemTime(new Date('2026-12-08T17:00:00Z'));
 try{for(const [prompt,support,status] of questions){const c=await prisma.conversation.create({data:{userId:a.estudiante.id,title:prompt}});const answer=(await runQuery(a.estudiante.id,c.id,prompt,crypto.randomUUID())).assistantMessage;results.push({prompt,expected:{support,status},observed:answer});await fs.mkdir('evidence/closure',{recursive:true});await fs.writeFile('evidence/closure/constitutional.json',JSON.stringify({installation:config.installationMode,sha256:v.originalBlob!.sha256,results},null,2));expect(answer.supportLevel).toBe(support);expect(answer.answerStatus).toBe(status);expect(answer.content).toContain('DEMOSTRACIÓN');if(status!=='NO_EVIDENCE'){expect(answer.content).toContain('constancia de egreso');expect(answer.content).toContain('constancia de no adeudo de biblioteca');expect(answer.citations[0].pageStart).toBe(1);}else expect(answer.citations).toHaveLength(0);}
 }finally{vi.useRealTimers();}
 const get=(url:string)=>request(app).get('/api'+url).auth(a.estudiante.token,{type:'bearer'});const citation=results[0].observed.citations[0];const opened=await get('/citations/'+citation.id);expect(opened.status).toBe(200);expect(opened.body.data.corpusKind).toBe('TEST');expect(opened.body.data.demoLabel).toContain('DEMOSTRACIÓN');const pdf=await get(opened.body.data.originalUrl.replace('/api',''));expect(crypto.createHash('sha256').update(pdf.body).digest('hex')).toBe(v.originalBlob!.sha256);
 const catalog=await request(app).get('/api/admin/documents').auth(a.administrador.token,{type:'bearer'});expect(catalog.body.data[0].corpusKind).toBe('TEST');expect(catalog.body.data[0].versions[0].demoLabel).toContain('DEMOSTRACIÓN');
 const mode=config.corpusKind;config.corpusKind='OFFICIAL';try{expect((await get('/citations/'+citation.id)).status).toBe(404);expect((await get('/document-versions/'+v.id+'/original')).status).toBe(404);const c=await prisma.conversation.create({data:{userId:a.estudiante.id,title:'Aislamiento'}});expect((await runQuery(a.estudiante.id,c.id,questions[0][0],crypto.randomUUID())).assistantMessage.citations).toHaveLength(0);for(const key of ['corpus','mode'])expect((await request(app).post('/api/chat/query').auth(a.estudiante.token,{type:'bearer'}).send({conversationId:c.id,prompt:questions[0][0],requestId:crypto.randomUUID(),[key]:'TEST'})).status).toBe(422);}finally{config.corpusKind=mode;}
},180000);
