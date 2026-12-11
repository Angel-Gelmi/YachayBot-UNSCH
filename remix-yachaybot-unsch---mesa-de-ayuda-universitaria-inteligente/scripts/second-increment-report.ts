import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {initDatabase,prisma,closeDatabase} from '../server/db/prisma.js';
import {config,capabilities} from '../server/config.js';
import {bootstrapSources,verifySources} from '../server/documents/bootstrap.js';
import {versionDto,versionInclude} from '../server/documents/routes.js';
await initDatabase();try{
 const dir='evidence/second-increment';await fs.mkdir(dir,{recursive:true});
 const before=JSON.parse(await fs.readFile(dir+'/before.json','utf8'));
 const bootstrap=await bootstrapSources(),stored=await verifySources(true);
 const versions=await prisma.documentVersion.findMany({where:{document:{stableKey:{not:null}}},include:versionInclude});
 const documents=await Promise.all(versions.map(async v=>({key:v.document.stableKey,...await versionDto(v)})));
 const publications=await prisma.documentPublication.findMany();
 const publicationUnchanged=JSON.stringify(before.publications)===JSON.stringify(publications);
 const hashes=JSON.parse(await fs.readFile('evidence/first-increment/protected-baseline.json','utf8'));
 const protectedFiles=await Promise.all(Object.entries(hashes).map(async([file,hash])=>({file,unchanged:crypto.createHash('sha256').update(await fs.readFile(path.resolve('..',file))).digest('hex')===hash})));
 const pending=[];
 for(const d of documents){
  const pages=await prisma.documentPage.findMany({where:{generationId:d.generation!.id},orderBy:{physicalPage:'asc'}});
  for(const p of pages.filter(p=>p.reviewStatus==='PENDING')){
   const quality=(p.structuredRows as any)?.quality;
   pending.push({document:d.title,version:d.version,page:p.physicalPage,reason:p.error||p.reviewReason||'Cotejar el contenido completo con el original',criticalTokens:quality?.criticalTokens?.map((t:any)=>t.text).join(' ')||'',lowConfidence:quality?.lowConfidence||0,url:'http://127.0.0.1:3000/admin/documentos/'+d.id+'?page='+p.physicalPage});
  }
 }
 const command=(file:string,args:string[])=>{const r=spawnSync(file,args,{encoding:'utf8',windowsHide:true,timeout:10000});return {status:r.status,output:(r.stdout||'')+(r.stderr||'')};};
 const sample=await prisma.documentPage.findFirstOrThrow({where:{generation:{version:{document:{stableKey:'unsch-calendario-presencial-2026-ii'}}},physicalPage:6}});
 const pdfjs=JSON.parse(await fs.readFile('node_modules/pdfjs-dist/package.json','utf8')).version;
 const result={at:new Date(),installation:config.installationMode,corpus:config.corpusKind,tools:{node:process.version,pdfjs,capabilities:capabilities(),poppler:command(config.pdfToPpm,['-v']),tesseract:command(config.tesseract,['--version']),languages:command(config.tesseract,['--list-langs'])},realOcrSample:{document:'Calendario',page:6,status:sample.extractionStatus,textHash:sample.textHash,textLength:sample.rawText.length,boxes:(sample.wordBoxes as any[])?.length,metadata:sample.structuredRows},bootstrap,stored,publicationUnchanged,protectedFiles,documents,pendingHumanReview:pending.length,newHumanApprovals:0};
 await fs.writeFile(dir+'/final-state.json',JSON.stringify(result,null,2));
 const q=(s:any)=>'"'+String(s).replaceAll('"','""')+'"';
 await fs.writeFile(dir+'/revision-pendiente.csv','\ufeff'+['documento,version,pagina,motivo,tokens_criticos_no_validados,palabras_baja_confianza,abrir',...pending.map(p=>Object.values(p).map(q).join(','))].join('\r\n'));
 console.log(JSON.stringify({documents:documents.map(d=>({title:d.title,total:d.pageCount,processed:d.generation?.extracted,reviewed:d.generation?.reviewed,digital:d.generation?.digital,ocr:d.generation?.ocrExtracted,failed:d.generation?.failed,chat:d.availableForChat})),pending:pending.length,publicationUnchanged,protected:protectedFiles.every(p=>p.unchanged),stored:stored.every(s=>s.ok),bootstrapReused:bootstrap.every(s=>(s as any).reused)}));
 if(!publicationUnchanged||protectedFiles.some(p=>!p.unchanged)||stored.some(s=>!s.ok))throw new Error('Preservación no acreditada');
}finally{await closeDatabase();}
