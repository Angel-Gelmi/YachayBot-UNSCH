import {prisma} from '../db/prisma.js';
// Durable preparation after the LAST human review, never an automatic approval.
export async function prepareReviewed(versionId:string){
 return prisma.$transaction(async tx=>{
  await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))','document-version:'+versionId);
  const g=await tx.indexGeneration.findFirstOrThrow({where:{versionId},orderBy:{sequence:'desc'},include:{version:true,pages:true}});
  if(!['NEEDS_REVIEW','ERROR'].includes(g.status)||g.version.provenanceStatus!=='VERIFIED'||g.pages.length!==g.pagesTotal||g.pages.some(p=>!['APPROVED','NON_SUBSTANTIVE_WITH_REASON'].includes(p.reviewStatus)||!['EXTRACTED','DIGITAL_EXTRACTED'].includes(p.extractionStatus)))return false;
  if(await tx.documentPublication.count({where:{generationId:g.id}})||await tx.answerCitation.count({where:{generationId:g.id}}))return false;
  await tx.processingJob.update({where:{generationId:g.id},data:{stage:'INDEX',status:'QUEUED',error:null,leaseOwner:null,leaseExpiresAt:null}});
  await tx.indexGeneration.update({where:{id:g.id},data:{status:'INDEXING'}});return true;
 });
}
