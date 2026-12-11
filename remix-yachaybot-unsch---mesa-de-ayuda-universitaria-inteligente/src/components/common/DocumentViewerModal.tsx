import {createPortal} from 'react-dom';
import React,{useEffect,useRef,useState} from 'react';
import {documentsApi} from '../../services/documents';
import {request} from '../../services/api';
import {PdfCanvas} from './PdfCanvas';
import '../../sources.css';
export function DocumentViewerModal({versionId,citationId,highlightChunkId,initialPage,onClose}:{versionId:string|null;citationId?:string;highlightChunkId?:string;initialPage?:number;onClose:()=>void}){
 const [data,setData]=useState<any>(null),[error,setError]=useState(''),[attempt,setAttempt]=useState(0);
 const [mobile,setMobile]=useState(window.innerWidth<768);
 useEffect(()=>{const change=()=>setMobile(window.innerWidth<768);window.addEventListener('resize',change);return()=>window.removeEventListener('resize',change);},[]);
 useEffect(()=>{if(!mobile)return;const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=old;};},[mobile]);
 const close=useRef<HTMLButtonElement>(null),panel=useRef<HTMLElement>(null);
 useEffect(()=>{if(!versionId)return;const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();onClose();}};document.addEventListener('keydown',escape,true);return()=>document.removeEventListener('keydown',escape,true);},[versionId,onClose]);
 useEffect(()=>{const previous=document.activeElement as HTMLElement;const positions: {element:HTMLElement;top:number;left:number}[]=[];for(let el=previous?.parentElement;el;el=el.parentElement)positions.push({element:el,top:el.scrollTop,left:el.scrollLeft});const x=window.scrollX,y=window.scrollY;close.current?.focus({preventScroll:true});return()=>{previous?.focus({preventScroll:true});for(const p of positions){p.element.scrollTop=p.top;p.element.scrollLeft=p.left;}window.scrollTo(x,y);};},[]);
 useEffect(()=>{
   let active=true;setData(null);setError('');
   if(!versionId)return;
   (citationId?documentsApi.citation(citationId):request<any>('/api/document-versions/'+versionId))
     .then(d=>{if(active)setData(d);}).catch(e=>{if(active)setError(e.message);});
   return()=>{active=false;};
 },[versionId,citationId,attempt]);
 if(!versionId)return null;
 const viewer=<aside ref={panel} role="dialog" aria-modal={window.innerWidth<768} className="sources-workspace source-viewer" aria-label="Fuente de la respuesta" onKeyDown={e=>{if(e.key==='Escape')onClose();if(e.key==='Tab'&&window.innerWidth<768){const items=Array.from(panel.current?.querySelectorAll<HTMLElement>('button,a[href],summary')||[]);const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}}}>
   <header><h2>Fuente original</h2><button ref={close} onClick={onClose}>Volver a la consulta</button></header>
   {error?<div role="alert"><p>{error}</p><button onClick={()=>setAttempt(n=>n+1)}>Reintentar fuente</button></div>:!data?<p role="status">Cargando fuente…</p>:<>
     {data.sourceWarning&&<p className="notice">{data.sourceWarning}</p>}{data.demoLabel&&<p className="notice">{data.demoLabel}</p>}<h3>{data.title||data.titleSnapshot}</h3><p className="version-label">{data.version||data.versionSnapshot}</p>
     <p><strong>Página física {data.physicalPage||initialPage||1}{data.section?' · '+data.section:''}</strong></p>
     <p>{data.pageCount?'Original de '+data.pageCount+' páginas. ':''}{data.printedLabel?'Folio impreso: '+data.printedLabel+'. ':''}{data.historical?'Cita histórica: conserva la versión utilizada.':''}</p>
     {data.quote&&<blockquote>{data.quote}</blockquote>}
     <div className="actions"><a href={data.sourceUrl} target="_blank" rel="noreferrer">{data.sourceWarning?'Enlace referencial (no es el original)':'Publicación oficial'}</a><a href={data.originalUrl} target="_blank" rel="noreferrer">Abrir PDF completo</a></div>
     <PdfCanvas url={data.originalUrl} page={data.physicalPage||initialPage||1} quote={data.quote} highlightBoxes={data.highlightBoxes?.filter((b:any)=>!b.physicalPage||b.physicalPage===(data.physicalPage||initialPage||1))}/>
     {data.pageEnd>data.physicalPage&&data.pageEnd<=data.pageCount&&Array.from({length:Math.min(data.pageEnd-data.physicalPage,5)},(_,i)=>data.physicalPage+i+1).map(page=><section key={page}><h4>Continuación · Página física {page}</h4><PdfCanvas url={data.originalUrl} page={page}/></section>)}
     <details><summary>Identificación de la copia</summary><p className="hash">{data.sha256}</p><p>La cita conserva esta versión del original.</p></details>
   </>}
 </aside>;
 return mobile?createPortal(viewer,document.body):viewer;
}

