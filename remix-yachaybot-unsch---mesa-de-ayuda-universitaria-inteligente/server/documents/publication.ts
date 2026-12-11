import { prisma } from '../db/prisma.js';
import { config } from '../config.js';
import { ensure } from './errors.js';
import { originalIntact } from './storage.js';
export function applicable(v:any, at=new Date(), scope?:string) {
  return v.provenanceStatus==='VERIFIED' && v.effectiveFrom && new Date(v.effectiveFrom)<=at &&
    (!v.effectiveUntil||new Date(v.effectiveUntil)>=at) && v.scope!=='UNVERIFIED' &&
    (!scope||scope===v.scope);
}
export async function publish(versionId:string, actorId:string, body:any) {
  const v=await prisma.documentVersion.findUniqueOrThrow({where:{id:versionId},include:{originalBlob:true,document:true}});
  ensure(v.document.corpusKind===config.corpusKind,'CORPUS_FORBIDDEN','Corpus no permitido.',403);
  ensure(v.originalBlob&&await originalIntact(v.originalBlob),'STORAGE_MISSING','El original falta o no coincide.',503);
  return prisma.$transaction(async tx=>{
    await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))','publication:'+v.documentId);
    await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))','document-version:'+versionId);
    const same=await tx.publicationReceipt.findUnique({where:{idempotencyKey:body.idempotencyKey}});
    if(same){ensure(same.versionId===versionId&&same.generationId===body.generationId,'IDEMPOTENCY_CONFLICT','Clave usada para otra publicación.',409);return {id:same.publicationId,idempotencyKey:same.idempotencyKey,versionId:same.versionId,generationId:same.generationId,revision:same.publicationRevision};}
    const current=await tx.documentVersion.findUniqueOrThrow({where:{id:versionId}});
    ensure(applicable(current),'INELIGIBLE_VERSION','Revise procedencia, ámbito y vigencia antes de publicar.');
    const gen=await tx.indexGeneration.findUniqueOrThrow({where:{id:body.generationId},include:{pages:true,_count:{select:{chunks:true}}}});
    ensure(gen.versionId===versionId&&gen.status==='READY'&&gen.pages.length===gen.pagesTotal&&gen.pages.every(p=>['APPROVED','NON_SUBSTANTIVE_WITH_REASON'].includes(p.reviewStatus))&&gen._count.chunks>0,'PAGES_PENDING','Todas las páginas deben estar revisadas y el índice completo.');
    const old=await tx.documentPublication.findUnique({where:{documentId_scopeKey:{documentId:v.documentId,scopeKey:current.scope}}});
    ensure(gen.reviewedVersionRevision===current.revision&&gen.basePublicationRevision===(old?.revision||0),'STALE_REVISION','La revisión o publicación cambió. Prepare otra generación contra la publicación actual.',409);
    const changed=await tx.documentVersion.updateMany({where:{id:versionId,revision:body.expectedRevision,publicationStatus:{in:['DRAFT','PUBLISHED']}},data:{publicationStatus:'PUBLISHED',status:'ACTIVE',publishedAt:new Date(),publishedBy:actorId,revision:{increment:1}}});
    ensure(changed.count,'STALE_REVISION','La versión cambió; recargue antes de publicar.',409);
    if(old&&old.versionId!==versionId)await tx.documentVersion.update({where:{id:old.versionId},data:{publicationStatus:'SUPERSEDED',status:'ARCHIVED'}});
    const publication=await tx.documentPublication.upsert({where:{documentId_scopeKey:{documentId:v.documentId,scopeKey:current.scope}},
      create:{documentId:v.documentId,scopeKey:current.scope,versionId,generationId:gen.id,activatedBy:actorId,idempotencyKey:body.idempotencyKey},
      update:{versionId,generationId:gen.id,revision:{increment:1},activatedAt:new Date(),activatedBy:actorId,idempotencyKey:body.idempotencyKey}});
    await tx.auditLog.create({data:{userId:actorId,action:'DOCUMENT_PUBLISHED',module:'DOCUMENTS',entityId:versionId,metadata:{generationId:gen.id}}});
    await tx.outbox.create({data:{eventType:'DOCUMENT_PUBLISHED',entityId:versionId,payload:{generationId:gen.id}}});
    await tx.publicationReceipt.create({data:{idempotencyKey:body.idempotencyKey,actorId,versionId,generationId:gen.id,publicationId:publication.id,publicationRevision:publication.revision}});
    return publication;
  });
}
export async function withdraw(versionId:string,actorId:string,expectedRevision:number,reason:string){
  ensure(reason?.length>4,'REASON_REQUIRED','Indique el motivo de retiro.');
  return prisma.$transaction(async tx=>{
    const v=await tx.documentVersion.findUniqueOrThrow({where:{id:versionId}});
    await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))','publication:'+v.documentId);
    await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))','document-version:'+versionId);
    const changed=await tx.documentVersion.updateMany({where:{id:versionId,revision:expectedRevision},data:{publicationStatus:'WITHDRAWN',status:'ARCHIVED',revision:{increment:1}}});
    ensure(changed.count,'STALE_REVISION','La versión cambió.',409);
    await tx.documentPublication.deleteMany({where:{versionId}});
    // Revoke the worker lease so an in-flight page cannot restart this version.
    await tx.processingJob.updateMany({where:{generation:{versionId}},data:{status:'CANCELLED',leaseOwner:null,leaseExpiresAt:null,error:null}});
    await tx.auditLog.create({data:{userId:actorId,action:'DOCUMENT_WITHDRAWN',module:'DOCUMENTS',entityId:versionId,metadata:{reason}}});
    await tx.outbox.create({data:{eventType:'DOCUMENT_WITHDRAWN',entityId:versionId,payload:{reason}}});
  });
}

