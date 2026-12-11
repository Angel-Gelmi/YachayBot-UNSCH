// Reclassify only this increment's explicitly assistant-attributed reviews.
// Preserve existing FUT bachiller publication and all unrelated reviews.
import fs from 'node:fs/promises';
import {initDatabase,prisma,closeDatabase} from '../server/db/prisma.js';
await initDatabase();try{
 const records=await prisma.$transaction(async tx=>{
  const pages=await tx.documentPage.findMany({where:{generation:{version:{document:{stableKey:{in:['unsch-fut-titulo','unsch-calendario-presencial-2026-ii']}}}}},include:{generation:{include:{version:true}}}}),changed=[];
  for(const p of pages){
   if(!p.reviewedAt)continue;
   const eligible=p.reviewReason?.startsWith('Cotejo visual por asistente')||p.reviewReason?.startsWith('Revisión humana pendiente: fila exoneración')||p.generation.versionId==='37f5c31e-ca74-4195-8da0-496b717bc01b'&&p.reviewReason?.startsWith('La página lleva EJEMPLO - NO PRESENTAR');
   if(!eligible)throw new Error('Revisión ajena a este incremento; no se reclasifica automáticamente.');
   if(await tx.documentPublication.count({where:{generationId:p.generationId}}))throw new Error('No se modifica una publicación.');
   await tx.documentPage.update({where:{id:p.id},data:{reviewStatus:'PENDING',reviewedAt:null,reviewedBy:null,reviewReason:'PROPUESTA DEL ASISTENTE — pendiente de revisión humana. '+p.reviewReason,revision:{increment:1}}});
   await tx.auditLog.create({data:{userId:null,action:'ASSISTANT_REVIEW_RECLASSIFIED',module:'DOCUMENTS',entityId:p.id,metadata:{previousStatus:p.reviewStatus,previousReviewedBy:p.reviewedBy,previousReviewedAt:p.reviewedAt?.toISOString(),reason:'El cotejo del asistente no acredita revisión humana. Se preserva el texto propuesto, sin aprobar ni publicar.',humanReview:false}}});changed.push({versionId:p.generation.versionId,page:p.physicalPage,reviewStatus:'PENDING',humanReview:false});
  }return changed;
 });
 await fs.writeFile('evidence/second-increment/proposals-reclassified.json',JSON.stringify({at:new Date(),records},null,2));console.log(JSON.stringify({reclassified:records.length}));
}finally{await closeDatabase();}
