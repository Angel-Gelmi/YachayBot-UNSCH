import {sourceAccepted} from '../documents/source-exception.js';
import { prisma } from '../db/prisma.js';
import { config } from '../config.js';
import { embed } from './embeddings.js';
import {academicSeries,matchesAcademicSeries} from './academic-series.js';
export function normalize(text:string){return text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
export function queryScope(query:string,requested?:string){
 if(requested)return requested;
 const q=normalize(query);
 if(q.includes('titulo profesional'))return 'TITULO_PROFESIONAL';
 if(q.includes('bachiller'))return 'BACHILLER';
 if(q.includes('calendario'))return 'PRESENCIAL_2026_II';
 return undefined;
}
export async function retrieve(query:string, options:{at?:Date;scope?:string;limit?:number}={}) {
 const at=options.at||new Date(),scope=queryScope(query,options.scope);
 const currentRule=/\b(hoy|vigente|actualmente|ahora)\b|regla.*aplica/.test(normalize(query));
 const publications:any[]=await prisma.documentPublication.findMany({where:{
   version:{publicationStatus:'PUBLISHED',provenanceStatus:'VERIFIED',document:{corpusKind:config.corpusKind},
     effectiveFrom:{lte:at},OR:[{effectiveUntil:null},{effectiveUntil:{gte:at}}],...(scope?{scope}:{scope:{not:'UNVERIFIED'}}),
     originalBlob:{integrityStatus:'OK'}},
   generation:{status:'READY',embeddingIdentity:config.embeddingIdentity,pages:{every:{reviewStatus:{in:['APPROVED','NON_SUBSTANTIVE_WITH_REASON']}}}}
 },include:{version:{include:{document:true,originalBlob:true}},generation:true}});
 const automaticIds:string[]=[];
 if(!currentRule){
  const editions=await prisma.$queryRawUnsafe<any[]>(`SELECT DISTINCT ON(v."documentId") a.* FROM "AutomaticEdition" a JOIN "DocumentVersion" v ON v.id=a."versionId" JOIN "Document" d ON d.id=v."documentId" WHERE (a.status='READY' OR a.status='VALIDATING' AND a."completedAt" IS NOT NULL) AND ((a.provenance->>'verified')='true' OR (a.provenance->>'acceptedByAdmin')='true') AND d."corpusKind"=$1 AND v."publicationStatus" NOT IN ('WITHDRAWN','SUPERSEDED') AND EXISTS(SELECT 1 FROM "PassageValidation" pv WHERE pv."generationId"=a."generationId" AND pv."chunkId" IS NOT NULL AND pv.status IN ('AUTO_VALIDATED','HUMAN_HISTORICAL')) ORDER BY v."documentId",v."createdAt" DESC,a."createdAt" DESC`,config.corpusKind);
  for(const a of editions){
   const version=await prisma.documentVersion.findUniqueOrThrow({where:{id:a.versionId},include:{document:true,originalBlob:true}});
   if(!sourceAccepted(a.provenance,version.originalBlob?.sha256))continue;
   version.sourceUrl=a.provenance.sourceUrl||version.sourceUrl;
   if(scope&&scope!==(a.provenance.scope||version.scope))continue;
   if(version.originalBlob?.integrityStatus!=='OK')continue;
   const q=normalize(query),title=normalize(version.document.title);
   const named=['tupa','estatuto','calendario'].find(n=>q.includes(n));if(named&&!title.includes(named))continue;
   automaticIds.push(a.generationId);
   for(let i=publications.length-1;i>=0;i--)if(publications[i].version.documentId===version.documentId&&publications[i].generationId!==a.generationId)publications.splice(i,1);
   if(!publications.some(p=>p.generationId===a.generationId))publications.push({id:'AUTO:'+a.generationId,generationId:a.generationId,versionId:a.versionId,revision:version.revision,version,automatic:true,editionOnly:true,sourceWarning:a.provenance.acceptedByAdmin?a.provenance.notice:null});
  }
 }
 // Explicit document names constrain the evidence set, not the answer text.
 const named=['tupa','estatuto','calendario'].find(n=>normalize(query).includes(n));
 if(named)for(let i=publications.length-1;i>=0;i--)if(!normalize(publications[i].version.document.title).includes(named))publications.splice(i,1);
 const intent=currentRule?'CURRENT_RULE':'DOCUMENT_EDITION';
 if(!publications.length)return {at,scope:scope||'GENERAL',publications:[],chunks:[] as any[],warnings:[] as any[],intent};
 const embedding=await embed(query,'query');
 const ids=publications.map(p=>p.generationId);
 const rows=await prisma.$queryRawUnsafe<any[]>(`
 SELECT c.*,(SELECT pv.status FROM "PassageValidation" pv WHERE pv."chunkId"=c.id) AS "validationStatus",1-(c.embedding <=> $1::vector) AS similarity
 FROM "DocumentChunk" c WHERE c."generationId"=ANY($2::text[])
 AND c."embeddingIdentity"=$3 AND c.embedding IS NOT NULL
 AND (NOT(c."generationId"=ANY($4::text[])) OR EXISTS(SELECT 1 FROM "PassageValidation" pv WHERE pv."chunkId"=c.id AND pv.status IN ('AUTO_VALIDATED','HUMAN_HISTORICAL')))
 ORDER BY c.embedding <=> $1::vector, c."pageStart",c."chunkIndex" LIMIT 45`,
 '['+embedding.join(',')+']',ids,config.embeddingIdentity,automaticIds);
 const requestedSeries=academicSeries(query);
 if(requestedSeries){
  const tables=await prisma.$queryRawUnsafe<any[]>(`SELECT c.*,pv.status AS "validationStatus",pv.evidence AS "validationEvidence",1.0 AS similarity FROM "DocumentChunk" c JOIN "PassageValidation" pv ON pv."chunkId"=c.id WHERE c."generationId"=ANY($1::text[]) AND c."embeddingIdentity"=$2 AND pv.status='AUTO_VALIDATED' AND pv.evidence->'tableCount'->>'series'=$3`,ids,config.embeddingIdentity,requestedSeries);
  for(const t of tables){const i=rows.findIndex(r=>r.id===t.id);if(i>=0)rows.splice(i,1);rows.unshift(t);}
 }
 const tokens=normalize(query).match(/[a-z]{4,}/g)||[];
 const stop=new Set(['cuantas','cuantos','cuanto','cuando','como','para','sobre','desde','tiene','pide','cual','cuales','documento','bachiller','estatuto','tupa','calendario','presencial','quien','indica','fecha','fechas','segun']);
 const important=tokens.filter(t=>!stop.has(t)).map(t=>t.startsWith('foto')?'fotograf':t);
 const article=normalize(query).match(/articulo\s+(\d+)/)?.[1];
 const articleMatch=(text:string)=>!article||new RegExp('art[ií]culo\\s+'+article+'[.\\sº°]','i').test(text);
 const chunks=rows.filter(row=>articleMatch(row.content)&&matchesAcademicSeries(query,row.content)).map(row=>{
   const publication=publications.find(p=>p.generationId===row.generationId)!;
   const lexical=important.length?important.filter(t=>normalize(row.content).includes(t.slice(0,6))).length/important.length:0;
   return {...row,score:row.validationEvidence?.tableCount?1:Number(row.similarity)*0.7+lexical*0.3,publication};
 }).sort((a,b)=>b.score-a.score||a.pageStart-b.pageStart).slice(0,options.limit||8);
 const doubts=await prisma.$queryRawUnsafe<any[]>('SELECT pv.*,v.version,d.title FROM "PassageValidation" pv JOIN "DocumentPage" p ON p.id=pv."pageId" JOIN "IndexGeneration" g ON g.id=p."generationId" JOIN "DocumentVersion" v ON v.id=g."versionId" JOIN "Document" d ON d.id=v."documentId" WHERE pv."generationId"=ANY($1::text[]) AND pv.status=\'DOUBTFUL\'',ids);
 const series=academicSeries(query);
 const warnings=doubts.filter(d=>articleMatch(d.content)&&matchesAcademicSeries(query,d.content)).map(d=>({...d,match:series?1:important.filter(t=>normalize(d.content).includes(t.slice(0,6))).length/Math.max(important.length,1)})).filter(d=>d.match>=.7&&important.length>=2).sort((a,b)=>b.match-a.match).slice(0,2);
 return {at,scope:scope||'GENERAL',publications,chunks,warnings,intent};
}
export interface RagSearchResult {chunk:any;score:number;vectorSimilarity:number;lexicalScore:number}
export class RagRepository {
 async searchSimilarChunks(queryOrOptions:any,limit=5,category?:string):Promise<RagSearchResult[]>{
   const query=typeof queryOrOptions==='string'?queryOrOptions:queryOrOptions.query;
   const r=await retrieve(query,{limit:queryOrOptions.limit||limit});
   return r.chunks.map(c=>({chunk:{...c,documentTitle:c.publication.version.document.title},score:c.score,vectorSimilarity:c.similarity,lexicalScore:0}));
 }
 async storeDocumentChunks(_chunks:any[]){throw new Error('La ingesta debe pasar por recepción, revisión e indexación de una generación candidata.');}
 async recordKnowledgeGap(question:string,category:string){
   await prisma.knowledgeGap.create({data:{normalizedQuestion:normalize(question),sampleQuestion:question,category,status:'OPEN'}});
 }
}
export const ragRepository=new RagRepository();

