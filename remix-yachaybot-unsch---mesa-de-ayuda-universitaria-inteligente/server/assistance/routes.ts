import {Router} from 'express';
import {z} from 'zod';
import bcrypt from 'bcryptjs';
import {prisma} from '../db/prisma.js';
import {requireAuth,requireRole,safePublicValue} from '../auth/middleware.js';
import {ensure} from '../documents/errors.js';
import {accessible,includeCase,mutateCase,requestAssistance,studentCase,audit} from './service.js';
export const assistanceRouter=Router();
const handle=(fn:any)=>(req:any,res:any,next:any)=>Promise.resolve(fn(req,res)).catch(next);
const ok=(res:any,data:any,status=200)=>res.status(status).json({success:true,data:safePublicValue(data)});
const staff=requireRole(['STAFF','ADMIN']),admin=requireRole('ADMIN');
assistanceRouter.post('/tickets/:id/escalate',staff,handle(async(req:any,res:any)=>{const b=z.object({targetAreaId:z.string().min(1),reason:z.string().trim().min(1),expectedRevision:z.number().int().nonnegative(),requestId:z.string().optional()}).strict().parse(req.body);ok(res,await mutateCase(req.user,req.params.id,'area',{...b,areaId:b.targetAreaId}));}));
assistanceRouter.post('/tickets',requireRole('STUDENT'),handle(async(req:any,res:any)=>{
 const b=z.object({subject:z.string().min(3),description:z.string().min(3),areaId:z.string().optional(),category:z.string().optional()}).strict().parse(req.body);
 const c=await prisma.conversation.create({data:{userId:req.user.id,title:b.subject,category:b.category||'GENERAL'}});
 const m=await prisma.chatMessage.create({data:{conversationId:c.id,role:'ASSISTANT',content:b.description,followUpQuestions:[],suggestCreateTicket:true}});
 const r=await requestAssistance(req.user,c.id,{sourceMessageId:m.id,requestId:c.id,areaId:b.areaId});ok(res,studentCase(r.ticket),201);
}));
assistanceRouter.get('/assistance/options',requireAuth,handle(async(req:any,res:any)=>{ok(res,{areas:await prisma.area.findMany({where:{status:'ACTIVE'},orderBy:{name:'asc'}}),staff:req.user.role==='STUDENT'?[]:await prisma.user.findMany({where:{role:'STAFF',status:'ACTIVE'},select:{id:true,name:true,staffProfile:{select:{areaId:true}}}})});}));
assistanceRouter.post('/chat/conversations/:id/assistance',requireRole('STUDENT'),handle(async(req:any,res:any)=>{const b=z.object({sourceMessageId:z.string().min(1),requestId:z.string().min(1).max(100),areaId:z.string().nullable().optional(),topicKey:z.string().optional(),reason:z.string().max(2000).optional()}).strict().parse(req.body);const r=await requestAssistance(req.user,req.params.id,b);ok(res,{...studentCase(r.ticket),ticketId:r.ticket.id},r.created?201:200);}));
assistanceRouter.get('/tickets',requireAuth,handle(async(req:any,res:any)=>{const u=req.user;const where:any=u.role==='ADMIN'?{}:u.role==='STUDENT'?{studentId:u.id}:{OR:[{assignedToId:u.id},{areaId:u.staffProfile?.areaId||'NO_AREA'}]};ok(res,(await prisma.ticket.findMany({where,include:includeCase,orderBy:{updatedAt:'desc'}})).map(t=>u.role==='STUDENT'?studentCase(t):t));}));
assistanceRouter.get('/tickets/:id',requireAuth,handle(async(req:any,res:any)=>{const t=await accessible(prisma,req.user,req.params.id);ok(res,req.user.role==='STUDENT'?studentCase(t):t);}));
assistanceRouter.post('/tickets/:id/messages',requireAuth,handle(async(req:any,res:any)=>ok(res,await mutateCase(req.user,req.params.id,'message',z.object({message:z.string().trim().min(1).max(10000),isInternal:z.boolean().optional(),requestId:z.string().min(1).max(100).optional()}).strict().parse(req.body)),201)));
for(const operation of ['area','assign','status'])for(const method of ['patch','post'] as const)assistanceRouter[method]('/tickets/:id/'+operation,staff,handle(async(req:any,res:any)=>{
 const b=operation==='area'?z.object({areaId:z.string().min(1),expectedRevision:z.number().int().nonnegative().optional(),reason:z.string().optional()}).strict().parse(req.body):operation==='status'?z.object({status:z.enum(['PENDING','ASSIGNED','IN_REVIEW','ANSWERED','CLOSED'])}).strict().parse(req.body):z.object({staffUserId:z.string().optional(),assignedToId:z.string().optional()}).strict().refine(v=>v.staffUserId||v.assignedToId).parse(req.body);
 ok(res,await mutateCase(req.user,req.params.id,operation,b));
}));
const userSchema=z.object({name:z.string().trim().min(2).max(120).optional(),email:z.email().optional(),universityCode:z.string().min(1).optional(),password:z.string().min(12).optional(),role:z.enum(['STUDENT','STAFF','ADMIN']).optional(),status:z.enum(['ACTIVE','INACTIVE','BLOCKED']).optional(),areaId:z.string().nullable().optional()}).strict();
for(const method of ['post','patch'] as const)assistanceRouter[method]('/admin/users'+(method==='patch'?'/:id':''),admin,handle(async(req:any,res:any)=>{
 const b=userSchema.parse(req.body);const value=await prisma.$transaction(async tx=>{
  const previous=method==='patch'?await tx.user.findUnique({where:{id:req.params.id}}):null;ensure(method==='post'||previous,'NOT_FOUND','Usuario no encontrado.',404);
  const role=b.role||previous?.role||'STUDENT';const oldProfile=previous?await tx.staffProfile.findUnique({where:{userId:previous.id}}):null;const areaId=b.areaId===undefined?oldProfile?.areaId:b.areaId;
  if(role==='STAFF')ensure(areaId&&await tx.area.findFirst({where:{id:areaId,status:'ACTIVE'}}),'INVALID_AREA','El personal necesita una oficina activa.',422);
  if(method==='post')ensure(b.name&&b.email&&b.universityCode&&b.password,'INVALID_USER','Completa nombre, correo, código y contraseña de al menos 12 caracteres.',422);
  ensure(req.params.id!==req.user.id||(role==='ADMIN'&&(b.status||'ACTIVE')==='ACTIVE'),'SELF_REVOKE','Conserva al menos tu acceso administrativo.',422);
  const {areaId:_,password,...fields}=b;const data:any={...fields,...(password?{passwordHash:await bcrypt.hash(password,12)}:{})};
  const u=method==='post'?await tx.user.create({data}):await tx.user.update({where:{id:req.params.id},data});
  if(role==='STAFF')await tx.staffProfile.upsert({where:{userId:u.id},create:{userId:u.id,areaId:areaId!,position:'Personal'},update:{areaId:areaId!}});else await tx.staffProfile.deleteMany({where:{userId:u.id}});
  if(role!=='STAFF'||oldProfile?.areaId!==areaId||b.status&&b.status!=='ACTIVE')await tx.ticket.updateMany({where:{assignedToId:u.id},data:{assignedToId:null}});
  await audit(tx,req.user,method==='post'?'USER_CREATED':'USER_UPDATED',u.id,{role,status:u.status,areaId:areaId||null});return u;
 });ok(res,value,method==='post'?201:200);
}));
assistanceRouter.patch('/admin/areas/:id',admin,handle(async(req:any,res:any)=>{const b=z.object({name:z.string().min(2).optional(),contactEmail:z.email().optional(),status:z.enum(['ACTIVE','INACTIVE']).optional(),description:z.string().optional()}).strict().parse(req.body);const value=await prisma.$transaction(async tx=>{const v=await tx.area.update({where:{id:req.params.id},data:b});await audit(tx,req.user,'AREA_UPDATED',v.id,b);return v;});ok(res,value);}));
assistanceRouter.use((err:any,_req:any,res:any,_next:any)=>res.status(err.status||(['ZodError','PrismaClientValidationError'].includes(err.name)?422:err.code==='P2002'?409:500)).json({success:false,error:{code:err.code||'ASSISTANCE_ERROR',message:err.status?err.message:err.name==='ZodError'?'Revisa los campos de la solicitud.':err.code==='P2002'?'Este registro ya existe.':'No se pudo guardar la atención. Reintenta.'}}));
