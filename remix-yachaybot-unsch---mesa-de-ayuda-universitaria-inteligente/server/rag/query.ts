import crypto from 'node:crypto';
import { prisma } from '../db/prisma.js';
import { config } from '../config.js';
import { ensure } from '../documents/errors.js';
import { retrieve } from './repository.js';
import { composeAnswer } from './answer.js';
import {academicSeries} from './academic-series.js';
export async function runQuery(actorId:string,conversationId:string,prompt:string,requestId:string,scope?:string){
 const conversation=await prisma.conversation.findFirst({where:{id:conversationId,userId:actorId,archivedAt:null}});
 ensure(conversation,'NOT_FOUND','Consulta no encontrada.',404);
 const previous=await prisma.chatMessage.findFirst({where:{conversationId,requestId,role:'ASSISTANT'},include:{citations:true,claims:true}});
 if(previous){
   const question=await prisma.chatMessage.findFirstOrThrow({where:{conversationId,requestId,role:'USER'}});
   ensure(question.content===prompt,'IDEMPOTENCY_CONFLICT','La clave corresponde a otra pregunta.',409);
   return {userMessage:question,assistantMessage:previous};
 }
 let retrieved:any={chunks:[],publications:[],scope:scope||'GENERAL',at:new Date()};
 let claims:any[]=[],unansweredParts:string[]=[],mode='EXTRACTIVE',technicalError:string|null=null;
 try{
   retrieved=await retrieve(prompt,{scope});
   const answer=await composeAnswer(prompt,retrieved.chunks);
   claims=answer.claims;unansweredParts=answer.unansweredParts;mode=answer.mode;
   if(!claims.length&&academicSeries(prompt)&&retrieved.warnings?.length){
     unansweredParts=[`No puedo confirmar el número de cursos de la serie ${academicSeries(prompt)}: la tabla correspondiente tiene diferencias de lectura y todavía no ofrece evidencia validada para contar las asignaturas. Puedes abrir el pasaje señalado para consultar el original.`];
   }
   if(retrieved.warnings?.length&&(!claims.length||unansweredParts.length)){unansweredParts.push(...retrieved.warnings.map((w:any)=>`${w.title}, página ${w.physicalPage}: ${w.reason} Este pasaje no se usa como afirmación concluyente.`));}
   if(retrieved.intent==='CURRENT_RULE'&&!claims.length)unansweredParts.push('No se ha comprobado evidencia vigente y aplicable para esta pregunta. Puedes preguntar qué dice una edición identificada del documento.');
 }catch(error:any){technicalError='No se pudo consultar o generar la respuesta. Conservamos tu pregunta; puedes reintentar.';console.error('[RAG]',error.message);}
 const answerStatus=technicalError?'TECHNICAL_ERROR':!claims.length?'NO_EVIDENCE':unansweredParts.length?'PARTIAL':'ANSWERED';
 const supportLevel=technicalError?null:!claims.length?'INSUFFICIENT':unansweredParts.length?'MEDIUM':'HIGH';
 const label=config.corpusKind==='TEST'?'DEMOSTRACIÓN: información ficticia, sin validez institucional\n\n':claims.some(c=>c.chunk.publication.editionOnly)?'Según la edición citada; vigencia actual no comprobada.\n\n':'';
 const sourceWarnings=[...new Set(claims.map(c=>c.chunk.publication.sourceWarning).filter(Boolean))].join('\n');
 const content=(sourceWarnings?sourceWarnings+'\n\n':'')+label+(technicalError||[...claims.map(c=>c.text),...unansweredParts].join('\n\n'))+
   (answerStatus!=='ANSWERED'&&!technicalError?'\n\nPuedes reformular la pregunta. Tu conversación se conserva en Mis consultas.':'');
 return prisma.$transaction(async tx=>{
   await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))',conversationId+requestId);
   const existing=await tx.chatMessage.findFirst({where:{conversationId,requestId,role:'ASSISTANT'},include:{citations:true,claims:true}});
   if(existing){const question=await tx.chatMessage.findFirstOrThrow({where:{conversationId,requestId,role:'USER'}});ensure(question.content===prompt,'IDEMPOTENCY_CONFLICT','La clave corresponde a otra pregunta.',409);return {userMessage:question,assistantMessage:existing};}
   const execution=await tx.ragExecution.create({data:{actorId,conversationId,corpusKind:config.corpusKind,query:prompt,evaluatedAt:retrieved.at,scope:retrieved.scope,model:config.embeddingIdentity+' / '+mode,resultStatus:answerStatus,retrieved:retrieved.chunks.map((c:any)=>({id:c.id,generationId:c.generationId,versionId:c.documentVersionId,score:c.score})),details:{unansweredParts,technicalError,mode,intent:retrieved.intent||null,externalModelCalls:0,publications:retrieved.publications.map((p:any)=>({id:p.id,revision:p.revision,versionId:p.versionId,generationId:p.generationId}))}}});
   const userMessage=await tx.chatMessage.create({data:{conversationId,requestId,role:'USER',content:prompt,followUpQuestions:[]}});
   const assistant=await tx.chatMessage.create({data:{conversationId,requestId,role:'ASSISTANT',content,supportLevel,answerStatus,executionId:execution.id,evidenceContext:(retrieved.warnings||[]).map((w:any)=>({passageId:w.id,versionId:retrieved.publications.find((p:any)=>p.generationId===w.generationId)?.versionId,title:w.title,version:w.version,page:w.physicalPage,excerpt:w.content,reason:w.reason})),suggestCreateTicket:false,followUpQuestions:[]}});
   for(let i=0;i<claims.length;i++){
     const c=claims[i],v=c.chunk.publication.version,blob=v.originalBlob;
     const claim=await tx.answerClaim.create({data:{messageId:assistant.id,position:i,text:c.text,supported:true}});
     await tx.answerCitation.create({data:{id:crypto.randomUUID(),evidenceStatus:c.chunk.validationStatus||'VERIFIED',messageId:assistant.id,claimId:claim.id,documentVersionId:v.id,documentChunkId:c.chunk.id,pageStart:c.chunk.pageStart,pageEnd:c.chunk.pageEnd,sectionTitle:c.chunk.sectionTitle,excerpt:c.quote,position:i+1,originalBlobId:blob.id,sha256:blob.sha256,generationId:c.chunk.generationId,pageId:c.chunk.pageId,sourceUrlSnapshot:v.sourceUrl,titleSnapshot:v.document.title,versionSnapshot:v.version,startOffset:c.chunk.startOffset,endOffset:c.chunk.endOffset}});
   }
   await tx.conversation.update({where:{id:conversationId},data:{title:prompt.slice(0,80),updatedAt:new Date()}});
   const assistantMessage=await tx.chatMessage.findUniqueOrThrow({where:{id:assistant.id},include:{citations:true,claims:true}});
   return {userMessage,assistantMessage};
 },{timeout:15000});
}

