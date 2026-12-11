import { describe, it, expect, beforeAll, vi } from 'vitest';
import path from 'node:path';
import fs from 'node:fs/promises';
import { initDatabase, prisma } from '../db/prisma.js';
import { bootstrapSources, verifySources } from '../documents/bootstrap.js';
import { createBatch, receiveFile } from '../documents/receive.js';
import { config } from '../config.js';
import request from 'supertest';
import {actors,app} from './fixtures/http.js';
import {closeDatabase} from '../db/prisma.js';
import {inspectPdf,reconcileStorage} from '../documents/storage.js';
let actor:any;
describe('Catálogo y recepción persistente', () => {
 beforeAll(async () => { actor=(await actors()).administrador; }, 60000);
 it('P06/P07: TUPA completo en base nueva, válido/duplicado/inválido por multipart y recarga',async()=>{
   const source=path.join(config.officialSourcesDir,'tupa-2026.pdf');expect((await fs.stat(source)).size).toBe(39943743);
   const first=await createBatch(actor.id,[{fileName:'fut.pdf',title:'FUT',stableKey:'unsch-fut-bachiller'}]);await receiveFile(first.items[0].id,path.join(config.officialSourcesDir,'fut-bachiller.pdf'),actor.id);
   const batch=await createBatch(actor.id,[{fileName:'tupa.pdf',title:'TUPA',stableKey:'unsch-tupa-2026'},{fileName:'duplicado.pdf',title:'FUT'},{fileName:'invalido.pdf',title:'Inválido'}]);
   const send=(n:number)=>request(app).post('/api/admin/document-upload-items/'+batch.items[n].id+'/file').auth(actor.token,{type:'bearer'});
   expect((await send(0).attach('file',source)).status).toBe(201);expect((await send(1).attach('file',path.join(config.officialSourcesDir,'fut-bachiller.pdf'))).status).toBe(200);expect((await send(2).attach('file',Buffer.from('invalido'),{filename:'invalido.pdf'})).status).toBe(422);
   const r=await request(app).get('/api/admin/document-upload-batches/'+batch.id).auth(actor.token,{type:'bearer'});expect(r.body.data.items.map((i:any)=>i.status).sort()).toEqual(['DUPLICATE','RECEIVED','REJECTED']);
   const stored=await prisma.documentVersion.findFirstOrThrow({where:{document:{stableKey:'unsch-tupa-2026'}},include:{originalBlob:true}});expect(stored.originalBlob?.byteLength).toBe(39943743);expect(stored.originalBlob?.sha256).toBe('11e994b9e1662d51f9165235b917faa1088e928bc653150c1184ec0bbc967ea4');
 });
 it('P01/P02: guarda cinco originales pendientes, conserva huellas e IDs al repetir', async () => {
   expect((await bootstrapSources()).every(r => r.ok)).toBe(true);
   const first = await verifySources(true);
   expect(first).toHaveLength(5); expect(first.every(r => r.ok)).toBe(true);
   await closeDatabase();await initDatabase();await bootstrapSources(); expect(await verifySources(true)).toEqual(first);
   expect(await prisma.documentVersion.count({ where: { provenanceStatus: 'PENDING', document: { corpusKind: 'OFFICIAL' } } })).toBe(5);
 }, 120000);
 it('P06: duplicado renombrado y archivo inválido conservan desenlaces independientes', async () => {
   const batch = await createBatch('SYSTEM_BOOTSTRAP', [{fileName:'otra-copia.pdf',title:'Otra copia'}, {fileName:'invalido.pdf',title:'Inválido'}]);
   expect((await receiveFile(batch.items[0].id, path.join(config.officialSourcesDir, 'fut-bachiller.pdf'), 'SYSTEM_BOOTSTRAP')).duplicate).toBe(true);
   const invalid = path.join(config.uploadDir, 'invalid-test.txt'); await fs.writeFile(invalid, 'no es un PDF');
   await expect(receiveFile(batch.items[1].id, invalid, 'SYSTEM_BOOTSTRAP')).rejects.toThrow();
   const persisted = await prisma.uploadBatch.findUniqueOrThrow({where:{id:batch.id},include:{items:true}});
   expect(persisted.items.map(i => i.status).sort()).toEqual(['DUPLICATE','REJECTED']);
 });
 it('64 MiB exactos se reciben; un byte de exceso devuelve 413 sin afectar al lote',async()=>{
  const original=await fs.readFile(path.join(config.officialSourcesDir,'fut-titulo.pdf'));
  const tail=Buffer.from('\nstartxref\n'+original.toString('latin1').match(/startxref\s+(\d+)/)![1]+'\n%%EOF\n');
  const exact=Buffer.concat([original,Buffer.alloc(67108864-original.length-tail.length,32),tail]);
  const batch=await createBatch(actor.id,[{fileName:'exact.pdf',title:'Límite exacto'},{fileName:'excess.pdf',title:'Exceso'}]);
  expect((await request(app).post('/api/admin/document-upload-items/'+batch.items[0].id+'/file').auth(actor.token,{type:'bearer'}).attach('file',exact,{filename:'exact.pdf'})).status).toBe(201);
  expect((await request(app).post('/api/admin/document-upload-items/'+batch.items[1].id+'/file').auth(actor.token,{type:'bearer'}).attach('file',Buffer.concat([exact,Buffer.from(' ')]),{filename:'excess.pdf'})).status).toBe(413);
 });
 it('reintento concurrente guarda una sola copia y no acepta otro contenido/destino',async()=>{
  const batch=await createBatch(actor.id,[{fileName:'copia.pdf',title:'Copia'}]);const f=path.join(config.officialSourcesDir,'fut-titulo.pdf');
  const r=await Promise.all([receiveFile(batch.items[0].id,f,actor.id),receiveFile(batch.items[0].id,f,actor.id)]);expect(r[0].versionId).toBe(r[1].versionId);
  await expect(receiveFile(batch.items[0].id,path.join(config.officialSourcesDir,'fut-bachiller.pdf'),actor.id)).rejects.toMatchObject({status:409});
 });
 it('P17: recuperación de transferencia y original ausente; preserva referencia y bytes huérfanos',async()=>{
  const batch=await createBatch(actor.id,[{fileName:'interrupted.pdf',title:'Interrumpido'}]);await prisma.uploadItem.update({where:{id:batch.items[0].id},data:{status:'UPLOADING',updatedAt:new Date(0)}});
  const blob=await prisma.originalBlob.findFirstOrThrow();await fs.rename(blob.storageKey,blob.storageKey+'.restore');
  await fs.writeFile(path.join(config.uploadDir,'orphan.pdf'),'orphan');
  const r=await reconcileStorage();expect(r.missing).toBe(1);expect(r.orphansRetained).toBe(1);expect((await prisma.uploadItem.findUniqueOrThrow({where:{id:batch.items[0].id}})).status).toBe('INTERRUPTED');
  expect((await prisma.originalBlob.findUniqueOrThrow({where:{id:blob.id}})).integrityStatus).toBe('STORAGE_MISSING');await fs.rename(blob.storageKey+'.restore',blob.storageKey);await reconcileStorage();
 });
 it('P17: disco lleno conserva el resto y explica el fallo del archivo',async()=>{
  const before=await prisma.originalBlob.count();const batch=await createBatch(actor.id,[{fileName:'disk-full.pdf',title:'Disco lleno'}]);
  const original=await fs.readFile(path.join(config.officialSourcesDir,'fut-titulo.pdf'));const unique=path.join(config.uploadDir,'disk-input.pdf');await fs.writeFile(unique,Buffer.concat([original,Buffer.from('\n% disk failure fixture')]));
  const copy=vi.spyOn(fs,'copyFile').mockRejectedValueOnce(Object.assign(new Error('No space left'),{code:'ENOSPC'}));
  await expect(receiveFile(batch.items[0].id,unique,actor.id)).rejects.toMatchObject({code:'ENOSPC'});copy.mockRestore();
  expect(await prisma.originalBlob.count()).toBe(before);expect((await prisma.uploadItem.findUniqueOrThrow({where:{id:batch.items[0].id}})).status).toBe('REJECTED');
 });

});

