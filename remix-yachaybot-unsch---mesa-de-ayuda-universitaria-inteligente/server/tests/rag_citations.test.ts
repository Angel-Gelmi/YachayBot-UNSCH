import {describe,it,expect,beforeAll,vi} from 'vitest';
import request from 'supertest';
import crypto from 'node:crypto';
import {app,actors} from './fixtures/http.js';
import {preparedFut} from './fixtures/source.js';
import {prisma} from '../db/prisma.js';
import {retrieve} from '../rag/repository.js';
import {composeAnswer} from '../rag/answer.js';
import * as embedding from '../rag/embeddings.js';
let a:any,v:any;
const question='¿Cuántas fotos pide el FUT de bachiller y de qué tamaño?';
async function query(prompt=question,extra:any={}){const conv=await prisma.conversation.create({data:{userId:a.estudiante.id,title:'Aceptación'}});return request(app).post('/api/chat/query').auth(a.estudiante.token,{type:'bearer'}).send({conversationId:conv.id,requestId:crypto.randomUUID(),prompt,...extra});}
describe('RAG real y citas',()=>{
 beforeAll(async()=>{a=await actors();v=await preparedFut(a.administrador.id);},240000);
 it('P03: pasaje recuperado, afirmación, página 1 inciso d y original exacto autorizado',async()=>{
  const r=await query();expect(r.status).toBe(200);const m=r.body.data.assistantMessage;
  expect(m.answerStatus).toBe('ANSWERED');expect(m.supportLevel).toBe('HIGH');expect(m.claims[0].text).toBe('Cuatro fotografías tamaño pasaporte.');
  const c=m.citations[0];expect(c.pageStart).toBe(1);expect(c.sectionTitle).toBe('Inciso d');expect(c.sha256).toBe(v.originalBlob.sha256);
  const detail=await request(app).get('/api/citations/'+c.id).auth(a.estudiante.token,{type:'bearer'});expect(detail.status).toBe(200);expect(detail.body.data.pageCount).toBe(2);expect(detail.body.data.documentVersion).toBeUndefined();expect(JSON.stringify(detail.body.data)).not.toContain('storageKey');
  const original=await request(app).get(detail.body.data.originalUrl).auth(a.estudiante.token,{type:'bearer'}).buffer(true).parse((res,cb)=>{const chunks:any[]=[];res.on('data',c=>chunks.push(c));res.on('end',()=>cb(null,Buffer.concat(chunks)));});expect(crypto.createHash('sha256').update(original.body).digest('hex')).toBe(c.sha256);
  expect((await request(app).get('/api/citations/'+c.id).auth(a.estudiante2.token,{type:'bearer'})).status).toBe(404);
  expect((await request(app).get(detail.body.data.originalUrl).auth(a.estudiante.token,{type:'bearer'}).set('Range','bytes=0-99')).status).toBe(206);
  expect((await request(app).get(detail.body.data.originalUrl).auth(a.estudiante.token,{type:'bearer'}).set('Range','bytes=99999999-')).status).toBe(416);
 });
 it('P04/P05: parcial comercial e insuficiente individual, oferta de ayuda',async()=>{
  const partial=(await query(question+' ¿Cuánto cuesta tomarlas en un local?')).body.data.assistantMessage;expect(partial.answerStatus).toBe('PARTIAL');expect(partial.supportLevel).toBe('MEDIUM');expect(partial.content).toContain('queda por confirmar');expect(partial.suggestCreateTicket).toBe(false);
  const none=(await query('¿Cuál es el estado de mi expediente de bachiller?')).body.data.assistantMessage;expect(none.answerStatus).toBe('NO_EVIDENCE');expect(none.citations).toHaveLength(0);expect(none.suggestCreateTicket).toBe(false);expect(none.content).not.toContain('respuesta tomada del pasaje');
 });
 it('P11a: excluye futura, vencida, sin validar, fallida y ámbito ajeno; también modelo distinto',async()=>{
  const cases=[{effectiveFrom:new Date('2099-01-01')},{effectiveUntil:new Date('2000-01-01')},{provenanceStatus:'PENDING'},{scope:'TITULO_PROFESIONAL'}];
  for(const data of cases){await prisma.documentVersion.update({where:{id:v.id},data:data as any});expect((await retrieve(question)).chunks).toHaveLength(0);const m=(await query()).body.data.assistantMessage;expect(m.answerStatus).toBe('NO_EVIDENCE');expect(m.suggestCreateTicket).toBe(false);await prisma.documentVersion.update({where:{id:v.id},data:{effectiveFrom:v.effectiveFrom,effectiveUntil:null,provenanceStatus:'VERIFIED',scope:'BACHILLER'}});}
  for(const data of [{status:'ERROR'},{embeddingIdentity:'another-model'}]){await prisma.indexGeneration.update({where:{id:v.generations[0].id},data});expect((await retrieve(question)).chunks).toHaveLength(0);const m=(await query()).body.data.assistantMessage;expect(m.answerStatus).toBe('NO_EVIDENCE');expect(m.suggestCreateTicket).toBe(false);await prisma.indexGeneration.update({where:{id:v.generations[0].id},data:{status:'READY',embeddingIdentity:v.generations[0].embeddingIdentity}});}
 });
 it('P12: fallo técnico es distinto de ausencia; se puede reintentar',async()=>{
  const spy=vi.spyOn(embedding,'embed').mockRejectedValueOnce(new Error('test provider unavailable'));
  const m=(await query()).body.data.assistantMessage;expect(m.answerStatus).toBe('TECHNICAL_ERROR');expect(m.supportLevel).toBeNull();expect(m.citations).toHaveLength(0);spy.mockRestore();expect((await query()).body.data.assistantMessage.answerStatus).toBe('ANSWERED');
  const searchFailure=vi.spyOn(prisma.documentPublication,'findMany').mockRejectedValueOnce(new Error('test database search unavailable'));
  const failedSearch=(await query()).body.data.assistantMessage;expect(failedSearch.answerStatus).toBe('TECHNICAL_ERROR');expect(failedSearch.supportLevel).toBeNull();expect(failedSearch.citations).toHaveLength(0);searchFailure.mockRestore();expect((await query()).body.data.assistantMessage.answerStatus).toBe('ANSWERED');
 });
 it('no permite corpus desde cliente; no acepta cita irrelevante ni conflicto',async()=>{
  expect((await query(question,{corpus:'TEST'})).status).toBe(422);
  expect((await composeAnswer(question,[{content:'El calendario inicia el lunes.',score:.99}])).claims).toHaveLength(0);
  expect((await composeAnswer(question,[{content:'Cuatro fotografías tamaño pasaporte.',score:.99},{content:'Dos fotografías tamaño pasaporte.',score:.99}])).claims).toHaveLength(0);
 });
 it('idempotencia conserva una respuesta y rechaza otra pregunta con la misma clave',async()=>{
  const conv=await prisma.conversation.create({data:{userId:a.estudiante.id,title:'Idempotencia'}}),body={conversationId:conv.id,requestId:crypto.randomUUID(),prompt:question};
  const send=(b:any)=>request(app).post('/api/chat/query').auth(a.estudiante.token,{type:'bearer'}).send(b);
  const [r1,r2]=await Promise.all([send(body),send(body)]);expect(r1.body.data.assistantMessage.id).toBe(r2.body.data.assistantMessage.id);expect((await send({...body,prompt:'Otra pregunta'})).status).toBe(409);
 });
});
