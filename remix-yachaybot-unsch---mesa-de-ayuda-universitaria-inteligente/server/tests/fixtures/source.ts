import path from 'node:path';
import {prisma} from '../../db/prisma.js';
import {config} from '../../config.js';
import {createBatch,receiveFile} from '../../documents/receive.js';
import {processNext} from '../../jobs/worker.js';
import {reviewMetadata,reviewPage} from '../../documents/review.js';
import {indexGeneration} from '../../documents/index.js';
import {publish} from '../../documents/publication.js';
export async function preparedFut(actorId:string,published=true){
 const batch=await createBatch(actorId,[{fileName:'fut-bachiller.pdf',title:'FUT de bachiller',scope:'BACHILLER',sourceUrl:'https://enlinea.unsch.edu.pe/wp-content/uploads/2026/11/FUT-OK-BACHILLER-19112026.pdf'}]);
 const r=await receiveFile(batch.items[0].id,path.join(config.officialSourcesDir,'fut-bachiller.pdf'),actorId);
 await processNext();
 let v=await prisma.documentVersion.findUniqueOrThrow({where:{id:r.versionId},include:{generations:{include:{pages:true}}}});
 const gen=v.generations[0];
 await reviewMetadata(v.id,actorId,{expectedRevision:v.revision,sourceUrl:v.sourceUrl,scope:'BACHILLER',effectiveFrom:'2026-12-08',validityBasis:'Aceptación aislada: fuente oficial cotejada por SHA-256 el 2026-12-08; aplicable al formulario de bachiller. No se deduce una fecha normativa de la descarga.',confirmProvenance:true});
 for(const p of gen.pages)await reviewPage(v.id,p.physicalPage,actorId,{generationId:gen.id,expectedRevision:p.revision,decision:p.physicalPage===1?'APPROVE':'NON_SUBSTANTIVE',reason:p.physicalPage===1?'Cotejado contra el original, inciso d.':'Ejemplo de llenado, no presentar; evita indexar datos ilustrativos.'});
 await indexGeneration(gen.id);
 if(published)await publish(v.id,actorId,{generationId:gen.id,expectedRevision:1,idempotencyKey:'publication-'+v.id});
 return prisma.documentVersion.findUniqueOrThrow({where:{id:v.id},include:{generations:{include:{pages:true}},originalBlob:true}});
}
