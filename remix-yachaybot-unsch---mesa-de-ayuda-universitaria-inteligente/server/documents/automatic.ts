import fs from 'node:fs/promises';import path from 'node:path';import crypto from 'node:crypto';import {execFile} from 'node:child_process';
import os from 'node:os';
import {sourceAccepted} from './source-exception.js';
import {prisma} from '../db/prisma.js';import {config} from '../config.js';import {originalIntact} from './storage.js';import {embed} from '../rag/embeddings.js';import {splitPage} from './index.js';import {VALIDATOR_VERSION,compareReadings,canonical,ambiguousDate} from './passage-rules.js';
const hash=(s:string)=>crypto.createHash('sha256').update(s).digest('hex');
const run=(exe:string,args:string[])=>new Promise<string>((resolve,reject)=>execFile(exe,args,{windowsHide:true,encoding:'utf8',timeout:180000,maxBuffer:16*1024*1024,env:{...process.env,OMP_THREAD_LIMIT:'1',PYTHONIOENCODING:'utf-8'}},(e,out,err)=>e?reject(new Error((err||e.message).slice(0,700))):resolve(out)));
export async function automaticSummary(versionId:string){
 const editions=await prisma.$queryRawUnsafe<any[]>('SELECT * FROM "AutomaticEdition" WHERE "versionId"=$1 ORDER BY "createdAt" DESC',versionId);const edition=editions[0];if(!edition)return null;
 const rows=await prisma.$queryRawUnsafe<any[]>('SELECT id,"physicalPage",status,reason,section,method,"chunkId",left(content,300) AS preview FROM "PassageValidation" WHERE "generationId"=$1 ORDER BY "physicalPage","createdAt"',edition.generationId);
 return {...edition,methods:[...new Set(rows.map(r=>r.method))],available:rows.filter(r=>r.chunkId&&['AUTO_VALIDATED','HUMAN_HISTORICAL'].includes(r.status)).length,doubtful:rows.filter(r=>r.status==='DOUBTFUL').length,excluded:rows.filter(r=>r.status==='EXCLUDED').length,historical:rows.filter(r=>r.status==='HUMAN_HISTORICAL').length,passages:rows};
}
export async function queueAutomatic(){
 if(!config.automaticValidation)return;
 await prisma.$executeRawUnsafe(`UPDATE "AutomaticEdition" a SET error='Hay regiones con un fallo técnico de segunda lectura. Reintente la validación; los pasajes comprobados se conservan.' WHERE a.status='READY' AND a.error IS NULL AND EXISTS(SELECT 1 FROM "PassageValidation" p WHERE p."generationId"=a."generationId" AND p.status='DOUBTFUL' AND p.evidence ? 'error')`);
 await prisma.$executeRawUnsafe(`UPDATE "ProcessingJob" j SET stage='VALIDATE',status='QUEUED',error=NULL FROM "IndexGeneration" g JOIN "DocumentVersion" v ON v.id=g."versionId" JOIN "Document" d ON d.id=v."documentId"
 WHERE j."generationId"=g.id AND j.status IN ('DONE','ERROR') AND d."corpusKind"='OFFICIAL' AND v."publicationStatus" NOT IN ('WITHDRAWN','SUPERSEDED')
 AND NOT EXISTS (SELECT 1 FROM "AutomaticEdition" a WHERE a."generationId"=g.id) AND NOT EXISTS(SELECT 1 FROM "DocumentPage" p WHERE p."generationId"=g.id AND p."extractionStatus" IN ('PENDING','OCR_RUNNING','OCR_REQUIRED'))`);
}
async function officialProof(v:any){
 if(config.installationMode==='ISOLATED_TEST'&&config.corpusKind==='TEST'&&v.document.corpusKind==='TEST')return {verified:true,method:'isolated-test-fixture-sha256',sha256:v.originalBlob.sha256,sourceUrl:v.sourceUrl,scope:v.scope,editionOnly:true,test:true};
 const manifest=JSON.parse(await fs.readFile(config.manifestPath,'utf8'));
 const known=manifest.entries.find((e:any)=>e.sha256===v.originalBlob!.sha256);
 if(known)return {verified:true,method:'approved-official-inventory-sha256',sha256:known.sha256,sourceUrl:known.sourceUrl,scope:known.scopeHint,editionOnly:true};
 // Future uploads: a label or arbitrary URL is not proof. Fetch only institutional HTTPS originals.
 if(!v.sourceUrl)return {verified:false,reason:'Falta URL oficial para comprobar los bytes del original.'};
 let url=new URL(v.sourceUrl);const allowed=(u:URL)=>u.protocol==='https:'&&(u.hostname==='unsch.edu.pe'||u.hostname.endsWith('.unsch.edu.pe'))&&!u.username&&!u.password&&!u.port;
 if(!allowed(url))return {verified:false,reason:'La fuente debe ser HTTPS del dominio institucional UNSCH.'};
 for(let n=0;n<4;n++){
  const response=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(60000)});
  if(response.status>=300&&response.status<400){url=new URL(response.headers.get('location')||'',url);if(!allowed(url))throw new Error('Redirección fuera de UNSCH');continue;}
  if(!response.ok||!response.body)throw new Error('No se pudo comprobar la publicación oficial: HTTP '+response.status);
  if((response.headers.get('content-type')||'').includes('text/html'))return {verified:false,reason:'La URL abre una página web, no el PDF original. Copia el enlace directo de «Ver PDF» del documento.'};
  let size=0;const digest=crypto.createHash('sha256');for await(const bytes of response.body as any){size+=bytes.length;if(size>67108864)throw new Error('Fuente oficial excede 64 MiB');digest.update(bytes);}
  const actual=digest.digest('hex');return {verified:actual===v.originalBlob!.sha256,method:'official-https-sha256',sourceUrl:String(url),sha256:actual,checkedAt:new Date(),editionOnly:true,reason:actual===v.originalBlob!.sha256?null:'La descarga oficial no coincide con la huella del archivo recibido.'};
 }throw new Error('Demasiadas redirecciones de la fuente oficial');
}
type Candidate={content:string;context:string;section:string;boxes:any[];start:number;end:number;region?:any;forcedReason?:string};
function wordsText(words:any[]){return words.sort((a,b)=>a.start-b.start).map(w=>w.text).join(' ').trim();}
function bounding(words:any[]){const x=Math.min(...words.map(w=>w.x)),y=Math.min(...words.map(w=>w.y));return {x,y,w:Math.max(...words.map(w=>w.x+w.w))-x,h:Math.max(...words.map(w=>w.y+w.h))-y};}
function digitalCandidates(p:any,title:string):Candidate[]{
 // Include numeric enumerations and form labels. No question/answer dictionary.
 const text=p.rawText;const blocks=splitPage(text);if(!blocks.some(b=>b.section.startsWith('Inciso'))){
  const starts=[...text.matchAll(/(?:^|\n)\s*\d+\.\s+/g)].map(m=>m.index!);if(starts.length){blocks.length=0;const edges=[0,...starts,text.length];for(let i=0;i<edges.length-1;i++)blocks.push({content:text.slice(edges[i],edges[i+1]).trim(),start:edges[i],end:edges[i+1],section:i?'Numeral '+i:'Formulario y modalidades'});}
 }
 return blocks.filter(b=>b.content.length>15).map(b=>({...b,context:title,boxes:(p.wordBoxes||[]).filter((w:any)=>w.end>b.start&&w.start<b.end)}));
}
async function candidates(p:any,g:any,v:any):Promise<{candidates:Candidate[],image?:string,structure?:any,table?:boolean}>{
 if(p.extractionMethod==='DIGITAL')return {candidates:digitalCandidates(p,v.document.title)};
 const image=path.join(config.uploadDir,'.ocr',(p.structuredRows as any)?.imageGeneration||g.id,'page-'+String(p.physicalPage).padStart(3,'0')+'.png');
 const words=(p.wordBoxes||[]) as any[];
 if(!words.length)return {candidates:[{content:p.rawText||'(Sin texto extraído)',context:v.document.title,section:'Página',start:0,end:p.rawText.length,boxes:[],forcedReason:p.error||'No hay coordenadas verificables.'}]};
 try{await fs.access(image);}catch{await fs.mkdir(path.dirname(image),{recursive:true});await run(config.pdfToPpm,['-f',String(p.physicalPage),'-l',String(p.physicalPage),'-r','300','-singlefile','-png',v.originalBlob.storageKey,image.slice(0,-4)]);}
 const structure=JSON.parse(await run('python',['scripts/region-structure.py',image]));
 const table=/año\/mes|pago por derecho|denominación del procedimiento/i.test(p.rawText)||(/calendario/i.test(v.document.title)&&structure.bands.length>4);
 if(table){
  const titleLine=p.rawText.match(/Denominaci[oó]n del Procedimiento Administrativo\s+([\s\S]*?)C[oó]digo:/i)?.[1]?.trim();
  const context=v.document.title+(titleLine?' · '+titleLine:'');
  const bands=[...structure.bands];const cs:Candidate[]=bands.map((r:any,i:number)=>{
   const ws=words.filter(w=>w.y+w.h/2>r.y&&w.y+w.h/2<r.y+r.h);
   return {content:wordsText(ws),context,section:'Fila o bloque '+(i+1),boxes:ws,start:Math.min(...ws.map(w=>w.start)),end:Math.max(...ws.map(w=>w.end)),region:r};
  }).filter((c:Candidate)=>c.content.length>35);
  return {candidates:cs,image,structure,table:true};
 }
 const markers=[...p.rawText.matchAll(/(?:^|\n)Art[ií]culo\s+\d+[.º°]?[^\n]*/gi)];
 const blocks=markers.length?markers.map((m,i)=>({start:m.index!,end:i+1<markers.length?markers[i+1].index!:p.rawText.length,section:m[0].trim().slice(0,90)})):splitPage(p.rawText);
 return {candidates:blocks.map(b=>{const ws=words.filter(w=>w.end>b.start&&w.start<b.end);return {content:p.rawText.slice(b.start,b.end).trim(),context:v.document.title,section:b.section,boxes:ws,start:b.start,end:b.end,region:ws.length?bounding(ws):undefined};}).filter(c=>c.content.length>30),image,structure};
}
export async function validateGeneration(generationId:string,fence?:()=>Promise<void>,options:{resume?:boolean}={}){
 const g=await prisma.indexGeneration.findUniqueOrThrow({where:{id:generationId},include:{pages:{orderBy:{physicalPage:'asc'}},version:{include:{document:true,originalBlob:true}}}});const v=g.version;
 if(v.document.corpusKind!==config.corpusKind||!v.originalBlob||!await originalIntact(v.originalBlob))throw new Error('Original íntegro del corpus autorizado requerido');
 const existing=(await prisma.$queryRawUnsafe<any[]>('SELECT * FROM "AutomaticEdition" WHERE "generationId"=$1',g.id))[0];if(existing?.status==='READY'&&!options.resume)return;
 const proof=sourceAccepted(existing?.provenance,v.originalBlob.sha256)?existing.provenance:await officialProof(v);
 await prisma.$executeRawUnsafe('INSERT INTO "AutomaticEdition"("generationId","versionId",method,provenance) VALUES($1,$2,$3,$4::jsonb) ON CONFLICT("generationId") DO UPDATE SET status=\'VALIDATING\',error=NULL,provenance=EXCLUDED.provenance',g.id,v.id,VALIDATOR_VERSION,JSON.stringify(proof));
 if(!sourceAccepted(proof,v.originalBlob.sha256)){await prisma.$executeRawUnsafe('UPDATE "AutomaticEdition" SET status=\'BLOCKED\',error=$2 WHERE "generationId"=$1',g.id,proof.reason||'Procedencia no comprobada');return;}
 const oldChunks=await prisma.documentChunk.findMany({where:{generationId:g.id},orderBy:{chunkIndex:'asc'}});
 let chunkIndex=Math.max(-1,...oldChunks.map(c=>c.chunkIndex))+1;let regionCount=0;
 const validatePage=async(p:(typeof g.pages)[number])=>{
  await fence?.();
  // A completed page is immutable evidence. Resume only unfinished pages; never redo their OCR/embeddings.
  if(p.physicalPage<=(existing?.pagesClassified||0))return;
  const human=p.reviewStatus!=='PENDING';const legacy=human?oldChunks.filter(c=>c.pageId===p.id):[];
  const data=legacy.length?{candidates:legacy.map(c=>({content:c.content,context:v.document.title,section:c.sectionTitle||'Pasaje',boxes:[],start:c.startOffset||0,end:c.endOffset||c.content.length,legacyChunk:c})),image:undefined,structure:undefined,table:false}:await candidates(p,g,v);
  for(const c of data.candidates as (Candidate&{legacyChunk?:any})[]){
   const readingKey=hash([v.originalBlob!.sha256,p.physicalPage,g.extractorVersion,VALIDATOR_VERSION,c.content,JSON.stringify(c.region||c.boxes),config.embeddingIdentity].join('|'));
   const cacheKey=hash(g.id+'|'+readingKey);
   const prior=(await prisma.$queryRawUnsafe<any[]>('SELECT * FROM "PassageValidation" WHERE "cacheKey"=$1',cacheKey))[0];if(prior){regionCount++;continue;}
   let status='DOUBTFUL',reason=c.forcedReason||'',evidence:any={originalSha256:v.originalBlob!.sha256,extractor:g.extractorVersion,primaryMethod:p.extractionMethod,structure:data.structure,externalModelCalls:0};
   if(/EJEMPLO\s*[-–]?\s*NO PRESENTAR/i.test(p.rawText)||p.reviewStatus==='NON_SUBSTANTIVE_WITH_REASON'){status='EXCLUDED';reason='Página de ejemplo/no sustantiva; no acredita requisitos.';}
   else if(c.legacyChunk){status='HUMAN_HISTORICAL';reason='Revisión histórica conservada';evidence.human={reviewedBy:p.reviewedBy,reviewedAt:p.reviewedAt};}
   else if(c.forcedReason){}
   else if(p.extractionMethod==='DIGITAL'){status='AUTO_VALIDATED';reason='Texto PDF.js, página física, offsets y contexto del original digital conservados.';}
   else if(data.image&&c.region){
    try{
     const dir=path.join(config.uploadDir,'.validation',v.originalBlob!.sha256);await fs.mkdir(dir,{recursive:true});const crop=path.join(dir,readingKey+'.png'),cache=path.join(dir,readingKey+'.json');let reading:any;
     try{reading=JSON.parse(await fs.readFile(cache,'utf8'));}catch{
      await run('python',['scripts/crop-region.py',data.image,crop,JSON.stringify(c.boxes.length?bounding(c.boxes):c.region)]);
      // Windows Tesseract cannot open some >260-character paths. Keep durable cache in storage,
      // but read a short, unique temporary copy; never move or alter the original PDF.
      const scratch=path.join(os.tmpdir(),'yachay-ocr-'+crypto.randomUUID()+'.png');let second:string;
      try{await fs.copyFile(crop,scratch);second=await run(config.tesseract,[scratch,'stdout','-l','spa','--psm','6']);}finally{await fs.unlink(scratch).catch(()=>{});}
      reading={second,engine:(await run(config.tesseract,['--version'])).split('\n')[0],primary:'Tesseract spa PSM3 página',secondary:'Tesseract spa PSM6 región independiente',crop,pathCompatibility:'short-temporary-path/1.0.0'};await fs.writeFile(cache,JSON.stringify(reading));
     }
     const comparison=compareReadings(c.content,reading.second);evidence={...evidence,...reading,comparison};status=comparison.valid?'AUTO_VALIDATED':'DOUBTFUL';reason=comparison.reason;
     if(ambiguousDate(c.content,c.boxes)){status='DOUBTFUL';reason='La columna de fecha muestra dos fechas sin conector; no permite confirmar si forman un intervalo.';}
     // A table row without its own labels cannot borrow a neighbouring amount/unit.
     if(data.structure&&/monto|s\//i.test(c.content)&&!/[a-záéíóú]{5}/i.test(c.content.replace(/monto|soles/gi,''))){status='DOUBTFUL';reason='Importe sin modalidad o encabezado identificable en el mismo bloque.';}
    }catch(e:any){reason='Segunda lectura no completada: '+e.message;evidence.error=reason;}
   }else reason='No hay región verificable para segunda lectura.';
   if(status==='AUTO_VALIDATED'&&ambiguousDate(c.content,c.boxes)){status='DOUBTFUL';reason='Dos fechas sin conector: no se puede confirmar si forman un intervalo.';}
   if(status==='AUTO_VALIDATED'&&data.table&&/tupa/i.test(v.document.title)&&/monto|plazo|d[ií]as|requisitos/i.test(c.content)&&!/denominaci[oó]n del procedimiento/i.test(c.content)){
    const headerPage=[...g.pages].reverse().find(h=>h.physicalPage<=p.physicalPage&&/denominaci[oó]n del procedimiento administrativo/i.test(h.rawText));
    const header=headerPage?(await prisma.$queryRawUnsafe<any[]>('SELECT id,content,"physicalPage" FROM "PassageValidation" WHERE "generationId"=$1 AND "physicalPage"=$2 AND status IN (\'AUTO_VALIDATED\',\'HUMAN_HISTORICAL\') AND content ~* \'Denominaci.n del Procedimiento Administrativo\' LIMIT 1',g.id,headerPage.physicalPage))[0]:null;
    evidence.contextValidation={procedureHeaderId:header?.id||null,physicalPage:header?.physicalPage||headerPage?.physicalPage||null};
    if(!header){status='DOUBTFUL';reason='No se confirmó el encabezado del procedimiento al que pertenece esta fila.';}
    else c.context=v.document.title+' · '+header.content;
    if(/plazo m[aá]ximo/i.test(c.content)&&/\d.*\d/s.test(c.content)&&!(/reconsideraci[oó]n/i.test(c.content)&&/apelaci[oó]n/i.test(c.content))){status='DOUBTFUL';reason='Plazos en columnas sin ambos encabezados (reconsideración/apelación) dentro del pasaje.';}
   }
   const id=crypto.randomUUID();const embedding=status==='AUTO_VALIDATED'?await embed(c.content+'\nContexto: '+c.context):null;
   await fence?.();await prisma.$transaction(async tx=>{
    await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(hashtext($1))',cacheKey);
    if((await tx.$queryRawUnsafe<any[]>('SELECT id FROM "PassageValidation" WHERE "cacheKey"=$1',cacheKey)).length)return;
    let chunkId=c.legacyChunk?.id||null;
    if(embedding){const chunk=await tx.documentChunk.create({data:{documentVersionId:v.id,generationId:g.id,pageId:p.id,chunkIndex:chunkIndex++,content:c.content,pageStart:p.physicalPage,pageEnd:p.physicalPage,startOffset:c.start,endOffset:c.end,sectionTitle:c.section,embeddingIdentity:config.embeddingIdentity}});chunkId=chunk.id;await tx.$executeRawUnsafe('UPDATE "DocumentChunk" SET embedding=$1::vector WHERE id=$2','['+embedding.join(',')+']',chunkId);}
    await tx.$executeRawUnsafe('INSERT INTO "PassageValidation"(id,"generationId","pageId","physicalPage","cacheKey","sourceHash",content,context,section,boxes,status,reason,method,"systemActor",evidence,"chunkId") VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10::jsonb,$11,$12,$13,$14,$15::jsonb,$16)',id,g.id,p.id,p.physicalPage,cacheKey,v.originalBlob!.sha256,c.content,c.context,c.section,JSON.stringify(c.boxes),status,reason,VALIDATOR_VERSION,'SYSTEM_PASSAGE_VALIDATOR',JSON.stringify(evidence),chunkId);
   },{timeout:30000});regionCount++;
  }
 };
 // Bounded local concurrency. A checkpoint advances only after the entire contiguous pair is durable.
 // On restart, partial-pair passages reuse their persisted validation and cached regional reading.
 for(let n=existing?.pagesClassified||0;n<g.pages.length;n+=2){
  const pair=g.pages.slice(n,n+2);await Promise.all(pair.map(validatePage));
  await fence?.();await prisma.$executeRawUnsafe('UPDATE "AutomaticEdition" SET "pagesClassified"=$2 WHERE "generationId"=$1',g.id,pair[pair.length-1].physicalPage);
 }
 const failed=(await prisma.$queryRawUnsafe<any[]>('SELECT count(*)::int AS n FROM "PassageValidation" WHERE "generationId"=$1 AND status=\'DOUBTFUL\' AND evidence ? \'error\'',g.id))[0].n;
 await fence?.();await prisma.$executeRawUnsafe('UPDATE "AutomaticEdition" SET status=\'READY\',"completedAt"=now(),error=$2 WHERE "generationId"=$1',g.id,failed?failed+' regiones no completaron la segunda lectura por un fallo técnico. Reintente la validación; los pasajes comprobados siguen disponibles.':null);
 await prisma.auditLog.create({data:{action:'PASSAGES_AUTOMATICALLY_VALIDATED',module:'DOCUMENTS',entityId:v.id,metadata:{actor:'SYSTEM_PASSAGE_VALIDATOR',method:VALIDATOR_VERSION,generationId:g.id,passages:regionCount,externalModelCalls:0,mode:'EDITION_ONLY'}}});
}
