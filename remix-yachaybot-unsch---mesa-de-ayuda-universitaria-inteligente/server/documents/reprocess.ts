import {prisma} from '../db/prisma.js';
import {config} from '../config.js';
import {ensure} from './errors.js';
export async function reprocess(versionId:string,actorId:string,physicalPage?:number){
 return prisma.$transaction(async tx=>{
  await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))','document-version:'+versionId);
  const v=await tx.documentVersion.findUniqueOrThrow({where:{id:versionId},include:{generations:{orderBy:{sequence:'desc'},take:1,include:{pages:true}}}});
  const g=v.generations[0];ensure(g,'GENERATION_MISSING','No hay generación.',404);
  ensure(v.publicationStatus!=='WITHDRAWN','DOCUMENT_WITHDRAWN','Esta versión fue eliminada del catálogo.',409);
  const automatic=(await tx.$queryRawUnsafe<any[]>('SELECT status FROM "AutomaticEdition" WHERE "generationId"=$1',g.id))[0];
  if(!physicalPage&&automatic&&['ERROR','BLOCKED'].includes(automatic.status)){
   await tx.processingJob.update({where:{generationId:g.id},data:{stage:'VALIDATE',status:'QUEUED',leaseOwner:null,leaseExpiresAt:null,error:null}});
   await tx.auditLog.create({data:{userId:actorId,action:'AUTOMATIC_VALIDATION_RETRY',module:'DOCUMENTS',entityId:versionId,metadata:{generationId:g.id}}});
   return {generationId:g.id,status:'QUEUED'};
  }
  ensure(!['INDEXING','PROCESSING','QUEUED'].includes(g.status),'PROCESSING_BUSY','Espere a que termine el trabajo en curso.',409);
  let candidate=g;
  const used=await tx.documentPublication.count({where:{generationId:g.id}})+await tx.answerCitation.count({where:{generationId:g.id}});
  if(used||g.status==='READY'||automatic?.status==='READY'){
   const publication=await tx.documentPublication.findUnique({where:{documentId_scopeKey:{documentId:v.documentId,scopeKey:v.scope}}});
   candidate=await tx.indexGeneration.create({data:{versionId,sequence:g.sequence+1,pagesTotal:g.pagesTotal,status:'NEEDS_REVIEW',embeddingIdentity:config.embeddingIdentity,basePublicationRevision:publication?.revision||0,reviewedVersionRevision:v.revision,
    pages:{create:g.pages.map(p=>({physicalPage:p.physicalPage,printedLabel:p.printedLabel,width:p.width,height:p.height,rotation:p.rotation,rawText:p.rawText,reviewedText:p.reviewedText,textHash:p.textHash,wordBoxes:p.wordBoxes||undefined,structuredRows:{...(p.structuredRows as any||{}),imageGeneration:(p.structuredRows as any)?.imageGeneration||g.id},extractionMethod:p.extractionMethod,extractionStatus:p.extractionStatus,reviewStatus:'PENDING',reviewReason:'Nueva generación: cotejo requerido antes de sustituir el índice publicado.'}))},jobs:{create:{status:'DONE'}}},include:{pages:true}});
  }
  if(physicalPage){
   const p=candidate.pages.find(p=>p.physicalPage===physicalPage);ensure(p,'PAGE_NOT_FOUND','Página no encontrada.',404);
   ensure(p.reviewStatus==='PENDING','REVIEWED_PAGE','Para corregir una página revisada cree otra generación.',409);
   await tx.auditLog.create({data:{userId:actorId,action:'PAGE_EXTRACTION_RETRY',module:'DOCUMENTS',entityId:p.id,metadata:{physicalPage,previousReviewedText:p.reviewedText,previousReason:p.reviewReason}}});
   await tx.documentPage.update({where:{id:p.id},data:{extractionStatus:p.extractionMethod==='OCR'?'OCR_REQUIRED':'PENDING',error:null,reviewedText:null,reviewedAt:null,reviewedBy:null,revision:{increment:1}}});
  }
  const remaining=await tx.documentPage.count({where:{generationId:candidate.id,extractionStatus:{in:['PENDING','OCR_REQUIRED','OCR_RUNNING','ERROR']}}});
  if(remaining||config.automaticValidation){await tx.processingJob.update({where:{generationId:candidate.id},data:{stage:remaining?'EXTRACT':'VALIDATE',status:'QUEUED',leaseOwner:null,leaseExpiresAt:null,error:null}});await tx.indexGeneration.update({where:{id:candidate.id},data:{status:remaining?'QUEUED':'NEEDS_REVIEW'}});}
  await tx.auditLog.create({data:{userId:actorId,action:'GENERATION_REPROCESS_REQUESTED',module:'DOCUMENTS',entityId:versionId,metadata:{generationId:candidate.id,physicalPage:physicalPage||null}}});
  return {generationId:candidate.id,status:remaining||config.automaticValidation?'QUEUED':'NEEDS_REVIEW'};
 });
}
