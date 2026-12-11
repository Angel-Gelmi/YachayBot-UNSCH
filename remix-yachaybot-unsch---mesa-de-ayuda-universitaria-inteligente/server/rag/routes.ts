import {queryWithSourcesSchema} from '../validation/schemas.js';
import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { requireAuth, canReadConversation } from '../auth/middleware.js';
import { ensure } from '../documents/errors.js';
import { runQuery } from './engine.js';
export const chatRouter=Router();
const handle=(fn:any)=>(req:any,res:any,next:any)=>Promise.resolve(fn(req,res)).catch(next);
const ok=(res:any,data:any,status=200)=>res.status(status).json({success:true,data});
chatRouter.use('/chat',requireAuth);
chatRouter.get('/chat/conversations',handle(async(req:any,res:any)=>ok(res,await prisma.conversation.findMany({where:{userId:req.user.id,archivedAt:null},orderBy:{updatedAt:'desc'},include:{_count:{select:{messages:true}}}}))));
chatRouter.post('/chat/conversations',handle(async(req:any,res:any)=>{
 ok(res,await prisma.conversation.create({data:{userId:req.user.id,title:String(req.body.title||'Nueva consulta').slice(0,100)}}),201);
}));
chatRouter.get('/chat/conversations/:id',handle(async(req:any,res:any)=>{
 ensure(await canReadConversation(req.user,req.params.id),'NOT_FOUND','Consulta no encontrada.',404);
 const conversation=await prisma.conversation.findFirst({where:{id:req.params.id},include:{messages:{include:{citations:true,claims:true},orderBy:{createdAt:'asc'}}}});
 ensure(conversation,'NOT_FOUND','Consulta no encontrada.',404);ok(res,{conversation,messages:conversation.messages,assistance:await prisma.ticket.findMany({where:{sourceConversationId:conversation.id},select:{id:true,code:true,status:true,area:true,assistanceOriginMessageId:true,createdAt:true}})});
}));
chatRouter.delete('/chat/conversations/:id',handle(async(req:any,res:any)=>{
 await prisma.$transaction(async tx=>{await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))','conversation:'+req.params.id);
 const c=await tx.conversation.findFirst({where:{id:req.params.id,userId:req.user.id}});ensure(c,'NOT_FOUND','Consulta no encontrada.',404);
 // CR-003: archive only; legacy cases and messages remain intact and read-only.
 await tx.conversation.update({where:{id:c.id},data:{archivedAt:new Date()}});});ok(res,{archived:true});
}));
chatRouter.post('/chat/query',handle(async(req:any,res:any)=>{
 const body=queryWithSourcesSchema.parse(req.body);
 ok(res,await runQuery(req.user.id,body.conversationId,body.prompt,body.requestId,body.scope));
}));
chatRouter.use((error:any,_req:any,res:any,_next:any)=>res.status(error.status|| (error.name==='ZodError'?422:500)).json({success:false,error:{code:error.code||'QUERY_ERROR',message:error.name==='ZodError'?'Petición inválida; el corpus y la fecha se fijan en servidor.':error.status?error.message:'Fallo técnico al consultar. Conserva tu pregunta y reintenta.'}}));

