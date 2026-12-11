import crypto from 'node:crypto';
import { prisma } from '../db/prisma.js';
import { ensure } from './errors.js';
import { embed } from '../rag/embeddings.js';
import { config } from '../config.js';
export function splitPage(text:string) {
  // An article introduces the following enumeration; separating its header loses
  // the relationship between the requested requirements and their actual items.
  const articles=[...text.matchAll(/(?:^|\n)\s*Art[ií]culo\s+(\d+)[.º°\s]/gmi)];
  if(articles.length)return articles.map((m,i)=>{const start=m.index!+m[0].length-m[0].trimStart().length,end=i+1<articles.length?articles[i+1].index!:text.length;const raw=text.slice(start,end);return {content:raw.trim(),start,end:start+raw.trimEnd().length,section:'Artículo '+m[1]};}).filter(c=>c.content.length>10);
  const chunks:{content:string;start:number;end:number;section:string}[]=[];
  const pattern=/(?:^|\n)\s*([a-z])\s*[).]\s+/gmi;
  const markers=[...text.matchAll(pattern)];
  if(markers.length){
    for(let n=0;n<markers.length;n++){
      const start=markers[n].index!;const end=n+1<markers.length?markers[n+1].index!:text.length;
      chunks.push({content:text.slice(start,end).trim(),start,end,section:'Inciso '+markers[n][1].toLowerCase()});
    }
    if(markers[0].index!>0)chunks.unshift({content:text.slice(0,markers[0].index).trim(),start:0,end:markers[0].index!,section:'Encabezado'});
  }else{
    // A reviewed paragraph/table block is indivisible. The reviewer preserves a
    // header with its rows by separating blocks with blank lines, not fixed widths.
    const blocks=[...text.matchAll(/[^\n](?:[^\n]|\n(?!\s*\n))*/g)];
    let start=0,end=0;
    for(const block of blocks){
      const nextEnd=block.index!+block[0].length;
      if(end>start&&nextEnd-start>1000){chunks.push({content:text.slice(start,end),start,end,section:'Texto de la página'});start=block.index!;}
      end=nextEnd;
    }
    if(end>start)chunks.push({content:text.slice(start,end),start,end,section:'Texto de la página'});
  }
  return chunks.map(c=>{const raw=text.slice(c.start,c.end),leading=raw.length-raw.trimStart().length;return {...c,content:raw.trim(),start:c.start+leading,end:c.start+leading+raw.trim().length};}).filter(c=>c.content.length>10);
}
export async function indexGeneration(generationId:string,fence?:(tx:any)=>Promise<void>) {
 const identity=await prisma.indexGeneration.findUniqueOrThrow({where:{id:generationId},select:{versionId:true}});
 const locked=async<T>(fn:(tx:any)=>Promise<T>):Promise<T>=>prisma.$transaction(async tx=>{
  if(fence)await fence(tx);
  await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))','document-version:'+identity.versionId);
  return fn(tx);
 },{timeout:30000});
 const gen=await locked(async tx=>{
  const g=await tx.indexGeneration.findUniqueOrThrow({where:{id:generationId},include:{pages:{orderBy:{physicalPage:'asc'}},version:true}});
  if(g.status==='READY')return g;
  ensure(['NEEDS_REVIEW','ERROR',...(fence?['INDEXING']:[])].includes(g.status),'INDEX_STATE','La generación no admite indexación.',409);
  ensure(g.pages.length===g.pagesTotal&&g.pages.every((p:any)=>['APPROVED','NON_SUBSTANTIVE_WITH_REASON'].includes(p.reviewStatus)),'PAGES_PENDING','Revise todas las páginas antes de indexar.');
  ensure(['DRAFT','PUBLISHED'].includes(g.version.publicationStatus),'IMMUTABLE_GENERATION','La generación publicada es inmutable.',409);
  ensure(!await tx.documentPublication.count({where:{generationId}})&&!await tx.answerCitation.count({where:{generationId}}),'IMMUTABLE_GENERATION','Una generación citada no se puede modificar.',409);
  await tx.indexGeneration.update({where:{id:generationId},data:{status:'INDEXING'}});return g;
 });
 if(gen.status==='READY')return;
 try{
  const candidates=gen.pages.filter((p:any)=>p.reviewStatus==='APPROVED').flatMap((p:any)=>splitPage(p.reviewedText||p.rawText).map(c=>({...c,page:p})));
  ensure(candidates.length,'EMPTY_INDEX','No hay fragmentos sustantivos aprobados.');
  for(let i=0;i<candidates.length;i++){
   const c=candidates[i];
   // A checkpoint is reusable only with the same page, offsets, text and model.
   const cached=await prisma.$queryRawUnsafe<any[]>('SELECT id FROM "DocumentChunk" WHERE "generationId"=$1 AND "chunkIndex"=$2 AND "pageId"=$3 AND content=$4 AND "startOffset"=$5 AND "endOffset"=$6 AND "embeddingIdentity"=$7 AND embedding IS NOT NULL',generationId,i,c.page.id,c.content,c.start,c.end,config.embeddingIdentity);
   if(cached.length)continue;
   const embedding=await embed(c.content);
   await locked(async tx=>{
    const current=await tx.documentVersion.findUniqueOrThrow({where:{id:gen.versionId}});ensure(current.revision===gen.version.revision,'STALE_REVISION','La revisión cambió durante preparación.',409);
    await tx.documentChunk.deleteMany({where:{generationId,chunkIndex:i}});
    const saved=await tx.documentChunk.create({data:{documentVersionId:gen.versionId,generationId,pageId:c.page.id,chunkIndex:i,content:c.content,pageStart:c.page.physicalPage,pageEnd:c.page.physicalPage,startOffset:c.start,endOffset:c.end,sectionTitle:c.section,embeddingIdentity:config.embeddingIdentity}});
    await tx.$executeRawUnsafe('UPDATE "DocumentChunk" SET embedding=$1::vector WHERE id=$2','['+embedding.join(',')+']',saved.id);
   });
  }
  await locked(async tx=>{
   const current=await tx.documentVersion.findUniqueOrThrow({where:{id:gen.versionId}});ensure(current.revision===gen.version.revision,'STALE_REVISION','La revisión cambió durante preparación.',409);
   await tx.documentChunk.deleteMany({where:{generationId,chunkIndex:{gte:candidates.length}}});
   await tx.indexGeneration.update({where:{id:generationId},data:{status:'READY',readyAt:new Date(),reviewedVersionRevision:gen.version.revision,textRevisionHash:crypto.createHash('sha256').update(candidates.map((c:any)=>c.content).join('\n')).digest('hex')}});
  });
 }catch(error){
  if(!fence)await prisma.indexGeneration.update({where:{id:generationId},data:{status:'ERROR'}});
  throw error;
 }
}
