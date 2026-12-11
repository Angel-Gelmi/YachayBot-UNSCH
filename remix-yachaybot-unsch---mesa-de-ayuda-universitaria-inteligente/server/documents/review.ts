import {pageReviewSchema} from '../validation/schemas.js';
import { prisma } from '../db/prisma.js';
import { config } from '../config.js';
import { ensure } from './errors.js';
export async function reviewMetadata(id:string, actorId:string, body:any) {
  const v=await prisma.documentVersion.findUniqueOrThrow({where:{id},include:{document:true}});
  ensure(v.publicationStatus==='DRAFT','IMMUTABLE_VERSION','Una versión publicada es inmutable.',409);
  ensure(v.revision===body.expectedRevision,'STALE_REVISION','La versión cambió. Recargue antes de revisar.',409);
  const sourceUrl=String(body.sourceUrl||''), scope=String(body.scope||''), validityBasis=String(body.validityBasis||'');
  const validUrl=(()=>{try{const u=new URL(sourceUrl);return u.protocol==='https:'&&(u.hostname==='unsch.edu.pe'||u.hostname.endsWith('.unsch.edu.pe'));}catch{return false;}})();
  ensure(config.corpusKind==='TEST'||validUrl,'OFFICIAL_SOURCE_REQUIRED','Registre la URL oficial HTTPS de la UNSCH.');
  if(body.sourceOnly===true){
    ensure(config.automaticValidation,'AUTOMATIC_DISABLED','La validación automática no está habilitada.');
    return prisma.$transaction(async tx=>{
      await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))','document-version:'+id);
      const g=await tx.indexGeneration.findFirst({where:{versionId:id},orderBy:{sequence:'desc'},include:{jobs:true}});
      ensure(!g?.jobs.some(j=>j.stage==='VALIDATE'&&j.status==='PROCESSING'),'PROCESSING_BUSY','La procedencia se está comprobando. Espere a que termine.',409);
      const served=await tx.answerCitation.count({where:{documentVersionId:id}});
      const editions=await tx.$queryRawUnsafe<any[]>('SELECT status FROM "AutomaticEdition" WHERE "versionId"=$1',id);
      ensure(!served&&!editions.some(e=>e.status==='READY'),'IMMUTABLE_VERSION','Esta edición ya está disponible. Cargue una nueva versión para cambiar su fuente.',409);
      const changed=await tx.documentVersion.updateMany({where:{id,revision:body.expectedRevision,publicationStatus:'DRAFT'},data:{sourceUrl,scope:scope.trim()||'UNVERIFIED',provenanceStatus:'PENDING',revision:{increment:1}}});
      ensure(changed.count,'STALE_REVISION','La versión cambió. Recargue antes de guardar.',409);
      if(g)await tx.processingJob.updateMany({where:{generationId:g.id,stage:'VALIDATE',status:{in:['DONE','ERROR']}},data:{status:'QUEUED',error:null,leaseOwner:null,leaseExpiresAt:null}});
      await tx.auditLog.create({data:{userId:actorId,action:'OFFICIAL_SOURCE_REGISTERED',module:'DOCUMENTS',entityId:id,metadata:{sourceUrl,scope,verification:'PENDING_AUTOMATIC_SHA256'}}});
      return tx.documentVersion.findUniqueOrThrow({where:{id}});
    });
  }
  ensure(scope.trim().length>=3&&scope!=='UNVERIFIED','SCOPE_REQUIRED','Indique el ámbito del documento, por ejemplo la carrera y la edición del plan.');
  ensure(validityBasis.trim().length>=15,'VALIDITY_BASIS_REQUIRED','Explique el fundamento de vigencia y las modificatorias revisadas (al menos 15 caracteres).');
  ensure(body.confirmProvenance===true,'REVIEW_REQUIRED','Confirme la revisión de procedencia, ámbito y vigencia.');
  const from=body.effectiveFrom?new Date(body.effectiveFrom+'T00:00:00-05:00'):null;
  const until=body.effectiveUntil?new Date(body.effectiveUntil+'T23:59:59.999-05:00'):null;
  ensure(from && Number.isFinite(from.getTime()) && (!until || (Number.isFinite(until.getTime())&&until>=from)),'VALIDITY_REQUIRED','Indique un inicio válido y un fin posterior, o fundamente continuidad sin fin.');
  return prisma.$transaction(async tx=>{
    await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))','document-version:'+id);
    const changed=await tx.documentVersion.updateMany({where:{id,revision:body.expectedRevision,publicationStatus:'DRAFT'},data:{sourceUrl,scope,scopeDetails:{procedure:scope,modality:scope==='PRESENCIAL_2026_II'?'PRESENCIAL':'ALL_IN_SOURCE',semester:scope==='PRESENCIAL_2026_II'?'2026-II':null,faculty:null},validityBasis,effectiveFrom:from,effectiveUntil:until,provenanceStatus:'VERIFIED',provenanceReviewedAt:new Date(),provenanceReviewedBy:actorId,revision:{increment:1}}});
    ensure(changed.count,'STALE_REVISION','La versión cambió.',409);
    await tx.indexGeneration.updateMany({where:{versionId:id,status:'READY'},data:{status:'NEEDS_REVIEW'}});
    const publication=await tx.documentPublication.findUnique({where:{documentId_scopeKey:{documentId:v.documentId,scopeKey:scope}}});
    await tx.indexGeneration.updateMany({where:{versionId:id,status:{in:['QUEUED','PROCESSING','NEEDS_REVIEW','ERROR']}},data:{basePublicationRevision:publication?.revision||0}});
    if(config.automaticValidation)await tx.processingJob.updateMany({where:{generation:{versionId:id},stage:'VALIDATE',status:{in:['DONE','ERROR']}},data:{status:'QUEUED',error:null,leaseOwner:null,leaseExpiresAt:null}});
    await tx.auditLog.create({data:{userId:actorId,action:'PROVENANCE_VERIFIED',module:'DOCUMENTS',entityId:id,metadata:{sourceUrl,scope,validityBasis}}});
    return tx.documentVersion.findUniqueOrThrow({where:{id}});
  });
}
export async function reviewPage(versionId:string,pageNumber:number,actorId:string,body:any) {
  body=pageReviewSchema.parse(body);
  const gen=await prisma.indexGeneration.findUniqueOrThrow({where:{id:body.generationId},include:{version:true}});
  const served=await prisma.documentPublication.count({where:{generationId:gen.id}})+await prisma.answerCitation.count({where:{generationId:gen.id}});
  ensure(gen.versionId===versionId&&!served&&['DRAFT','PUBLISHED'].includes(gen.version.publicationStatus)&&['NEEDS_REVIEW','ERROR'].includes(gen.status),'IMMUTABLE_GENERATION','Esta generación no se puede editar.',409);
  const page=await prisma.documentPage.findUniqueOrThrow({where:{generationId_physicalPage:{generationId:gen.id,physicalPage:pageNumber}}});
  ensure(!['PENDING','OCR_REQUIRED','OCR_RUNNING','ERROR'].includes(page.extractionStatus),'PAGE_NOT_EXTRACTED','La página requiere extracción/OCR antes de aprobar.');
  ensure(['APPROVE','NON_SUBSTANTIVE','REJECT'].includes(body.decision),'INVALID_DECISION','Decisión inválida.');
  ensure(body.decision==='APPROVE'||String(body.reason||'').length>=5,'REASON_REQUIRED','Indique el motivo.');
  const text=String(body.reviewedText??page.rawText);
  ensure(body.decision!=='APPROVE'||text.trim().length>0,'EMPTY_TEXT','No se puede aprobar texto vacío.');
  return prisma.$transaction(async tx=>{
    await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))','document-version:'+versionId);
    const current=await tx.indexGeneration.findUniqueOrThrow({where:{id:gen.id}});ensure(['NEEDS_REVIEW','ERROR'].includes(current.status),'STALE_REVISION','La generación cambió; recargue.',409);
    const changed=await tx.documentPage.updateMany({where:{id:page.id,revision:body.expectedRevision},data:{reviewedText:text,reviewStatus:body.decision==='APPROVE'?'APPROVED':body.decision==='NON_SUBSTANTIVE'?'NON_SUBSTANTIVE_WITH_REASON':'PENDING',reviewedBy:actorId,reviewedAt:new Date(),reviewReason:body.reason||'Cotejado contra original',revision:{increment:1}}});
    ensure(changed.count,'STALE_REVISION','La página cambió; vuelva a abrirla.',409);
    await tx.auditLog.create({data:{userId:actorId,action:'PAGE_REVIEWED',module:'DOCUMENTS',entityId:page.id,metadata:{decision:body.decision,generationId:gen.id,physicalPage:pageNumber,previous:{revision:page.revision,reviewStatus:page.reviewStatus,reviewedText:page.reviewedText,reason:page.reviewReason},current:{reviewedText:text,reason:body.reason||'Cotejado contra original'}}}});
    return tx.documentPage.findUniqueOrThrow({where:{id:page.id}});
  });
}

