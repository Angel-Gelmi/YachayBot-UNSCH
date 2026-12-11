import {beforeAll,it,expect} from 'vitest';
import request from 'supertest';
import {actors,app} from './fixtures/http.js';
import {prisma} from '../db/prisma.js';
let a:any,c:any,t:any;
beforeAll(async()=>{a=await actors();c=await prisma.conversation.create({data:{userId:a.estudiante.id,title:'Historial conservado'}});t=await prisma.ticket.create({data:{code:'HISTORICAL-ONLY',studentId:a.estudiante.id,sourceConversationId:c.id,category:'GENERAL',subject:'Caso anterior',description:'Solo lectura',status:'PENDING'}});});
it('CR-003 no crea ni modifica atenciones, ni siquiera por petición directa de administrador',async()=>{
 const before=await prisma.ticket.count();
 for(const actor of ['estudiante','personal','administrador'])for(const [method,url] of [['post','/tickets'],['post','/chat/conversations/'+c.id+'/assistance'],['post','/tickets/'+t.id+'/messages'],['patch','/tickets/'+t.id+'/status'],['patch','/tickets/'+t.id+'/assign'],['post','/tickets/'+t.id+'/escalate']]){
 const r=await (request(app) as any)[method]('/api'+url).auth(a[actor].token,{type:'bearer'}).send({status:'CLOSED',message:'No escribir'});expect(r.status).toBe(410);expect(r.body.error.code).toBe('CONSULTATION_ONLY');}
 expect(await prisma.ticket.count()).toBe(before);expect((await prisma.ticket.findUniqueOrThrow({where:{id:t.id}})).status).toBe('PENDING');
});
it('CR-003 conserva historia por titular y permite archivar la conversación sin alterar el caso heredado',async()=>{
 expect((await request(app).get('/api/tickets/'+t.id).auth(a.estudiante.token,{type:'bearer'})).status).toBe(200);
 expect((await request(app).get('/api/tickets/'+t.id).auth(a.estudiante2.token,{type:'bearer'})).status).toBe(403);
 expect((await request(app).delete('/api/chat/conversations/'+c.id).auth(a.estudiante.token,{type:'bearer'})).status).toBe(200);
 expect((await prisma.ticket.findUniqueOrThrow({where:{id:t.id}})).status).toBe('PENDING');
});
it('CR-003 no permite nuevas áreas ni nuevo personal de oficina; conserva sesiones y documentos privados',async()=>{
 expect((await request(app).post('/api/admin/areas').auth(a.administrador.token,{type:'bearer'}).send({name:'Nueva oficina'})).status).toBe(410);
 expect((await request(app).post('/api/admin/users').auth(a.administrador.token,{type:'bearer'}).send({role:'STAFF'})).status).toBe(422);
 expect((await request(app).get('/api/admin/documents').auth(a.estudiante.token,{type:'bearer'})).status).toBe(403);
 expect((await request(app).post('/api/tickets').send({})).status).toBe(401);
});
it('CR-003 persona externa con cuenta consulta sin exigir correo UNSCH',async()=>{
 const email='externo@persona.invalid';const created=await request(app).post('/api/admin/users').auth(a.administrador.token,{type:'bearer'}).send({name:'Consultante externo',email,universityCode:'EXTERNO-ENSAYO',password:'CuentaExterna-2026!',role:'STUDENT'});expect(created.status).toBe(201);
 const session=request.agent(app);expect((await session.post('/api/auth/login').send({identifier:email,password:'CuentaExterna-2026!'})).status).toBe(200);
 expect((await session.post('/api/chat/conversations').set('Host','127.0.0.1').set('Origin','http://127.0.0.1').send({title:'Pregunta externa'})).status).toBe(201);
 expect((await session.get('/api/admin/documents')).status).toBe(403);
});
