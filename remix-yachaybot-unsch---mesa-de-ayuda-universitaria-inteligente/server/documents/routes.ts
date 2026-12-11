import {acceptSourceException,sourceAccepted} from './source-exception.js';
import {reprocess} from './reprocess.js';
import {publicationRequestSchema} from '../validation/schemas.js';
import { Router } from 'express';
import multer from 'multer';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { prisma } from '../db/prisma.js';
import { config } from '../config.js';
import { requireAuth, requireRole, canReadConversation, type AuthenticatedRequest } from '../auth/middleware.js';
import { DomainError, ensure } from './errors.js';
import { createBatch, receiveFile } from './receive.js';
import { reviewMetadata, reviewPage } from './review.js';
import { publish, withdraw, applicable } from './publication.js';
import { originalIntact } from './storage.js';
import { processNext, wakeWorker } from '../jobs/worker.js';
import {prepareReviewed} from './prepare-reviewed.js';
import {automaticSummary} from './automatic.js';
export const documentRouter=Router();
const tempDir=path.join(config.uploadDir,'.incoming');fs.mkdirSync(tempDir,{recursive:true});
const upload=multer({dest:tempDir,limits:{fileSize:67108864,files:1,fields:20,fieldSize:65536}});
const handle=(fn:any)=>(req:any,res:any,next:any)=>Promise.resolve(fn(req,res)).catch(next);
const ok=(res:any,data:any,status=200)=>res.status(status).json({success:true,data});
const admin=[requireAuth,requireRole('ADMIN')];
export async function versionDto(v:any){
 const g=v.generations?.[0], pages=g?.pages||[];
 const digitalCount=g?(await prisma.$queryRawUnsafe<{count:bigint}[]>(`SELECT count(*) FROM "DocumentPage" WHERE "generationId"=$1 AND length(CASE WHEN "extractionMethod"='DIGITAL' THEN "rawText" ELSE coalesce("structuredRows"->>'digitalText','') END)>=40`,g.id))[0].count:0;
 const pending=pages.filter((p:any)=>p.reviewStatus==='PENDING');const failed=pages.filter((p:any)=>p.extractionStatus==='ERROR');
 const originalSaved=Boolean(v.originalBlob&&await originalIntact(v.originalBlob));
 const automatic=await automaticSummary(v.id);
 const availableForChat=originalSaved&&v.document?.corpusKind===config.corpusKind&&(((automatic?.status==='READY'||automatic?.status==='VALIDATING'&&automatic.completedAt)&&automatic.available>0&&!['WITHDRAWN','SUPERSEDED'].includes(v.publicationStatus))||v.publicationStatus==='PUBLISHED'&&applicable(v)&&v.publications?.some((p:any)=>p.generation?.status==='READY'&&p.generation?.embeddingIdentity===config.embeddingIdentity));
 return {sourceWarning:automatic?.provenance?.acceptedByAdmin?automatic.provenance.notice:null,corpusKind:v.document?.corpusKind,demoLabel:v.document?.corpusKind==='TEST'?'DEMOSTRACIÓN: información ficticia, sin validez institucional':null,id:v.id,documentId:v.documentId,title:v.document?.title,version:v.version,sourceUrl:automatic?.provenance?.sourceUrl||v.sourceUrl,scope:v.scope,validityBasis:v.validityBasis,
 effectiveFrom:v.effectiveFrom,effectiveUntil:v.effectiveUntil,provenanceStatus:v.provenanceStatus,publicationStatus:v.publicationStatus,revision:v.revision,automatic,automaticEnabled:config.automaticValidation,
 publicationGenerationId:v.publications?.[0]?.generationId,blockingReasons:automatic?[...(!originalSaved?['Original ausente o huella incorrecta']:[]),...(!sourceAccepted(automatic.provenance,v.originalBlob?.sha256)?[automatic.error||'Procedencia oficial no comprobada']:[]),...(!availableForChat?['Sin pasajes habilitados todav\u00eda']:[])]:[...(!originalSaved?['Original ausente o huella incorrecta']:[]),...(v.provenanceStatus!=='VERIFIED'?['Procedencia, ámbito y vigencia pendientes de validación']:[]),...(!applicable(v)&&v.provenanceStatus==='VERIFIED'?['Vigencia o ámbito no aplicables']:[]),...(pending.length?[pending.length+' páginas pendientes de revisión']:[]),...(failed.length?[failed.length+' páginas fallidas']:[]),...(g?.status!=='READY'?['Índice candidato aún no preparado']:[])],uploadedAt:v.createdAt,uploadedBy:v.uploadedById,originalSaved,availableForChat:Boolean(availableForChat),originalUrl:'/api/document-versions/'+v.id+'/original',
 sha256:v.originalBlob?.sha256,byteLength:v.originalBlob?.byteLength,pageCount:v.pageCount,
 generation:g?{id:g.id,status:g.status,stage:g.jobs?.[0]?.stage,jobStatus:g.jobs?.[0]?.status,pagesTotal:g.pagesTotal,extracted:pages.filter((p:any)=>['DIGITAL_EXTRACTED','EXTRACTED'].includes(p.extractionStatus)).length,digital:Number(digitalCount),ocrExtracted:pages.filter((p:any)=>p.extractionStatus==='EXTRACTED').length,failed:failed.length,running:pages.filter((p:any)=>p.extractionStatus==='OCR_RUNNING').map((p:any)=>p.physicalPage),pendingReview:pending.map((p:any)=>({page:p.physicalPage,reason:p.error||p.reviewReason||'Cotejo del texto contra original pendiente',originalUrl:'/api/document-versions/'+v.id+'/original#page='+p.physicalPage})),reviewed:pages.filter((p:any)=>p.reviewStatus!=='PENDING').length,ocrPending:pages.filter((p:any)=>p.extractionStatus==='OCR_REQUIRED').length,error:g.jobs?.[0]?.error}:null};
}
const pageSummary={id:true,physicalPage:true,extractionStatus:true,extractionMethod:true,reviewStatus:true,reviewReason:true,error:true,revision:true,reviewedAt:true} as const;
export const versionInclude={document:true,originalBlob:true,publications:{include:{generation:true}},generations:{orderBy:{sequence:'desc' as const},take:1,include:{pages:{orderBy:{physicalPage:'asc' as const},select:pageSummary},jobs:true}}};
async function readableVersion(req:any,id:string){
 const v=await prisma.documentVersion.findUnique({where:{id},include:versionInclude});
 ensure(v&&v.document.corpusKind===config.corpusKind,'NOT_FOUND','Versión no encontrada.',404);
 if(req.user.role==='ADMIN')return v;
 const auto=await automaticSummary(v.id);
 const current=v.publicationStatus==='PUBLISHED'&&applicable(v)&&v.publications.length>0||(auto?.status==='READY'||auto?.status==='VALIDATING'&&auto.completedAt)&&auto.available>0&&!['WITHDRAWN','SUPERSEDED'].includes(v.publicationStatus);
 const history=await prisma.answerCitation.findMany({where:{documentVersionId:id},select:{message:{select:{conversationId:true}}}});
 const historic=(await Promise.all(history.map(c=>canReadConversation(req.user,c.message.conversationId)))).some(Boolean);
 ensure(current||historic,'NOT_FOUND','Versión no encontrada.',404);
 return v;
}
documentRouter.get('/admin/documents',...admin,handle(async(req:any,res:any)=>{
 const skip=Math.max(0,Number(req.query.offset)||0),take=Math.min(100,Number(req.query.limit)||50);
 const docs=await prisma.document.findMany({where:{corpusKind:config.corpusKind},orderBy:{createdAt:'asc'},skip,take,include:{versions:{orderBy:{createdAt:'desc'},include:versionInclude}}});
 ok(res,await Promise.all(docs.map(async d=>({...d,versions:await Promise.all(d.versions.map(versionDto))}))));
}));
documentRouter.post('/admin/document-upload-batches',...admin,handle(async(req:any,res:any)=>{
 ensure(!('corpus' in req.body||'corpusKind' in req.body||'installationMode' in req.body),'INVALID_INPUT','El corpus se fija en el servidor.');
 ok(res,await createBatch(req.user.id,req.body.items),201);
}));
documentRouter.get('/admin/document-upload-batches/:id',...admin,handle(async(req:any,res:any)=>{
 const batch=await prisma.uploadBatch.findUnique({where:{id:req.params.id},include:{items:{orderBy:{clientItemId:'asc'}}}});
 ensure(batch,'NOT_FOUND','Lote no encontrado.',404);ok(res,batch);
}));
documentRouter.post('/admin/document-upload-items/:itemId/file',...admin,handle(async(req:any,res:any)=>{
 const item=await prisma.uploadItem.findUnique({where:{id:req.params.itemId}});
 ensure(item&&item.actorId===req.user.id,'NOT_FOUND','Archivo no encontrado.',404);
 ensure(Number(req.headers['content-length']||0)<=68157440,'REQUEST_TOO_LARGE','La petición supera 65 MiB.',413);
 if(!['RECEIVED','DUPLICATE'].includes(item.status))await prisma.uploadItem.update({where:{id:item.id},data:{status:'UPLOADING',errorCode:null,errorDetail:null}});
 req.once('aborted',()=>{prisma.uploadItem.updateMany({where:{id:item.id,status:'UPLOADING'},data:{status:'INTERRUPTED',errorCode:'TRANSFER_INTERRUPTED',errorDetail:'Transferencia interrumpida. Seleccione el archivo y reintente.'}}).catch(()=>{});});
 await new Promise<void>((resolve,reject)=>upload.single('file')(req,res,error=>error?reject(error):resolve())).catch(async(error:any)=>{
   await prisma.uploadItem.updateMany({where:{id:item.id,status:'UPLOADING'},data:{status:'REJECTED',errorCode:error.code,errorDetail:error.code==='LIMIT_FILE_SIZE'?'El archivo supera 64 MiB.':'Transferencia inválida.'}});
   throw new DomainError(error.code,error.code==='LIMIT_FILE_SIZE'?'El archivo supera 64 MiB.':'Transferencia inválida.',error.code==='LIMIT_FILE_SIZE'?413:422);
 });
 if(!req.file){await prisma.uploadItem.updateMany({where:{id:item.id,status:'UPLOADING'},data:{status:'REJECTED',errorCode:'FILE_REQUIRED',errorDetail:'Seleccione un PDF.'}});throw new DomainError('FILE_REQUIRED','Seleccione un PDF.',422);}
 try{const result=await receiveFile(item.id,req.file.path,req.user.id,req.headers['idempotency-key']);ok(res,result,result.duplicate?200:201);wakeWorker();}
 finally{await fsp.unlink(req.file.path).catch(()=>{});}
}));
documentRouter.get('/admin/document-versions/:id',...admin,handle(async(req:any,res:any)=>{
 const v=await prisma.documentVersion.findUniqueOrThrow({where:{id:req.params.id},include:versionInclude});ok(res,await versionDto(v));
}));
documentRouter.get('/admin/document-versions/:id/pages',...admin,handle(async(req:any,res:any)=>{
 const gen=await prisma.indexGeneration.findFirstOrThrow({where:{versionId:req.params.id},orderBy:{sequence:'desc'},include:{pages:{orderBy:{physicalPage:'asc'},...(req.query.summary==='true'?{select:pageSummary}:{})}}});ok(res,gen.pages);
}));
documentRouter.get('/admin/document-versions/:id/pages/:page',...admin,handle(async(req:any,res:any)=>{
 const p=await prisma.documentPage.findFirstOrThrow({where:{physicalPage:Number(req.params.page),generation:{id:String(req.query.generationId),versionId:req.params.id}}});ok(res,p);
}));
documentRouter.patch('/admin/document-versions/:id/metadata',...admin,handle(async(req:any,res:any)=>{const result=await reviewMetadata(req.params.id,req.user.id,req.body);await prepareReviewed(req.params.id);ok(res,result);wakeWorker();}));
documentRouter.post('/admin/document-versions/:id/pages/:page/review',...admin,handle(async(req:any,res:any)=>{const result=await reviewPage(req.params.id,Number(req.params.page),req.user.id,req.body);await prepareReviewed(req.params.id);ok(res,result);wakeWorker();}));
documentRouter.post('/admin/document-versions/:id/index',...admin,handle(async(req:any,res:any)=>{
 const g=await prisma.indexGeneration.findFirstOrThrow({where:{id:req.body.generationId,versionId:req.params.id}});
 ensure(await prepareReviewed(req.params.id),'REVIEW_REQUIRED','Complete la revisión de todas las páginas, procedencia, ámbito y vigencia.');ok(res,{generationId:g.id,status:'INDEXING'},202);wakeWorker();
}));
documentRouter.post('/admin/document-versions/:id/reprocess',...admin,handle(async(req:any,res:any)=>{
 const result=await reprocess(req.params.id,req.user.id);void processNext({enableOcr:true});ok(res,result,202);
}));

documentRouter.post('/admin/document-versions/:id/pages/:page/retry',...admin,handle(async(req:any,res:any)=>{
 const result=await reprocess(req.params.id,req.user.id,Number(req.params.page));void processNext({enableOcr:true});ok(res,result,202);
}));
documentRouter.post('/admin/document-versions/:id/publish',...admin,handle(async(req:any,res:any)=>{
 const body=publicationRequestSchema.parse(req.body);
 ok(res,await publish(req.params.id,req.user.id,body));
}));
documentRouter.post('/admin/document-versions/:id/source-exception',...admin,handle(async(req:any,res:any)=>{ok(res,await acceptSourceException(req.params.id,req.user.id,req.body));wakeWorker();}));

documentRouter.post('/admin/document-versions/:id/withdraw',...admin,handle(async(req:any,res:any)=>{
 await withdraw(req.params.id,req.user.id,req.body.expectedRevision,req.body.reason);ok(res,{withdrawn:true});
}));
documentRouter.get('/document-versions/:id',requireAuth,handle(async(req:any,res:any)=>ok(res,await versionDto(await readableVersion(req,req.params.id)))));
documentRouter.get('/document-versions/:id/original',requireAuth,handle(async(req:any,res:any)=>{
 const v=await readableVersion(req,req.params.id);ensure(v.originalBlob&&await originalIntact(v.originalBlob),'STORAGE_MISSING','Original no disponible; solicite restauración a Administración.',503);
 res.set({'Content-Type':'application/pdf','Content-Disposition':'inline; filename="documento.pdf"','ETag':'"'+v.originalBlob.sha256+'"','Cache-Control':'private, no-cache'});
 res.sendFile(v.originalBlob.storageKey);
}));
documentRouter.get('/citations/:id',requireAuth,handle(async(req:any,res:any)=>{
 const c=await prisma.answerCitation.findFirst({where:{id:req.params.id},include:{message:true,documentVersion:{include:{document:true}}}});
 ensure(c&&await canReadConversation(req.user,c.message.conversationId)&&c.documentVersion.document.corpusKind===config.corpusKind,'NOT_FOUND','Cita no encontrada.',404);
 const page=c.pageId?await prisma.documentPage.findUnique({where:{id:c.pageId},select:{printedLabel:true,wordBoxes:true,rawText:true,extractionMethod:true}}):null;
 const offset=page?.rawText.indexOf(c.excerpt)??-1;
 const validation=(await prisma.$queryRawUnsafe<any[]>('SELECT boxes,status,method FROM "PassageValidation" WHERE "chunkId"=$1',c.documentChunkId))[0];
 const highlightBoxes=validation?.boxes?.length?validation.boxes:page?.extractionMethod==='OCR'&&offset>=0&&Array.isArray(page.wordBoxes)?page.wordBoxes.filter((b:any)=>b.end>offset&&b.start<offset+c.excerpt.length):[];
 const {message,documentVersion,...citation}=c;
 const latestEdition=(await prisma.$queryRawUnsafe<any[]>('SELECT a."versionId" FROM "AutomaticEdition" a JOIN "DocumentVersion" v ON v.id=a."versionId" WHERE v."documentId"=$1 AND (a.status=\'READY\' OR a.status=\'VALIDATING\' AND a."completedAt" IS NOT NULL) ORDER BY v."createdAt" DESC,a."createdAt" DESC LIMIT 1',documentVersion.documentId))[0];
 const historical=['WITHDRAWN','SUPERSEDED'].includes(documentVersion.publicationStatus)||documentVersion.publicationStatus!=='PUBLISHED'&&Boolean(latestEdition&&latestEdition.versionId!==c.documentVersionId);
 const edition=await automaticSummary(c.documentVersionId);
 ok(res,{...citation,sourceWarning:edition?.provenance?.acceptedByAdmin?edition.provenance.notice:null,corpusKind:documentVersion.document.corpusKind,demoLabel:documentVersion.document.corpusKind==='TEST'?'DEMOSTRACIÓN: información ficticia, sin validez institucional':null,versionId:c.documentVersionId,physicalPage:c.pageStart,pageCount:documentVersion.pageCount,printedLabel:page?.printedLabel,highlightBoxes,quote:c.excerpt,section:c.sectionTitle,title:c.titleSnapshot,version:c.versionSnapshot,sourceUrl:c.sourceUrlSnapshot,historical,originalUrl:'/api/document-versions/'+c.documentVersionId+'/original'});
}));
// Compatibility alias: the same PDF reception service, never the old text-only ingester.
documentRouter.post('/admin/documents/:id/versions',...admin,handle(async(req:any,res:any)=>{
 await new Promise<void>((resolve,reject)=>upload.single('file')(req,res,e=>e?reject(e):resolve()));
 ensure(req.file,'FILE_REQUIRED','Seleccione un PDF.');
 try{
  const document=await prisma.document.findUniqueOrThrow({where:{id:req.params.id}});
  const batch=await createBatch(req.user.id,[{fileName:req.file.originalname,byteLength:req.file.size,title:document.title,documentId:document.id,action:'NEW_VERSION',versionLabel:req.body.versionLabel||req.body.version,sourceUrl:req.body.sourceUrl,scope:req.body.scope}]);
  const received=await receiveFile(batch.items[0].id,req.file.path,req.user.id);ok(res,{...received,batchId:batch.id},received.duplicate?200:201);
 }finally{await fsp.unlink(req.file.path).catch(()=>{});}
}));
// Obsolete text-only ingestion and state shortcuts cannot bypass review.
documentRouter.all(['/admin/documents','/admin/documents/:id/versions','/admin/documents/versions/:id/status','/admin/document-versions/:id/status','/admin/document-versions/:id/process'],...admin,(_req,res)=>ok(res,{message:'Use Subir PDF y la preparación de versión.'},405));
documentRouter.use((error:any,_req:any,res:any,_next:any)=>{
 const status=error.status||(error.code==='LIMIT_FILE_SIZE'?413:0)||(['P2025'].includes(error.code)?404:error.name==='ZodError'?422:500);
 res.status(status).json({success:false,error:{code:error.code||'DOCUMENT_ERROR',message:status===500?'No se pudo completar la operación documental.':error.message,retryable:status>=500}});
});

