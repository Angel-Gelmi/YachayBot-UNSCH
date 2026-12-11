import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import { getDocument, OPS } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { prisma } from '../db/prisma.js';
import {ocrPage} from './ocr.js';
import { originalIntact } from '../documents/storage.js';
import {indexGeneration} from '../documents/index.js';
import {validateGeneration} from '../documents/automatic.js';
import {config} from '../config.js';
let running = false;
let automatic=false;
export function wakeWorker(){if(automatic)void processNext({enableOcr:true});}
export async function processNext(options:{enableOcr?:boolean;maxPages?:number}={}) {
  if (running) return false;
  running = true;
  const token = crypto.randomUUID();
  let job: any;let heartbeat:ReturnType<typeof setInterval>|undefined;const abort=new AbortController();
  try {
    const rows = await prisma.$transaction(async tx=>{
      await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(2026120831)');
      return tx.$queryRawUnsafe<any[]>(`
      UPDATE "ProcessingJob" SET status='PROCESSING', "leaseOwner"=$1,
      "leaseExpiresAt"=now()+interval '60 seconds', "heartbeatAt"=now(), attempt=attempt+1
      WHERE id=(SELECT j.id FROM "ProcessingJob" j JOIN "IndexGeneration" g ON g.id=j."generationId"
        WHERE (j.status='QUEUED' OR (j.status='PROCESSING' AND j."leaseExpiresAt"<now()))
        AND NOT EXISTS (SELECT 1 FROM "ProcessingJob" active WHERE active.status='PROCESSING' AND active."leaseExpiresAt">now())
        ORDER BY g."pagesTotal",j."createdAt" FOR UPDATE OF j SKIP LOCKED LIMIT 1) RETURNING *`, token);
    },{timeout:30000});
    job = rows[0]; if (!job) return false;
    const gen = await prisma.indexGeneration.findUniqueOrThrow({ where: {id:job.generationId}, include:{version:{include:{originalBlob:true}},pages:{orderBy:{physicalPage:'asc'}}} });
    if (!gen.version.originalBlob || !await originalIntact(gen.version.originalBlob)) throw new Error('STORAGE_MISSING: falta el original o su huella no coincide');
    const fenced=async(fn:(tx:any)=>Promise<void>)=>prisma.$transaction(async tx=>{
      const owned=await tx.processingJob.updateMany({where:{id:job.id,leaseOwner:token,status:'PROCESSING',leaseExpiresAt:{gt:new Date()}},data:{heartbeatAt:new Date(),leaseExpiresAt:new Date(Date.now()+60000)}});
      if(!owned.count)throw new Error('LEASE_LOST');await fn(tx);
    },{timeout:30000});
    heartbeat=setInterval(()=>{prisma.processingJob.updateMany({where:{id:job.id,leaseOwner:token,status:'PROCESSING',leaseExpiresAt:{gt:new Date()}},data:{heartbeatAt:new Date(),leaseExpiresAt:new Date(Date.now()+60000)}}).then(r=>{if(!r.count)abort.abort();}).catch(()=>abort.abort());},15000);
    if(job.stage==='VALIDATE'){
      await validateGeneration(gen.id,()=>fenced(async()=>{}));
      await fenced(tx=>tx.processingJob.update({where:{id:job.id},data:{status:'DONE',leaseOwner:null,leaseExpiresAt:null,error:null}}));return true;
    }
    if(job.stage==='INDEX'){
      await indexGeneration(gen.id,async tx=>{const owned=await tx.processingJob.updateMany({where:{id:job.id,leaseOwner:token,status:'PROCESSING',leaseExpiresAt:{gt:new Date()}},data:{heartbeatAt:new Date(),leaseExpiresAt:new Date(Date.now()+60000)}});if(!owned.count)throw new Error('LEASE_LOST');});
      await fenced(tx=>tx.processingJob.update({where:{id:job.id},data:{status:'DONE',leaseOwner:null,leaseExpiresAt:null,error:null}}));return true;
    }
    await fenced(tx=>tx.indexGeneration.update({where:{id:gen.id},data:{status:'PROCESSING'}}));
    const recognize=async(p:any)=>{
      await fenced(tx=>tx.documentPage.update({where:{id:p.id},data:{extractionStatus:'OCR_RUNNING',error:null}}));
      try {
        const result=await ocrPage(gen.version.originalBlob!.storageKey,p.physicalPage,gen.id,abort.signal);
        await fenced(async tx=>{const prior=await tx.documentPage.findUniqueOrThrow({where:{id:p.id}});await tx.documentPage.update({where:{id:p.id},data:{rawText:result.text,wordBoxes:result.boxes,structuredRows:{lines:result.lines,quality:result.quality,dpi:result.dpi,engine:result.engine,transform:result.transform,digitalText:prior.extractionMethod==='DIGITAL'?prior.rawText:(prior.structuredRows as any)?.digitalText||''},width:result.width,height:result.height,extractionMethod:'OCR',extractionStatus:'EXTRACTED',textHash:crypto.createHash('sha256').update(result.text).digest('hex'),reviewStatus:'PENDING',reviewReason:result.quality.reason,error:null}});});
      } catch(error:any){
        if(abort.signal.aborted||error.message.includes('LEASE_LOST'))throw error;
        await fenced(tx=>tx.documentPage.update({where:{id:p.id},data:{extractionStatus:'ERROR',extractionMethod:'OCR',error:error.message,reviewStatus:'PENDING'}}));
        if(error.message.includes('OCR_UNAVAILABLE'))throw error;
      }
    };
    const loading = getDocument({data:new Uint8Array(await fs.readFile(gen.version.originalBlob.storageKey)),useSystemFonts:true});
    const pdf = await loading.promise;let processed=0,paused=false;
    try {
      for (const p of gen.pages) {
        if(['DIGITAL_EXTRACTED','EXTRACTED'].includes(p.extractionStatus))continue;
        if(options.maxPages&&processed>=options.maxPages){paused=true;break;}
        if(abort.signal.aborted)throw new Error('LEASE_LOST');
        if(['OCR_REQUIRED','OCR_RUNNING'].includes(p.extractionStatus)||p.extractionStatus==='ERROR'&&p.extractionMethod==='OCR'){
          if(options.enableOcr){await recognize(p);processed++;}continue;
        }
        processed++;
        const page = await pdf.getPage(p.physicalPage);
        const viewport = page.getViewport({scale:1});
        const content = await page.getTextContent();
        const items = content.items.filter((i:any) => typeof i.str === 'string') as any[];
        let text = ''; let y: number|undefined;
        const boxes: any[] = [];
        for (const i of items) {
          if (y !== undefined && Math.abs(i.transform[5]-y)>3) text += '\n';
          else if (text && !text.endsWith('\n')) text += ' ';
          const start=text.length; text+=i.str;
          boxes.push({start,end:text.length,x:i.transform[4]/viewport.width,y:1-i.transform[5]/viewport.height,w:i.width/viewport.width,h:i.height/viewport.height});
          if(i.hasEOL)text+='\n';
          y=i.transform[5];
        }
        text=text.trim();
        const ops = await page.getOperatorList();
        // A page containing a large image plus a small digital heading remains OCR_REQUIRED.
        let largeImage=false; let matrix=[1,0,0,1,0,0]; const stack:number[][]=[];
        for(let n=0;n<ops.fnArray.length;n++){
          const op=ops.fnArray[n], args=ops.argsArray[n];
          if(op===OPS.save)stack.push([...matrix]);
          if(op===OPS.restore)matrix=stack.pop()||[1,0,0,1,0,0];
          if(op===OPS.transform){const[a,b,c,d,e,f]=matrix;const[g,h,i,j,k,l]=args;matrix=[a*g+c*h,b*g+d*h,a*i+c*j,b*i+d*j,a*k+c*l+e,b*k+d*l+f];}
          if([OPS.paintImageXObject,OPS.paintInlineImageXObject,OPS.paintImageMaskXObject].includes(op)){
            const area=Math.abs(matrix[0]*matrix[3]-matrix[1]*matrix[2]);
            if(area/(viewport.width*viewport.height)>0.25)largeImage=true;
          }
        }
        const needsOcr=text.replace(/\s/g,'').length<40 || largeImage;
        await prisma.$transaction(async tx=>{
          const fenced=await tx.processingJob.updateMany({where:{id:job.id,leaseOwner:token,status:'PROCESSING',leaseExpiresAt:{gt:new Date()}},data:{heartbeatAt:new Date(),leaseExpiresAt:new Date(Date.now()+60000)}});
          if(!fenced.count)throw new Error('LEASE_LOST');
          await tx.documentPage.update({where:{id:p.id},data:{rawText:text,wordBoxes:boxes,width:viewport.width,height:viewport.height,rotation:viewport.rotation,textHash:crypto.createHash('sha256').update(text).digest('hex'),extractionMethod:'DIGITAL',extractionStatus:needsOcr?'OCR_REQUIRED':'DIGITAL_EXTRACTED',error:needsOcr?'Reconocimiento de texto pendiente; no publicable.':null}});
        },{timeout:30000});
        page.cleanup();
        if(needsOcr&&options.enableOcr)await recognize(p);
      }
      await fenced(async tx=>{
        const failed=await tx.documentPage.count({where:{generationId:gen.id,extractionStatus:'ERROR'}});
        await tx.processingJob.update({where:{id:job.id},data:{stage:!paused&&config.automaticValidation?'VALIDATE':'EXTRACT',status:paused||config.automaticValidation?'QUEUED':failed?'ERROR':'DONE',leaseOwner:null,leaseExpiresAt:null,error:failed?'Hay páginas fallidas. Abra el filtro Fallidas y reintente.':null}});
        await tx.indexGeneration.update({where:{id:gen.id},data:{status:paused?'QUEUED':failed?'ERROR':'NEEDS_REVIEW'}});
      });
    } finally { await loading.destroy(); }

    return true;
  } catch(error:any) {
    if(job){
      await prisma.$transaction(async tx=>{const owned=await tx.processingJob.updateMany({where:{id:job.id,leaseOwner:token,leaseExpiresAt:{gt:new Date()}},data:{status:'ERROR',error:error.message.slice(0,1000),leaseOwner:null}});if(owned.count){await tx.indexGeneration.update({where:{id:job.generationId},data:{status:'ERROR'}});if(job.stage==='VALIDATE')await tx.$executeRawUnsafe('UPDATE "AutomaticEdition" SET status=\'ERROR\',error=$2 WHERE "generationId"=$1 AND status<>\'READY\'',job.generationId,error.message.slice(0,1000));}});
    }
    console.error('[Procesamiento]',error.message); return false;
  } finally {if(heartbeat)clearInterval(heartbeat);abort.abort();running=false;}
}
export function startWorker() {
  automatic=true;const timer=setInterval(wakeWorker,2000);wakeWorker();return()=>{automatic=false;clearInterval(timer);};
}

