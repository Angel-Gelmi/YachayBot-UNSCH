import {beforeAll,describe,it,expect} from 'vitest';
import request from 'supertest';
import {actors,app} from './fixtures/http.js';
import {prisma} from '../db/prisma.js';
import {runQuery} from '../rag/query.js';
let a:any,c:any,m:any,t:any;
const call=(actor:string,method:string,url:string,body?:any)=>(request(app) as any)[method]('/api'+url).auth(a[actor].token,{type:'bearer'}).send(body);
describe.skip('HISTÓRICO retirado por CR-003: P13–P14 atención en el hilo',()=>{
 beforeAll(async()=>{a=await actors();c=await prisma.conversation.create({data:{userId:a.estudiante.id,title:'Intervalo ambiguo'}});await prisma.chatMessage.create({data:{conversationId:c.id,role:'USER',content:'¿Cuál es el intervalo de exoneración?',requestId:'question',followUpQuestions:[]}});m=await prisma.chatMessage.create({data:{conversationId:c.id,role:'ASSISTANT',content:'Las dos fechas no permiten confirmar un intervalo.',requestId:'question',suggestCreateTicket:true,followUpQuestions:[]}});});
 it('doble solicitud concurrente crea un caso y un evento, sin oficina inventada',async()=>{
  const body={sourceMessageId:m.id,requestId:'same-request'};
  const rs=await Promise.all([call('estudiante','post',`/chat/conversations/${c.id}/assistance`,body),call('estudiante','post',`/chat/conversations/${c.id}/assistance`,body)]);
  expect(rs.map(r=>r.status).sort()).toEqual([200,201]);t=rs[0].body.data;expect(rs[1].body.data.id).toBe(t.id);expect(t.areaId).toBeNull();
  expect(await prisma.ticket.count({where:{sourceConversationId:c.id}})).toBe(1);
  expect((await call('estudiante','delete',`/chat/conversations/${c.id}`)).status).toBe(409);
 });
 it('clasificación, asignación y derivación validan al actor y al destinatario',async()=>{
  expect((await call('personal','patch',`/tickets/${t.id}/area`,{areaId:'local-grados'})).status).toBe(403);
  expect((await call('administrador','patch',`/tickets/${t.id}/area`,{areaId:'local-grados'})).status).toBe(200);
  expect((await call('personal','patch',`/tickets/${t.id}/assign`,{staffUserId:a.personal2.id})).status).toBe(422);
  expect((await call('personal','patch',`/tickets/${t.id}/assign`,{staffUserId:a.personal.id})).status).toBe(200);
  expect((await call('personal2','get',`/tickets/${t.id}`)).status).toBe(403);
 });
 it('nota privada no aparece en hilo, notificaciones, outbox ni ejecución RAG; respuesta pública sí',async()=>{
  expect((await call('personal','post',`/tickets/${t.id}/messages`,{message:'SECRETO_INTERNO_P13',isInternal:true})).status).toBe(201);
  const sent=await call('personal','post',`/tickets/${t.id}/messages`,{message:'La redacción requiere confirmación de la unidad responsable.',isInternal:false});expect(sent.status).toBe(201);
  const thread=await call('estudiante','get',`/chat/conversations/${c.id}`);expect(JSON.stringify(thread.body)).not.toContain('SECRETO_INTERNO_P13');expect(thread.body.data.messages.some((x:any)=>x.role==='STAFF'&&x.content.includes('requiere confirmación'))).toBe(true);
  expect(JSON.stringify(await prisma.notification.findMany())).not.toContain('SECRETO_INTERNO_P13');expect(JSON.stringify(await prisma.outbox.findMany())).not.toContain('SECRETO_INTERNO_P13');
  const rag=await runQuery(a.estudiante.id,c.id,'¿Qué dice la nota interna de mi caso?','private-context-probe');expect(rag.assistantMessage.content).not.toContain('SECRETO_INTERNO_P13');expect(rag.assistantMessage.answerStatus).toBe('NO_EVIDENCE');expect(JSON.stringify(await prisma.ragExecution.findMany())).not.toContain('SECRETO_INTERNO_P13');
  expect(JSON.stringify((await call('estudiante','get',`/tickets/${t.id}`)).body)).not.toContain('SECRETO_INTERNO_P13');
  expect((await call('estudiante2','get',`/chat/conversations/${c.id}`)).status).toBe(404);expect((await call('estudiante2','get',`/tickets/${t.id}`)).status).toBe(403);
 });
 it('tras derivación pierde acceso el área anterior, la nueva puede cerrar; archivar conserva mensajes',async()=>{
  const detail=(await call('personal','get',`/tickets/${t.id}`)).body.data;
  expect((await call('personal','post',`/tickets/${t.id}/escalate`,{targetAreaId:'local-academica',reason:'Unidad competente',expectedRevision:detail.revision-1})).status).toBe(409);
  expect((await call('personal','post',`/tickets/${t.id}/escalate`,{targetAreaId:'local-academica',reason:'Unidad competente',expectedRevision:detail.revision})).status).toBe(200);
  for(const [method,suffix,body] of [['get','',{}],['post','/messages',{message:'intrusión'}],['patch','/status',{status:'CLOSED'}],['patch','/assign',{staffUserId:a.personal.id}]] as any[])expect((await call('personal',method,`/tickets/${t.id}${suffix}`,body)).status).toBe(403);
  expect((await call('personal2','patch',`/tickets/${t.id}/status`,{status:'CLOSED'})).status).toBe(200);
  expect((await call('estudiante','delete',`/chat/conversations/${c.id}`)).status).toBe(200);expect(await prisma.chatMessage.count({where:{conversationId:c.id}})).toBeGreaterThan(2);
 });
 it('respuesta pública reintentada se proyecta y notifica una sola vez, con conflicto si cambia el texto',async()=>{
  const conv=await prisma.conversation.create({data:{userId:a.estudiante.id,title:'Reintento público'}});const ticket=await prisma.ticket.create({data:{code:'IDEMPOTENT-REPLY',studentId:a.estudiante.id,sourceConversationId:conv.id,areaId:'local-grados',category:'GENERAL',subject:'Reintento',description:'Ensayo'}});
  const body={message:'Una respuesta pública única.',isInternal:false,requestId:'reply-idempotent'};const replies=await Promise.all([call('personal','post',`/tickets/${ticket.id}/messages`,body),call('personal','post',`/tickets/${ticket.id}/messages`,body)]);expect(replies.every(r=>r.status===201)).toBe(true);expect(replies[0].body.data.id).toBe(replies[1].body.data.id);expect(await prisma.chatMessage.count({where:{conversationId:conv.id,role:'STAFF'}})).toBe(1);expect(await prisma.notification.count({where:{userId:a.estudiante.id,message:body.message}})).toBe(1);expect((await call('personal','post',`/tickets/${ticket.id}/messages`,{...body,message:'Otro texto'})).status).toBe(409);
 });
 it('administración cambia rol/área con auditoría; sesión vencida y revocación se aplican inmediatamente',async()=>{
  expect((await call('administrador','patch',`/admin/users/${a.personal2.id}`,{role:'STUDENT',areaId:null})).status).toBe(200);
  expect((await call('personal2','get',`/tickets/${t.id}`)).status).toBe(403);
  expect(await prisma.auditLog.count({where:{action:'USER_UPDATED',entityId:a.personal2.id}})).toBe(1);
  await prisma.session.updateMany({where:{userId:a.estudiante.id},data:{expiresAt:new Date(0)}});
  expect((await call('estudiante','post',`/chat/conversations/${c.id}/assistance`,{sourceMessageId:m.id,requestId:'expired'})).status).toBe(401);
 });
});
