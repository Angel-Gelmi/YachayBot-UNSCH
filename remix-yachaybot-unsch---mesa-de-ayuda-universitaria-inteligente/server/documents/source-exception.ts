import {prisma} from '../db/prisma.js';
import {ensure} from './errors.js';
export const SOURCE_EXCEPTION_NOTICE='Documento aceptado por Administración. El enlace proporcionado es referencial y no corresponde al PDF original guardado. Su procedencia no se ha comprobado por coincidencia de archivo.';
export function sourceAccepted(proof:any,sha256?:string){return proof?.verified===true||Boolean(proof?.acceptedByAdmin===true&&sha256&&proof.acceptedOriginalSha256===sha256);}
export async function acceptSourceException(versionId:string,actorId:string,body:any){
 ensure(body.confirm===true&&String(body.reason||'').trim().length>=15,'CONFIRMATION_REQUIRED','Confirme la excepción e indique el motivo.');
 return prisma.$transaction(async tx=>{
  await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))','document-version:'+versionId);
  const v=await tx.documentVersion.findUniqueOrThrow({where:{id:versionId},include:{originalBlob:true,generations:{orderBy:{sequence:'desc'},take:1,include:{jobs:true}}}});
  ensure(v.publicationStatus==='DRAFT'&&v.revision===body.expectedRevision,'STALE_REVISION','La versión cambió o ya no es un borrador.',409);
  ensure(v.originalBlob?.sha256===body.sha256,'HASH_MISMATCH','La excepción debe identificar exactamente el original.',409);
  const g=v.generations[0];ensure(g&&!g.jobs.some(j=>j.status==='PROCESSING'),'PROCESSING_BUSY','Espere a que termine la comprobación en curso.',409);
  const a=(await tx.$queryRawUnsafe<any[]>('SELECT * FROM "AutomaticEdition" WHERE "generationId"=$1',g.id))[0];
  ensure(a?.status==='BLOCKED'&&a.provenance?.method==='official-https-sha256'&&!a.provenance.verified&&a.provenance.sha256!==v.originalBlob!.sha256,'EXCEPTION_NOT_APPLICABLE','Se requiere una discrepancia de huellas comprobada para esta edición.');
  const proof={...a.provenance,verified:false,acceptedByAdmin:true,acceptedOriginalSha256:v.originalBlob!.sha256,acceptedBy:actorId,acceptedAt:new Date().toISOString(),acceptanceReason:body.reason,notice:SOURCE_EXCEPTION_NOTICE,editionOnly:true};
  await tx.$executeRawUnsafe('UPDATE "AutomaticEdition" SET provenance=$2::jsonb,error=NULL WHERE "generationId"=$1',g.id,JSON.stringify(proof));
  await tx.documentVersion.update({where:{id:versionId},data:{provenanceStatus:'PENDING',revision:{increment:1}}});
  await tx.processingJob.update({where:{generationId:g.id},data:{stage:'VALIDATE',status:'QUEUED',error:null,leaseOwner:null,leaseExpiresAt:null}});
  await tx.auditLog.create({data:{userId:actorId,action:'SOURCE_EXCEPTION_ACCEPTED',module:'DOCUMENTS',entityId:versionId,metadata:proof}});
  return {versionId,status:'QUEUED',sourceWarning:SOURCE_EXCEPTION_NOTICE};
 });
}
