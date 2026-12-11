import {it,expect,vi} from 'vitest';import path from 'node:path';import {actors} from './fixtures/http.js';import {createBatch,receiveFile} from '../documents/receive.js';import {processNext} from '../jobs/worker.js';import {validateGeneration,automaticSummary} from '../documents/automatic.js';import {prisma} from '../db/prisma.js';import {config} from '../config.js';import {retrieve} from '../rag/repository.js';
import {embed} from '../rag/embeddings.js';import {reprocess} from '../documents/reprocess.js';
import request from 'supertest';import {app} from './fixtures/http.js';
vi.mock('../rag/embeddings.js',()=>({embed:vi.fn(async()=>Array(768).fill(.01))}));
it('una recepción oficial se valida sin aprobar páginas; deduplica, conserva historia y excluye dudas/vigencia no acreditada',async()=>{
 const a=await actors();config.automaticValidation=true;const b=await createBatch(a.administrador.id,[{fileName:'titulo.pdf',title:'FUT de título profesional'}]);const received=await receiveFile(b.items[0].id,path.join(config.officialSourcesDir,'fut-titulo.pdf'),a.administrador.id);await processNext({enableOcr:true});
 const g=await prisma.indexGeneration.findFirstOrThrow({where:{versionId:received.versionId}});const before=await prisma.documentPage.findMany({where:{generationId:g.id}});expect((await prisma.processingJob.findUniqueOrThrow({where:{generationId:g.id}})).stage).toBe('VALIDATE');await processNext({enableOcr:true});const first=await automaticSummary(received.versionId);expect(first?.status).toBe('READY');expect(first!.available).toBeGreaterThan(1);expect(first!.excluded).toBeGreaterThan(0);
 expect((await prisma.documentPage.findMany({where:{generationId:g.id}})).map(p=>[p.id,p.reviewedBy,p.reviewedAt,p.reviewStatus])).toEqual(before.map(p=>[p.id,p.reviewedBy,p.reviewedAt,p.reviewStatus]));
 await validateGeneration(g.id);expect((await automaticSummary(received.versionId))!.passages.map((p:any)=>p.id)).toEqual(first!.passages.map((p:any)=>p.id));
 const r=await retrieve('Según el FUT de título profesional, fotografías');expect(r.chunks.length).toBeGreaterThan(0);expect(r.chunks.every(c=>c.pageStart===1)).toBe(true);
 expect((await retrieve('¿Qué requisitos están vigentes hoy para título profesional?')).chunks).toHaveLength(0);
 const p=first!.passages.find((p:any)=>p.chunkId)!;await prisma.$executeRawUnsafe('UPDATE "PassageValidation" SET status=\'DOUBTFUL\',reason=\'Cifra discrepante de fixture\' WHERE id=$1',p.id);
 const after=await retrieve('Según el FUT de título profesional, fotografías');expect(after.chunks.every(c=>c.id!==p.chunkId)).toBe(true);expect(after.chunks.length).toBeGreaterThan(0);
 const b2=await createBatch(a.administrador.id,[{fileName:'copia.pdf',title:'Copia'}]);const dup=await receiveFile(b2.items[0].id,path.join(config.officialSourcesDir,'fut-titulo.pdf'),a.administrador.id);expect(dup.duplicate).toBe(true);expect(dup.versionId).toBe(received.versionId);
 expect(config.geminiApiKey).toBe('');
 const detail=await request(app).get('/api/admin/document-versions/'+received.versionId).auth(a.administrador.token,{type:'bearer'});expect(detail.status).toBe(200);expect(detail.body.data.availableForChat).toBe(true);expect(detail.body.data.blockingReasons).toEqual([]);expect(detail.body.data.automatic.provenance.verified).toBe(true);
});
it('un fallo al validar conserva pasajes y el reintento omite vectores ya confirmados sin revisión humana',async()=>{
 const a=await actors();config.automaticValidation=true;const b=await createBatch(a.administrador.id,[{fileName:'bachiller-retry.pdf',title:'FUT de bachiller'}]);const received=await receiveFile(b.items[0].id,path.join(config.officialSourcesDir,'fut-bachiller.pdf'),a.administrador.id);await processNext({enableOcr:true});
 const g=await prisma.indexGeneration.findFirstOrThrow({where:{versionId:received.versionId}});
 vi.mocked(embed).mockResolvedValueOnce(Array(768).fill(.01)).mockRejectedValueOnce(new Error('Fallo de validación simulado en prueba aislada'));
 await processNext();expect((await automaticSummary(received.versionId))?.status).toBe('ERROR');const saved=await prisma.documentChunk.findMany({where:{generationId:g.id}});expect(saved.length).toBeGreaterThan(0);
 await reprocess(received.versionId,a.administrador.id);await processNext();const ready=await automaticSummary(received.versionId);expect(ready?.status).toBe('READY');expect(ready?.available).toBeGreaterThan(saved.length);
 for(const c of saved)expect(await prisma.documentChunk.findUnique({where:{id:c.id}})).not.toBeNull();expect(await prisma.documentPage.count({where:{generationId:g.id,reviewedBy:{not:null}}})).toBe(0);
});
it('reintentar una edición terminada reutiliza páginas sin OCR y conserva los pasajes anteriores',async()=>{
 const a=await actors();config.automaticValidation=true;
 const batch=await createBatch(a.administrador.id,[{fileName:'titulo.pdf',title:'FUT de título profesional'}]);
 const received=await receiveFile(batch.items[0].id,path.join(config.officialSourcesDir,'fut-titulo.pdf'),a.administrador.id);
 await processNext();await processNext();const old=await automaticSummary(received.versionId);
 const pages=await prisma.documentPage.findMany({where:{generationId:old!.generationId},orderBy:{physicalPage:'asc'}});
 const retry=await reprocess(received.versionId,a.administrador.id);expect(retry.generationId).not.toBe(old!.generationId);
 expect((await prisma.processingJob.findUniqueOrThrow({where:{generationId:retry.generationId}})).stage).toBe('VALIDATE');
 const reused=await prisma.documentPage.findMany({where:{generationId:retry.generationId},orderBy:{physicalPage:'asc'}});
 expect(reused.map(p=>[p.rawText,p.textHash,p.extractionStatus])).toEqual(pages.map(p=>[p.rawText,p.textHash,p.extractionStatus]));
 expect(reused.every(p=>(p.structuredRows as any).imageGeneration===old!.generationId)).toBe(true);
 await processNext();const next=await automaticSummary(received.versionId);expect(next!.generationId).toBe(retry.generationId);expect(next!.status).toBe('READY');expect(next!.available).toBe(old!.available+old!.doubtful);
 for(const p of old!.passages)expect((await prisma.$queryRawUnsafe<any[]>('SELECT id FROM "PassageValidation" WHERE id=$1',p.id))).toHaveLength(1);
});
