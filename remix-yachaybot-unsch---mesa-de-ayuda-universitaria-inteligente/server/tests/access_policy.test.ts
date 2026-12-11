import {describe,it,expect,beforeAll} from 'vitest';
import request from 'supertest';
import {spawnSync} from 'node:child_process';
import {actors,app} from './fixtures/http.js';
import {prisma} from '../db/prisma.js';
import {dbService} from '../db/service.js';
let a:any,t:any;
describe('Sesión, permisos y aislamiento del corpus',()=>{
 beforeAll(async()=>{a=await actors();t=await prisma.ticket.create({data:{code:'TEST-ACCESS',studentId:a.estudiante.id,areaId:'local-grados',category:'GENERAL',subject:'Permisos',description:'Prueba aislada',messages:{create:{authorId:a.personal.id,message:'NOTA_PRIVADA_NO_FILTRAR',isInternal:true}}}});});
 it('sesión obligatoria y CSRF/Origin con cookie',async()=>{
  expect((await request(app).get('/api/admin/documents')).status).toBe(401);
  expect((await request(app).post('/api/chat/conversations').set('Cookie','yachay_session='+a.estudiante.token).set('Origin','https://evil.invalid').send({})).status).toBe(403);
  expect((await request(app).get('/api/admin/documents').auth(a.estudiante.token,{type:'bearer'})).status).toBe(403);
 });
 it('nota interna y contraseñas no salen en JSON estudiantil; personal ajeno denegado',async()=>{
  const r=await request(app).get('/api/tickets/'+t.id).auth(a.estudiante.token,{type:'bearer'});expect(r.status).toBe(200);expect(JSON.stringify(r.body)).not.toContain('NOTA_PRIVADA_NO_FILTRAR');expect(JSON.stringify(r.body)).not.toContain('passwordHash');
  expect((await request(app).get('/api/tickets/'+t.id).auth(a.personal2.token,{type:'bearer'})).status).toBe(403);
  expect((await request(app).post('/api/tickets/'+t.id+'/messages').auth(a.personal2.token,{type:'bearer'}).send({message:'No permitido'})).status).toBe(410);
  expect((await request(app).get('/api/tickets/'+t.id).auth(a.estudiante2.token,{type:'bearer'})).status).toBe(403);
 });
 it('listado respeta área o asignación y las mutaciones no filtran credenciales',async()=>{
  await prisma.ticket.update({where:{id:t.id},data:{assignedToId:a.personal2.id}});
  const list=await request(app).get('/api/tickets').auth(a.personal2.token,{type:'bearer'});expect(list.body.data.map((x:any)=>x.id)).toContain(t.id);
  const created=await request(app).post('/api/tickets').auth(a.estudiante.token,{type:'bearer'}).send({subject:'Prueba del contrato de alta',description:'Alta aislada de comprobación',areaId:'local-grados'});expect(created.status).toBe(410);expect(JSON.stringify(created.body)).not.toContain('passwordHash');
  expect(await prisma.ticket.count()).toBe(1);
  await prisma.ticket.update({where:{id:t.id},data:{assignedToId:null}});
 });
 it('operación, auditoría y notificación se confirman o revierten juntas',async()=>{
  const before=await prisma.ticket.count(),notices=await prisma.notification.count(),events=await prisma.outbox.count(),audits=await prisma.auditLog.count();
  await expect(dbService.transaction(async db=>{const created=await db.createTicket({studentId:a.estudiante.id,areaId:'local-grados',category:'GENERAL',subject:'Reversión',description:'No debe persistir'});await db.createNotification({userId:a.personal.id,type:'TICKET_UPDATE',title:'Reversión',message:'No debe persistir',targetUrl:'/staff/tickets/'+created.id});throw new Error('corte antes de commit');})).rejects.toThrow('corte antes de commit');
  expect(await prisma.ticket.count()).toBe(before);expect(await prisma.notification.count()).toBe(notices);expect(await prisma.outbox.count()).toBe(events);expect(await prisma.auditLog.count()).toBe(audits);
 });
 it('cambio de rol y desactivación efectivos en la siguiente petición',async()=>{
  await prisma.user.update({where:{id:a.administrador.id},data:{role:'STUDENT'}});expect((await request(app).get('/api/admin/documents').auth(a.administrador.token,{type:'bearer'})).status).toBe(403);
  await prisma.user.update({where:{id:a.administrador.id},data:{role:'ADMIN',status:'INACTIVE'}});expect((await request(app).get('/api/admin/documents').auth(a.administrador.token,{type:'bearer'})).status).toBe(401);
  await prisma.user.update({where:{id:a.administrador.id},data:{status:'ACTIVE'}});
 });
 it('TEST exige instalación aislada; cliente no elige corpus; FAQ ficticia fuera del portal',async()=>{
  const bad=spawnSync(process.execPath,['--import','tsx','-e',"import('./server/config.ts')"],{env:{...process.env,INSTALLATION_MODE:'ISOLATED_TEST',DATABASE_URL:'postgresql://localhost/institutional'},encoding:'utf8',windowsHide:true});expect(bad.status).not.toBe(0);
  const good=spawnSync(process.execPath,['--import','tsx','-e',"import('./server/config.ts').then(m=>console.log(m.config.corpusKind))"],{env:{...process.env,INSTALLATION_MODE:'ISOLATED_TEST'},encoding:'utf8',windowsHide:true});expect(good.status).toBe(0);expect(good.stdout).toContain('TEST');
  expect((await request(app).post('/api/admin/document-upload-batches').auth(a.administrador.token,{type:'bearer'}).send({corpus:'TEST',items:[]})).status).toBe(422);
  expect((await request(app).get('/api/faqs')).body.data).toEqual([]);
 });
});
