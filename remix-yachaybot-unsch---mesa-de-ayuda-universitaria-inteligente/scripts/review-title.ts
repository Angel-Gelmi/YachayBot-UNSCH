// Cotejo visual realizado sobre las imágenes fut-titulo-1.png y fut-titulo-2.png.
import fs from 'node:fs/promises';
import {initDatabase,prisma,closeDatabase} from '../server/db/prisma.js';
import {proposeCorrection} from '../server/documents/proposal.js';
import {originalIntact} from '../server/documents/storage.js';
await initDatabase();try{
 const v=await prisma.documentVersion.findFirstOrThrow({where:{document:{stableKey:'unsch-fut-titulo'}},include:{originalBlob:true,generations:{orderBy:{sequence:'desc'},take:1,include:{pages:{orderBy:{physicalPage:'asc'}}}}}});
 if(v.originalBlob?.sha256!=='277b92f06adc8892293939e58ba260f151f7aeed6360673c947d76b9c4a60c1c'||!await originalIntact(v.originalBlob))throw new Error('Original diferente del cotejado.');
 const g=v.generations[0],records=[];
 for(const p of g.pages){if(p.reviewedAt)continue;records.push(await proposeCorrection(v.id,p.physicalPage,p.rawText,p.physicalPage===1?'Cotejo visual por asistente: formulario de título profesional y adjuntos 1–13; inciso 4 cuatro fotografías tamaño pasaporte. Texto digital contrastado con imagen íntegra. Falta validación documental de procedencia, ámbito y vigencia.':'La página lleva EJEMPLO - NO PRESENTAR y muestra datos ilustrativos de llenado; se excluye del índice para no convertir esos datos en requisitos.'));}
 await fs.writeFile('evidence/second-increment/title-review.json',JSON.stringify({at:new Date(),method:'Cotejo visual del asistente',published:false,humanReview:false,pages:records.map(p=>({page:p.physicalPage,status:p.reviewStatus,reason:p.reviewReason}))},null,2));console.log('Propuestas PENDING; ninguna revision humana registrada.');
}finally{await closeDatabase();}
