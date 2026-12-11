import {describe,it,expect,beforeAll} from 'vitest';
import request from 'supertest';
import {actors,app} from './fixtures/http.js';
import {prisma} from '../db/prisma.js';
import {bootstrapSources} from '../documents/bootstrap.js';
import {preparedFut} from './fixtures/source.js';
import {publish} from '../documents/publication.js';
import {splitPage,indexGeneration} from '../documents/index.js';
import {processNext} from '../jobs/worker.js';
let a:any,v:any;
const post=(url:string,body:any,token=a.administrador.token)=>request(app).post('/api'+url).auth(token,{type:'bearer'}).send(body);
describe('Revisión y publicación',()=>{
 beforeAll(async()=>{a=await actors();v=await preparedFut(a.administrador.id,false);},240000);
 it('fragmentos conservan offsets exactos e integridad de filas con encabezado',()=>{
  const rows='Procedimiento | Plazo | Importe\n'+Array.from({length:35},(_,n)=>'Fila '+n+' | 30 días | S/ 10.00').join('\n');
  const text='Encabezado de la página\n\n'+rows+'\n\nNota explicativa de la tabla';const parts=splitPage(text);
  expect(parts.some(p=>p.content===rows)).toBe(true);for(const p of parts)expect(text.slice(p.start,p.end)).toBe(p.content);
  const fut='Documentos que se adjuntan\n a) Primera unidad completa.\n d) Cuatro fotografías tamaño pasaporte.\n';for(const p of splitPage(fut))expect(fut.slice(p.start,p.end)).toBe(p.content);
 });
 it('impide acceder a borrador a estudiante y operar a personal',async()=>{
  expect((await request(app).get('/api/document-versions/'+v.id+'/original').auth(a.estudiante.token,{type:'bearer'})).status).toBe(404);
  expect((await post('/admin/document-versions/'+v.id+'/publish',{},a.personal.token)).status).toBe(403);
 });
 it('revisión obsoleta 409, clave idempotente y publicación atómica por dos administradores',async()=>{
  const url='/admin/document-versions/'+v.id+'/publish',body={generationId:v.generations[0].id,expectedRevision:0,idempotencyKey:'publication-test-first'};
  expect((await post(url,body)).status).toBe(409);
  const responses=await Promise.all([post(url,{...body,expectedRevision:1}),post(url,{...body,expectedRevision:1,idempotencyKey:'publication-test-second'},a.administrador2.token)]);expect(responses.map(r=>r.status).sort()).toEqual([200,409]);
  const winner=responses.find(r=>r.status===200)!;expect((await post(url,{...body,expectedRevision:1,idempotencyKey:winner.body.data.idempotencyKey})).body.data.id).toBe(winner.body.data.id);
  expect(await prisma.documentPublication.count()).toBe(1);expect(await prisma.outbox.count()).toBe(1);
 });
 it('no publica TUPA sin resolver 194 páginas, estatuto 96 y calendario 6',async()=>{
  await bootstrapSources();while(await processNext()){}
  for(const [key,total] of [['unsch-tupa-2026',194],['unsch-estatuto-reformado',96],['unsch-calendario-presencial-2026-ii',6]] as const){
   const x=await prisma.documentVersion.findFirstOrThrow({where:{document:{stableKey:key}},include:{generations:{include:{pages:true}}}});
   expect(x.generations[0].pages).toHaveLength(total);expect(x.generations[0].pages.filter(p=>p.extractionStatus==='OCR_REQUIRED').length).toBeGreaterThan(0);
   expect((await post('/admin/document-versions/'+x.id+'/publish',{generationId:x.generations[0].id,expectedRevision:x.revision,idempotencyKey:'cannot-publish-'+key})).status).toBe(422);
   if(total===194){
    await prisma.documentVersion.update({where:{id:x.id},data:{provenanceStatus:'VERIFIED',scope:'TUPA_2026',effectiveFrom:new Date('2026-01-01T05:00:00Z'),validityBasis:'Metadatos simulados únicamente en esta base de prueba'}});
    await prisma.documentPage.updateMany({where:{generationId:x.generations[0].id,physicalPage:{lte:3}},data:{reviewStatus:'APPROVED'}});
    await expect(indexGeneration(x.generations[0].id)).rejects.toThrow('Revise todas las páginas');
    const blocked=await post('/admin/document-versions/'+x.id+'/publish',{generationId:x.generations[0].id,expectedRevision:x.revision,idempotencyKey:'cannot-publish-three-pages'});expect(blocked.status).toBe(422);expect(blocked.body.error.code).toBe('PAGES_PENDING');
   }

  }
 },240000);
 it('rechaza cambios de páginas listas y permite retiro explícito',async()=>{
  expect((await post('/admin/document-versions/'+v.id+'/pages/1/review',{generationId:v.generations[0].id,expectedRevision:0,decision:'APPROVE'})).status).toBe(409);
  expect((await post('/admin/document-versions/'+v.id+'/withdraw',{expectedRevision:2,reason:'Ensayo aislado de retiro'})).status).toBe(200);
  expect(await prisma.documentPublication.count()).toBe(0);
  const jobs=await prisma.processingJob.findMany({where:{generation:{versionId:v.id}}});
  expect(jobs.length).toBeGreaterThan(0);
  expect(jobs.every(j=>j.status==='CANCELLED'&&j.leaseOwner===null)).toBe(true);
  expect((await post('/admin/document-versions/'+v.id+'/reprocess',{})).status).toBe(409);
  expect((await post('/admin/document-versions/'+v.id+'/withdraw',{expectedRevision:3,reason:'Intento sin permisos'},a.estudiante.token)).status).toBe(403);
 });
});
