import crypto from 'node:crypto';
import {prisma} from '../db/prisma.js';
import {ensure} from '../documents/errors.js';
import {canAccessCase} from '../auth/middleware.js';
export const includeCase={area:true,assignedTo:{select:{id:true,name:true}},student:{select:{id:true,name:true,email:true}},messages:{include:{author:{select:{id:true,name:true,role:true}}},orderBy:{createdAt:'asc' as const}},events:{orderBy:{createdAt:'asc' as const}}};
export async function audit(tx:any,user:any,action:string,id:string,metadata:any={}){await tx.auditLog.create({data:{userId:user.id,action,module:'ASSISTANCE',entityType:'Ticket',entityId:id,metadata}});}
export async function queueNotice(tx:any,userId:string,originKey:string,title:string,message:string,targetUrl:string){await tx.outbox.create({data:{eventType:'ASSISTANCE_NOTIFICATION',entityId:originKey,payload:{userId,originKey,type:'TICKET_UPDATE',title,message,targetUrl}}});}
// Delivery is after commit and replayable on restart. A unique origin prevents duplicate notices.
export async function deliverAssistanceOutbox(){
 const pending=await prisma.outbox.findMany({where:{eventType:'ASSISTANCE_NOTIFICATION',deliveredAt:null},orderBy:{createdAt:'asc'}});
 for(const event of pending)await prisma.$transaction(async tx=>{const data=event.payload as any;await tx.notification.upsert({where:{originKey:data.originKey},create:data,update:{}});await tx.outbox.update({where:{id:event.id},data:{deliveredAt:new Date()}});});
}
export async function publicEvent(tx:any,ticket:any,user:any,text:string,kind:string){
 const event=await tx.ticketEvent.create({data:{ticketId:ticket.id,actorId:user.id,type:kind,description:text,toStatus:ticket.status}});
 const projected=await tx.chatMessage.create({data:{conversationId:ticket.sourceConversationId,role:'SYSTEM',content:text,originKey:'ticket-event:'+event.id,followUpQuestions:[]}});
 await tx.conversation.update({where:{id:ticket.sourceConversationId},data:{updatedAt:new Date()}});
 if(user.id!==ticket.studentId)await queueNotice(tx,ticket.studentId,'event:'+event.id,'Actualización de tu consulta',text,`/app/chat?conversationId=${ticket.sourceConversationId}&messageId=${projected.id}`);
 return event;
}
export async function accessible(tx:any,user:any,id:string){const t=await tx.ticket.findUnique({where:{id},include:includeCase});ensure(t,'NOT_FOUND','Caso no encontrado.',404);ensure(canAccessCase(user,t),'FORBIDDEN','No tienes acceso a este caso.',403);const [row]=await tx.$queryRawUnsafe('SELECT revision FROM "Ticket" WHERE id=$1',id);return {...t,revision:row.revision};}
export function studentCase(t:any){return {...t,messages:t.messages?.filter((m:any)=>!m.isInternal),events:[]};}
export async function requestAssistance(user:any,conversationId:string,body:any){
 const result=await prisma.$transaction(async tx=>{
  await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))','assistance:'+user.id);
  await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))','conversation:'+conversationId);
  const c=await tx.conversation.findFirst({where:{id:conversationId,userId:user.id,archivedAt:null}});ensure(c,'NOT_FOUND','Consulta no encontrada.',404);
  const source=await tx.chatMessage.findFirst({where:{id:body.sourceMessageId,conversationId,role:'ASSISTANT'},include:{citations:true}});ensure(source,'INVALID_MESSAGE','Selecciona una respuesta de esta consulta.',422);
  const fingerprint=crypto.createHash('sha256').update(JSON.stringify([conversationId,source.id,body.areaId||null,body.reason||null])).digest('hex');
  const receipts=await tx.$queryRawUnsafe<any[]>('SELECT * FROM "AssistanceRequest" WHERE "studentId"=$1 AND "requestKey"=$2',user.id,body.requestId);
  if(receipts.length){ensure(receipts[0].fingerprint===fingerprint,'IDEMPOTENCY_CONFLICT','La solicitud corresponde a otro mensaje u oficina.',409);return {ticket:await tx.ticket.findUniqueOrThrow({where:{id:receipts[0].ticketId},include:includeCase}),created:false};}
  const topicKey='message:'+source.id;
  let ticket=await tx.ticket.findFirst({where:{studentId:user.id,sourceConversationId:conversationId,topicKey,status:{not:'CLOSED'}},include:includeCase});const created=!ticket;
  if(!ticket){
   const area=body.areaId?await tx.area.findFirst({where:{id:body.areaId,status:'ACTIVE'}}):null;ensure(!body.areaId||area,'INVALID_AREA','La oficina no está activa.',422);
   const question=await tx.chatMessage.findFirst({where:{conversationId,role:'USER',requestId:source.requestId},orderBy:{createdAt:'desc'}});
   const evidenceContext={question:question?.content||c.title,answer:source.content,citations:source.citations,warnings:source.evidenceContext||[],pending:source.answerStatus,studentReason:body.reason||null};
   ticket=await tx.ticket.create({data:{code:'YC-'+crypto.randomUUID().slice(0,8).toUpperCase(),studentId:user.id,areaId:area?.id||null,sourceConversationId:conversationId,topicKey,assistanceOriginMessageId:source.id,evidenceContext,category:c.category,subject:(question?.content||c.title).slice(0,180),description:source.content},include:includeCase});
   await publicEvent(tx,ticket,user,area?`Atención solicitada a ${area.name}. Estado: pendiente.`:'Atención solicitada. Pendiente de asignación de oficina.','REQUESTED');await audit(tx,user,'TICKET_CREATED',ticket.id);
   const recipients=await tx.user.findMany({where:{status:'ACTIVE',...(area?{role:'STAFF',staffProfile:{areaId:area.id}}:{role:'ADMIN'})},select:{id:true}});
   for(const r of recipients)await queueNotice(tx,r.id,'created:'+ticket.id+':'+r.id,'Nueva solicitud de atención',ticket.subject,`/${area?'staff':'admin'}/tickets/${ticket.id}`);
  }
  await tx.$executeRawUnsafe('INSERT INTO "AssistanceRequest"(id,"studentId","requestKey",fingerprint,"ticketId") VALUES($1,$2,$3,$4,$5)',crypto.randomUUID(),user.id,body.requestId,fingerprint,ticket.id);
  return {ticket,created};
 });await deliverAssistanceOutbox();return result;
}
export async function mutateCase(user:any,id:string,operation:string,body:any){
 const result=await prisma.$transaction(async tx=>{
  await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))','case:'+id);
  let t=await accessible(tx,user,id);ensure(user.role!=='STUDENT'||operation==='message','FORBIDDEN','Esta acción corresponde a la oficina.',403);
  const fingerprint=crypto.createHash('sha256').update(JSON.stringify([id,operation,body])).digest('hex');
  if(body.requestId){const rows=await tx.$queryRawUnsafe<any[]>('SELECT * FROM "CaseMutationReceipt" WHERE "actorId"=$1 AND "requestId"=$2',user.id,body.requestId);if(rows.length){ensure(rows[0].fingerprint===fingerprint,'IDEMPOTENCY_CONFLICT','La clave corresponde a otra operación.',409);return rows[0].result;}}
  ensure(body.expectedRevision===undefined||body.expectedRevision===t.revision,'STALE_REVISION','El caso cambió. Recarga antes de derivarlo.',409);
  ensure(t.status!=='CLOSED','CASE_CLOSED','El caso está cerrado; inicia una nueva solicitud.',409);
  const finish=async(result:any)=>{const [row]=await tx.$queryRawUnsafe<any[]>('UPDATE "Ticket" SET revision=revision+1 WHERE id=$1 RETURNING revision',id);const value={...result,revision:row.revision};if(body.requestId)await tx.$executeRawUnsafe('INSERT INTO "CaseMutationReceipt"(id,"actorId","requestId",fingerprint,result)VALUES($1,$2,$3,$4,$5::jsonb)',crypto.randomUUID(),user.id,body.requestId,fingerprint,JSON.stringify(value));return value;};
  if(operation==='message'){
   ensure(!(user.role==='STUDENT'&&body.isInternal),'FORBIDDEN','Una nota interna corresponde al personal.',403);
   const m=await tx.ticketMessage.create({data:{ticketId:id,authorId:user.id,message:body.message,isInternal:!!body.isInternal},include:{author:{select:{id:true,name:true,role:true}}}});
   if(!m.isInternal){
    const p=await tx.chatMessage.create({data:{conversationId:t.sourceConversationId!,role:user.role==='STUDENT'?'USER':'STAFF',content:m.message,originKey:'ticket-message:'+m.id,authorName:user.name,officeName:t.area?.name||'Administración',followUpQuestions:[]}});
    await tx.conversation.update({where:{id:t.sourceConversationId!},data:{updatedAt:new Date()}});
    if(user.role!=='STUDENT'){await tx.ticket.update({where:{id},data:{status:'ANSWERED',resolvedAt:new Date()}});await queueNotice(tx,t.studentId,'message:'+m.id,'Respuesta de la oficina',m.message,`/app/chat?conversationId=${t.sourceConversationId}&messageId=${p.id}`);}
    else{const people=await tx.user.findMany({where:{status:'ACTIVE',role:'STAFF',OR:[{id:t.assignedToId||''},{staffProfile:{areaId:t.areaId||''}}]}});for(const r of people)await queueNotice(tx,r.id,'reply:'+m.id+':'+r.id,'Respuesta del estudiante',m.message,'/staff/tickets/'+id);}
   }
   await audit(tx,user,m.isInternal?'INTERNAL_NOTE_ADDED':'PUBLIC_REPLY_ADDED',id,{messageId:m.id});return finish(m);
  }
  if(operation==='area'){
   const area=await tx.area.findFirst({where:{id:body.areaId,status:'ACTIVE'}});ensure(area,'INVALID_AREA','Selecciona una oficina activa.',422);
   t=await tx.ticket.update({where:{id},data:{areaId:area.id,assignedToId:null,status:'PENDING'},include:includeCase});
   await publicEvent(tx,t,user,`Consulta derivada a ${area.name}. Estado: pendiente.`,'TRANSFERRED');
   const people=await tx.user.findMany({where:{role:'STAFF',status:'ACTIVE',staffProfile:{areaId:area.id}}});for(const r of people)await queueNotice(tx,r.id,'transfer:'+id+':'+t.updatedAt.toISOString()+':'+r.id,'Consulta derivada',t.subject,'/staff/tickets/'+id);
  }else if(operation==='assign'){
   const person=await tx.user.findFirst({where:{id:body.staffUserId||body.assignedToId,role:'STAFF',status:'ACTIVE',staffProfile:{areaId:t.areaId||''}}});ensure(person,'INVALID_ASSIGNEE','El responsable debe pertenecer a esta oficina.',422);
   t=await tx.ticket.update({where:{id},data:{assignedToId:person.id,status:'ASSIGNED'},include:includeCase});await publicEvent(tx,t,user,`Responsable asignado: ${person.name}.`,'ASSIGNED');
  }else if(operation==='status'){
   t=await tx.ticket.update({where:{id},data:{status:body.status,closedAt:body.status==='CLOSED'?new Date():null},include:includeCase});await publicEvent(tx,t,user,`Estado de atención: ${({PENDING:'pendiente',ASSIGNED:'asignada',IN_REVIEW:'en revisión',ANSWERED:'respondida',CLOSED:'cerrada'} as any)[body.status]}.`,'STATUS_CHANGED');
  }
  await audit(tx,user,'CASE_'+operation.toUpperCase(),id,{reason:body.reason||null});return finish(t);
 });await deliverAssistanceOutbox();return result;
}
