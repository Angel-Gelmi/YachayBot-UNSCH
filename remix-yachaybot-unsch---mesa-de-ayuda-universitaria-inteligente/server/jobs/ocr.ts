import {execFile} from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import {config} from '../config.js';
function run(file:string,args:string[],signal?:AbortSignal):Promise<string>{
 return new Promise((resolve,reject)=>execFile(file,args,{windowsHide:true,timeout:180000,maxBuffer:24*1024*1024,encoding:'utf8',signal,env:{...process.env,OMP_THREAD_LIMIT:'1'}},(error,stdout,stderr)=>{
  if(error)reject(new Error((error.code==='ENOENT'?'OCR_UNAVAILABLE: instale Poppler y Tesseract con spa. ':signal?.aborted?'LEASE_LOST: ':'OCR_FAILED: ')+(stderr||error.message).slice(0,1000)));else resolve(stdout);
 }));
}
export function parseTsv(tsv:string){
 const rows=tsv.trimEnd().split(/\r?\n/).slice(1).map(s=>s.split('\t'));
 const page=rows.find(r=>r[0]==='1');const width=Number(page?.[8])||1,height=Number(page?.[9])||1;
 const groups=new Map<string,any[]>();
 for(const r of rows){if(r[0]!=='5'||!r.slice(11).join('\t').trim())continue;const key=r.slice(1,5).join(':');const words=groups.get(key)||[];
  words.push({text:r.slice(11).join('\t'),x:Number(r[6])/width,y:Number(r[7])/height,w:Number(r[8])/width,h:Number(r[9])/height,confidence:Number(r[10])});groups.set(key,words);
 }
 let text='';const boxes:any[]=[],lines:any[]=[];
 for(const words of groups.values()){
  if(text)text+='\n';const start=text.length;
  for(const word of words){if(text.length>start)text+=' ';const s=text.length;text+=word.text;boxes.push({...word,start:s,end:text.length});}
  lines.push({start,end:text.length,text:text.slice(start),words});
 }
 const low=boxes.filter(w=>w.confidence<80);
 return {text,boxes,lines,width,height,quality:{requiresReview:true,meanConfidence:boxes.length?boxes.reduce((sum,w)=>sum+w.confidence,0)/boxes.length:0,lowConfidence:low.length,criticalTokens:boxes.filter(w=>/\d|S\/|soles|días/i.test(w.text)),reason:'Cotejar texto, encabezados, filas, fechas, importes, unidades y notas contra el original. La confianza OCR no acredita revisión.'}};
}
export async function ocrPage(original:string,physicalPage:number,generationId:string,signal?:AbortSignal){
 if(!Number.isInteger(physicalPage)||physicalPage<1)throw new Error('Página física inválida');
 const languages=await run(config.tesseract,['--list-langs'],signal);if(!/\bspa\b/.test(languages))throw new Error('OCR_UNAVAILABLE: falta idioma spa.');
 const engine=(await run(config.tesseract,['--version'],signal)).split(/\r?\n/)[0];
 const dir=path.join(config.uploadDir,'.ocr',generationId.replace(/[^a-z0-9_-]/gi,'_'));await fs.mkdir(dir,{recursive:true});
 const prefix=path.join(dir,'page-'+String(physicalPage).padStart(3,'0'));
 await run(config.pdfToPpm,['-f',String(physicalPage),'-l',String(physicalPage),'-r','300','-singlefile','-png',original,prefix],signal);
 const tsv=await run(config.tesseract,[prefix+'.png','stdout','-l','spa','--psm','3','tsv'],signal);
 await fs.writeFile(prefix+'.tsv',tsv,'utf8');
 const parsed=parseTsv(tsv);
 return {...parsed,engine,dpi:300,transform:{coordinateSpace:'oriented-page-normalized',originalRotationHandledBy:'Poppler'},imagePath:prefix+'.png'};
}
