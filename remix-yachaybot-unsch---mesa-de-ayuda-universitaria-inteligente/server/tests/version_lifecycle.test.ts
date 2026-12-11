import {it,expect,vi} from 'vitest';
import * as answerModule from '../rag/answer.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import request from 'supertest';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {actors,app} from './fixtures/http.js';
import {prisma,closeDatabase,initDatabase} from '../db/prisma.js';
import {config} from '../config.js';
import {createBatch,receiveFile} from '../documents/receive.js';
import {processNext} from '../jobs/worker.js';
import {reviewMetadata,reviewPage} from '../documents/review.js';
import {indexGeneration} from '../documents/index.js';
import {publish,withdraw} from '../documents/publication.js';
import {reprocess} from '../documents/reprocess.js';
import {runQuery} from '../rag/query.js';
import {retrieve} from '../rag/repository.js';
it('P10/P11b/P17: TEST aislado, V1/V2, caducidad, concurrencia, commit, reinicio e historia',async()=>{
 const a=await actors();expect(config.corpusKind).toBe('TEST');expect(config.uploadDir).toContain('yachay_test_');
 const results:any[]=[];const record=(name:string,expected:string,observed:any)=>results.push({name,expected,observed});
 const question='¿Cuántas fotografías pide el FUT de bachiller y de qué tamaño?';
 const query=async()=>{const c=await prisma.conversation.create({data:{userId:a.estudiante.id,title:question}});return (await runQuery(a.estudiante.id,c.id,question,crypto.randomUUID())).assistantMessage;};
 const receive=async(name:string,documentId?:string)=>{
  const batch=await createBatch(a.administrador.id,[{fileName:name+'.pdf',title:'FUT ficticio TEST',versionLabel:name,scope:'BACHILLER',sourceUrl:'https://fixtures.invalid/'+name+'.pdf',...(documentId?{action:'NEW_VERSION',documentId}:{})}]);
  const result=await receiveFile(batch.items[0].id,path.resolve('server/tests/fixtures/version-pdfs/'+name+'.pdf'),a.administrador.id);
  return prisma.documentVersion.findUniqueOrThrow({where:{id:result.versionId},include:{generations:true,originalBlob:true}});
 };
 const prepare=async(v:any)=>{
  await processNext();
  await reviewMetadata(v.id,a.administrador.id,{expectedRevision:v.revision,sourceUrl:v.sourceUrl,scope:'BACHILLER',effectiveFrom:'2026-01-01',effectiveUntil:'2099-12-31',validityBasis:'Fixture TEST aislada, sin vigencia normativa ni validez institucional.',confirmProvenance:true});
  const g=await prisma.indexGeneration.findFirstOrThrow({where:{versionId:v.id},orderBy:{sequence:'desc'},include:{pages:true}});
  for(const p of g.pages)await reviewPage(v.id,p.physicalPage,a.administrador.id,{generationId:g.id,expectedRevision:p.revision,decision:'APPROVE',reason:'Cotejo de fixture sintética, no oficial.'});
  await indexGeneration(g.id);return {generationId:g.id,expectedRevision:1,idempotencyKey:crypto.randomUUID()};
 };
 const v1=await receive('v1'),b1=await prepare(v1);await publish(v1.id,a.administrador.id,b1);
 const first=await query();expect(first.content).toContain('Dos fotografías tamaño carnet.');expect(first.content).toContain('DEMOSTRACIÓN');expect(first.citations[0].documentVersionId).toBe(v1.id);
 const v2=await receive('v2',v1.documentId);expect((await query()).citations[0].documentVersionId).toBe(v1.id);
 await prisma.indexGeneration.update({where:{id:v2.generations[0].id},data:{status:'ERROR'}});await prisma.processingJob.update({where:{generationId:v2.generations[0].id},data:{status:'ERROR',error:'Fallo de ensayo antes de preparar V2'}});
 expect((await query()).citations[0].documentVersionId).toBe(v1.id);
 record('V2 pendiente o fallida','V1 vigente sigue atendiendo',v1.id);
 await prisma.documentVersion.update({where:{id:v1.id},data:{effectiveUntil:new Date('2020-01-01')}});
 const expired=await query();expect(expired.answerStatus).toBe('NO_EVIDENCE');expect(expired.citations).toHaveLength(0);expect(expired.suggestCreateTicket).toBe(false);expect(expired.content).toContain('Mis consultas');
 record('Caducidad durante V2','Abstención y ayuda; cero citas V1 vencida',{status:expired.answerStatus,citations:expired.citations.length,help:expired.suggestCreateTicket});
 await prisma.documentVersion.update({where:{id:v1.id},data:{effectiveUntil:new Date('2099-12-31')}});
 await reprocess(v2.id,a.administrador.id);const b2=await prepare(v2);
 const v3=await receive('v3',v1.documentId),b3=await prepare(v3);
 await prisma.documentVersion.update({where:{id:v2.id},data:{effectiveFrom:new Date('2099-01-01')}});
 await expect(publish(v2.id,a.administrador.id,b2)).rejects.toMatchObject({code:'INELIGIBLE_VERSION'});
 await prisma.documentVersion.update({where:{id:v2.id},data:{effectiveFrom:new Date('2026-01-01')}});
 // A database constraint forces a failure inside the transaction, before commit.
 await prisma.$executeRawUnsafe(`ALTER TABLE "Outbox" ADD CONSTRAINT test_fail_commit CHECK ("entityId" <> '${v2.id}')`);
 await expect(publish(v2.id,a.administrador.id,b2)).rejects.toThrow();
 expect((await query()).citations[0].documentVersionId).toBe(v1.id);expect(await prisma.publicationReceipt.count({where:{idempotencyKey:b2.idempotencyKey}})).toBe(0);
 await prisma.$executeRawUnsafe('ALTER TABLE "Outbox" DROP CONSTRAINT test_fail_commit');
 const simultaneous=await Promise.allSettled([publish(v2.id,a.administrador.id,b2),publish(v2.id,a.administrador2.id,{...b2,idempotencyKey:crypto.randomUUID()})]);
 expect(simultaneous.filter(x=>x.status==='fulfilled')).toHaveLength(1);expect((simultaneous.find(x=>x.status==='rejected') as PromiseRejectedResult).reason).toMatchObject({status:409});
 const winner=(simultaneous.find(x=>x.status==='fulfilled') as PromiseFulfilledResult<any>).value;
 // Simulates a lost HTTP response after commit: retry the persisted receipt.
 expect((await publish(v2.id,a.administrador.id,{...b2,idempotencyKey:winner.idempotencyKey})).id).toBe(winner.id);
 await publish(v1.id,a.administrador.id,b1); // stale successful request must not reactivate V1
 const second=await query();expect(second.content).toContain('Tres fotografías tamaño pasaporte.');expect(second.citations[0].documentVersionId).toBe(v2.id);
 await expect(publish(v3.id,a.administrador.id,b3)).rejects.toMatchObject({code:'STALE_REVISION',status:409});
 record('Sustitución y publicación simultánea','Un ganador, otro 409; V2 en nuevas consultas',{winner:winner.versionId,rejected:409,answer:second.content});
 const old=first.citations[0],get=(url:string,token=a.estudiante.token)=>request(app).get('/api'+url).auth(token,{type:'bearer'});
 const historical=await get('/citations/'+old.id);expect(historical.status).toBe(200);expect(historical.body.data.historical).toBe(true);expect(historical.body.data.physicalPage).toBe(1);
 const original=await get(historical.body.data.originalUrl.replace('/api',''));expect(original.status).toBe(200);expect(crypto.createHash('sha256').update(original.body).digest('hex')).toBe(v1.originalBlob!.sha256);
 expect((await get('/citations/'+old.id,a.estudiante2.token)).status).toBe(404);
 await closeDatabase();await initDatabase();expect((await query()).citations[0].documentVersionId).toBe(v2.id);expect((await get('/citations/'+old.id)).status).toBe(200);expect((await get(historical.body.data.originalUrl.replace('/api',''))).status).toBe(200);
 const child=await promisify(execFile)(process.execPath,['--import','tsx','scripts/restart-test-verifier.ts'],{env:{...process.env,TEST_STUDENT_ID:a.estudiante.id,TEST_V1_CITATION:old.id,TEST_V2_VERSION:v2.id},windowsHide:true,timeout:120000,maxBuffer:2000000});
 const fresh=JSON.parse(child.stdout.trim().split(/\r?\n/).at(-1)!);expect(fresh.processId).not.toBe(process.pid);expect(fresh.originalSha256).toBe(v1.originalBlob!.sha256);expect(fresh.historicalPage).toBe(1);
 record('Proceso nuevo TEST','V2 recuperada y cita V1 abierta por API autorizada, hash idéntico',fresh);
 record('Reinicio e historia','Nuevas consultas V2; original V1 autorizado y misma huella',{v1:old.documentVersionId,page:1,sha256:v1.originalBlob!.sha256,v2:v2.id});
 // Retrieval already started keeps its immutable generation after replacement.
 const snapshot=await retrieve(question);const oldGen=second.citations[0].generationId;
 const candidate=await reprocess(v2.id,a.administrador.id);expect(candidate.generationId).not.toBe(oldGen);
 expect((await query()).citations[0].generationId).toBe(oldGen);
 const pages=await prisma.documentPage.findMany({where:{generationId:candidate.generationId}});
 for(const p of pages)await reviewPage(v2.id,p.physicalPage,a.administrador.id,{generationId:candidate.generationId,expectedRevision:p.revision,decision:'APPROVE',reason:'Reindexación del mismo original TEST.'});
 await indexGeneration(candidate.generationId);
 let entered!:()=>void,release!:()=>void;const reached=new Promise<void>(r=>entered=r),gate=new Promise<void>(r=>release=r),realCompose=answerModule.composeAnswer;
 const spy=vi.spyOn(answerModule,'composeAnswer').mockImplementation(async(q,chunks)=>{entered();await gate;return realCompose(q,chunks);});
 const inFlight=query();await reached;
 try{await publish(v2.id,a.administrador.id,{generationId:candidate.generationId,expectedRevision:2,idempotencyKey:crypto.randomUUID()});}finally{release();}
 expect((await inFlight).citations[0].generationId).toBe(oldGen);spy.mockRestore();
 expect((await query()).citations[0].generationId).toBe(candidate.generationId);expect(snapshot.chunks[0].generationId).toBe(oldGen);expect(await prisma.documentChunk.count({where:{generationId:oldGen!}})).toBeGreaterThan(0);
 expect((await get('/citations/'+second.citations[0].id)).status).toBe(200);
 // Missing original does not create a false successful publication/history response.
 await fs.rename(v1.originalBlob!.storageKey,v1.originalBlob!.storageKey+'.test-missing');
 try{expect((await get(historical.body.data.originalUrl.replace('/api',''))).status).toBe(503);}finally{await fs.rename(v1.originalBlob!.storageKey+'.test-missing',v1.originalBlob!.storageKey);}
 expect((await get(historical.body.data.originalUrl.replace('/api',''))).status).toBe(200);
 await withdraw(v2.id,a.administrador.id,3,'Retiro exclusivamente del ensayo TEST');expect((await query()).answerStatus).toBe('NO_EVIDENCE');expect((await get('/citations/'+old.id)).status).toBe(200);
 record('Reindexación/retiro y copia ausente','Generación anterior inmutable; 503 recuperable; ayuda tras retiro',{oldGen,newGen:candidate.generationId,missingStatus:503,restoredStatus:200});
 await fs.mkdir('evidence/second-increment',{recursive:true});await fs.writeFile('evidence/second-increment/version-lifecycle.json',JSON.stringify({at:new Date(),installation:config.installationMode,corpus:config.corpusKind,database:new URL(config.databaseUrl).pathname,question,results},null,2));
},300000);
