import React,{useEffect,useRef,useState} from 'react';
import {getDocument,GlobalWorkerOptions} from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {getAuthToken} from '../../services/api';
GlobalWorkerOptions.workerSrc=workerUrl;
export function PdfCanvas({url,page=1,quote,highlightBoxes}:{url:string;page?:number;quote?:string;highlightBoxes?:{x:number;y:number;w:number;h:number}[]}){
 const canvas=useRef<HTMLCanvasElement>(null),container=useRef<HTMLDivElement>(null);
 const [error,setError]=useState(''),[loading,setLoading]=useState(true),[attempt,setAttempt]=useState(0);
 const highlightsKey=JSON.stringify(highlightBoxes||[]);
 useEffect(()=>{
   let gone=false,render:any;
   setLoading(true);setError('');
   const task=getDocument({url,httpHeaders:{Authorization:'Bearer '+getAuthToken()},withCredentials:true});
   (async()=>{
     try{
       const doc=await task.promise;const p=await doc.getPage(page);
       if(gone||!canvas.current)return;
       const available=Math.max(280,(container.current?.clientWidth||600)-16);
       const viewport=p.getViewport({scale:available/p.getViewport({scale:1}).width});
       const ratio=Math.min(window.devicePixelRatio||1,2);
       const c=canvas.current;c.width=viewport.width*ratio;c.height=viewport.height*ratio;c.style.width=viewport.width+'px';c.style.height=viewport.height+'px';
       render=p.render({canvas:c,viewport,transform:[ratio,0,0,ratio,0,0]});
       await render.promise;
       if(highlightBoxes?.length){
         const ctx=c.getContext('2d')!;ctx.save();ctx.scale(ratio,ratio);ctx.fillStyle='rgba(245,185,40,0.28)';
         for(const b of highlightBoxes)ctx.fillRect(b.x*viewport.width,b.y*viewport.height,b.w*viewport.width,b.h*viewport.height);ctx.restore();
       }else if(quote){
         const content=await p.getTextContent();const ctx=c.getContext('2d')!;
         ctx.save();ctx.scale(ratio,ratio);ctx.fillStyle='rgba(245,185,40,0.28)';
         for(const item of content.items as any[]){
           if(item.str?.trim().length>10&&quote.includes(item.str.trim())){
             const xy=viewport.convertToViewportPoint(item.transform[4],item.transform[5]);
             ctx.fillRect(xy[0],xy[1]-item.height*viewport.scale,item.width*viewport.scale,item.height*viewport.scale+3);
           }
         }ctx.restore();
       }
       if(!gone)setLoading(false);
     }catch(e:any){if(!gone){setError('No se pudo abrir el PDF original. Puedes reintentar.');setLoading(false);}}
   })();
   return()=>{gone=true;render?.cancel();void task.destroy();};
 },[url,page,attempt,quote,highlightsKey]);
 return <div className="pdf-frame" ref={container} data-physical-page={page} data-render-state={error?'ERROR':loading?'LOADING':'READY'}>
   {loading&&<p role="status">Abriendo página {page} del original…</p>}
   {error&&<div role="alert"><p>{error}</p><button onClick={()=>setAttempt(n=>n+1)}>Reintentar fuente</button></div>}
   <canvas ref={canvas} aria-label={'PDF original, página física '+page} style={{display:error?'none':'block'}}/>
 </div>;
}

