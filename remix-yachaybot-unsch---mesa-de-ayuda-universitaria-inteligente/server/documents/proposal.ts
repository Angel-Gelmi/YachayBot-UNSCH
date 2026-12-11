import {prisma} from '../db/prisma.js';
import {ensure} from './errors.js';
// Assistant transcription is a proposal. It never counts as a human approval.
export async function proposeCorrection(versionId:string,physicalPage:number,text:string,reason:string){
 return prisma.$transaction(async tx=>{
  await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))','document-version:'+versionId);
  const g=await tx.indexGeneration.findFirstOrThrow({where:{versionId},orderBy:{sequence:'desc'}});
  ensure(['NEEDS_REVIEW','ERROR'].includes(g.status),'IMMUTABLE_GENERATION','Espere a que termine la extracción.');
  ensure(!await tx.documentPublication.count({where:{generationId:g.id}})&&!await tx.answerCitation.count({where:{generationId:g.id}}),'IMMUTABLE_GENERATION','No se puede alterar una generación publicada o citada.',409);
  const p=await tx.documentPage.findUniqueOrThrow({where:{generationId_physicalPage:{generationId:g.id,physicalPage}}});
  ensure(p.reviewStatus==='PENDING','HUMAN_REVIEW_EXISTS','No se sustituye una aprobación previa por una propuesta.',409);
  const result=await tx.documentPage.update({where:{id:p.id},data:{reviewedText:text,reviewReason:'PROPUESTA DEL ASISTENTE — pendiente de revisión humana. '+reason,reviewStatus:'PENDING',reviewedAt:null,reviewedBy:null,revision:{increment:1}}});
  await tx.auditLog.create({data:{userId:null,action:'ASSISTANT_CORRECTION_PROPOSED',module:'DOCUMENTS',entityId:p.id,metadata:{generationId:g.id,physicalPage,previousText:p.reviewedText,proposedText:text,reason,humanReview:false}}});return result;
 });
}
