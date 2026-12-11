import React,{useState,useEffect,useCallback} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {documentsApi,prepLabel} from '../../services/documents';
import '../../sources.css';
export function AdminDocumentsPage(){
 const [docs,setDocs]=useState<any[]>([]),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 const [versionTarget,setVersionTarget]=useState('');
 const [removeTarget,setRemoveTarget]=useState<any>(null),[removing,setRemoving]=useState(false),[showRemoved,setShowRemoved]=useState(false);
 const visibleDocs=docs.map(d=>({...d,versions:d.versions.filter((v:any)=>showRemoved||v.publicationStatus!=='WITHDRAWN')})).filter(d=>d.versions.length);
 async function removeVersion(){if(!removeTarget||removing)return;setRemoving(true);try{await documentsApi.remove(removeTarget.id,removeTarget.revision);setRemoveTarget(null);await refresh();}catch(e:any){setError(e.message);}finally{setRemoving(false);}}
 const [open,setOpen]=useState(false),[files,setFiles]=useState<File[]>([]),[metadata,setMetadata]=useState<any[]>([]);
 const [batch,setBatch]=useState<any>(null),[sending,setSending]=useState(false);
 const [params,setParams]=useSearchParams();const batchId=params.get('batch');
 const refresh=useCallback(async()=>{try{setDocs(await documentsApi.list());if(batchId)setBatch(await documentsApi.batch(batchId));setError('');return true;}catch(e:any){setError(e.message);return false;}finally{setLoading(false);}},[batchId]);
 useEffect(()=>{let timer:ReturnType<typeof setTimeout>;let gone=false,running=false;const poll=async()=>{if(gone||running)return;running=true;const ok=await refresh();running=false;if(!gone)timer=setTimeout(poll,ok?3000:15000);};void poll();const focus=()=>{clearTimeout(timer);void poll();};window.addEventListener('focus',focus);return()=>{gone=true;clearTimeout(timer);window.removeEventListener('focus',focus);};},[refresh]);
 function choose(list:FileList|null,target=versionTarget){
   const chosen=Array.from(list||[]);setFiles(chosen);
   setMetadata(chosen.map(f=>({fileName:f.name,byteLength:f.size,title:f.name.replace(/\.pdf$/i,''),action:target?'NEW_VERSION':'NEW_DOCUMENT',documentId:target,sourceUrl:'',scope:'',versionLabel:''})));
 }
 async function send(){
   setSending(true);setError('');
   try{
     const created=await documentsApi.createBatch(metadata.map((m,i)=>({...m,clientItemId:String(i)})));setBatch(created);setParams({batch:created.id});
     let next=0;
     const transfer=async()=>{while(next<created.items.length){const item=created.items[next++];const file=files[Number(item.clientItemId)];try{await documentsApi.upload(item,file);}catch{}setBatch(await documentsApi.batch(created.id));}};
     await Promise.all([transfer(),transfer()]);await refresh();setOpen(false);
   }catch(e:any){setError(e.message);}finally{setSending(false);}
 }
 function field(i:number,key:string,value:string){setMetadata(ms=>ms.map((m,n)=>n===i?{...m,[key]:value}:m));}
 return <section className="sources-workspace">
   <header className="sources-heading"><div><h1>{docs.some(d=>d.corpusKind==='TEST')?'Documentos de demostración':'Documentos oficiales'}</h1>{docs.some(d=>d.corpusKind==='TEST')&&<p>DEMOSTRACIÓN: información ficticia, sin validez institucional</p>}<p>Originales, preparación y disponibilidad para las consultas.</p></div><button className="primary" onClick={()=>{setVersionTarget('');setOpen(true);setFiles([]);setMetadata([]);}}>Agregar PDF</button></header>
   <label><input type="checkbox" checked={showRemoved} onChange={e=>setShowRemoved(e.target.checked)}/> Mostrar versiones eliminadas</label>
   {removeTarget&&<section className="source-panel" role="dialog" aria-modal="true" aria-labelledby="remove-title"><h2 id="remove-title">Eliminar PDF</h2><p>¿Eliminar «{removeTarget.title}», versión {removeTarget.version}?</p><p>Se detendrá su análisis y dejará de utilizarse en nuevas consultas. El original se conserva para que las citas anteriores sigan funcionando.</p><div className="actions"><button disabled={removing} onClick={removeVersion}>{removing?'Eliminando…':'Confirmar eliminación'}</button><button autoFocus disabled={removing} onClick={()=>setRemoveTarget(null)}>Cancelar</button></div></section>}
   {error&&<div role="alert" className="notice error">{error} <button onClick={refresh}>Reintentar</button></div>}
   {open&&<section className="source-panel" aria-label="Carga de PDF"><h2>Subir PDF o nueva versión</h2><p>Hasta 10 archivos. Máximo 64 MiB por archivo. Cada resultado se guarda por separado.</p>
     <label>Archivos PDF<input aria-label="Archivos PDF" type="file" accept=".pdf,application/pdf" multiple onChange={e=>choose(e.target.files)}/></label>
     {metadata.map((m,i)=><div className="upload-row" key={i}><h3>{files[i].name} · {(files[i].size/1048576).toFixed(2)} MiB</h3><div className="field-grid">
       <label>Título<input value={m.title} onChange={e=>field(i,'title',e.target.value)}/></label>
       <label>Destino<select value={m.documentId} onChange={e=>{field(i,'documentId',e.target.value);field(i,'action',e.target.value?'NEW_VERSION':'NEW_DOCUMENT');}}><option value="">Nuevo documento</option>{docs.map(d=><option key={d.id} value={d.id}>{d.title} — nueva versión</option>)}</select></label>
       <label>Versión<input value={m.versionLabel} onChange={e=>field(i,'versionLabel',e.target.value)} placeholder="Identificador de esta edición"/></label>
       <label>Fuente oficial<input type="url" value={m.sourceUrl} onChange={e=>field(i,'sourceUrl',e.target.value)} placeholder="https://…unsch.edu.pe/…"/></label>
       <label>Ámbito<input value={m.scope} onChange={e=>field(i,'scope',e.target.value)} placeholder="Se comprobará durante la revisión"/></label>
     </div></div>)}
     <div className="actions"><button className="primary" disabled={!files.length||sending||files.length>10} onClick={send}>{sending?'Recibiendo archivos…':'Agregar'}</button><button disabled={sending} onClick={()=>setOpen(false)}>Cancelar</button></div>
   </section>}
   {batch&&<section className="source-panel" aria-label="Resultado del lote"><h2>Resultado de la carga</h2><p>Este resultado se conserva al recargar.</p>{batch.items.map((i:any)=><div className="batch-row" key={i.id}><div><strong>{i.fileName}</strong><p>{({WAITING:'Por enviar',UPLOADING:'Recibiendo',RECEIVED:'PDF recibido',DUPLICATE:'Ya existía: se conserva la misma versión',REJECTED:'Rechazado',INTERRUPTED:'Interrumpido'} as any)[i.status]}{i.errorDetail?' · '+i.errorDetail:''}</p>{i.receivedAt&&<small>Recibido: {new Date(i.receivedAt).toLocaleString('es-PE')}</small>}</div>{i.versionId?<Link to={'/admin/documentos/'+i.versionId}>Ver versión</Link>:<label>Reintentar archivo<input type="file" accept=".pdf" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;try{await documentsApi.upload(i,file);}catch(err:any){setError(err.message);}await refresh();}}/></label>}</div>)}</section>}
   {loading?<p role="status">Cargando catálogo…</p>:!visibleDocs.length?<p className="source-panel">No hay documentos recibidos. Usa Agregar PDF.</p>:<div className="document-list">{visibleDocs.map(d=><article className="document-row" key={d.id}><div className="document-identity"><h2>{d.title}</h2><p>{d.issuer||'Documento recibido'}</p></div>{d.versions.map((v:any)=><div className="version-row" key={v.id}><div><p className="version-label">{v.version}</p><p>{v.pageCount} páginas · {Number(v.byteLength).toLocaleString('es-PE')} bytes</p><p>Ámbito: {v.automatic?.provenance?.scope||v.scope} · Procedencia: {v.automatic?.provenance?.verified?'Comprobada automáticamente (SHA-256)':v.provenanceStatus==='PENDING'?'Pendiente de revisión':v.provenanceStatus==='VERIFIED'?'Verificada':'Rechazada'}</p><small>Cargado: {new Date(v.uploadedAt).toLocaleString('es-PE')} · {v.uploadedBy}</small></div><div className="state-column"><strong>Original guardado: {v.originalSaved?'Sí':'No'}</strong><strong className={v.availableForChat?'available':''}>Disponible para consultas: {v.availableForChat?'Sí':'No'}</strong>{v.sourceWarning&&<p className="notice">{v.sourceWarning}</p>}<span>{prepLabel(v)}{v.generation?.ocrPending?' · '+v.generation.ocrPending+'/'+v.pageCount+' páginas':''}</span></div><div className="document-actions"><a href={v.originalUrl} target="_blank" rel="noreferrer">Abrir original</a>{v.sourceUrl&&<a href={v.sourceUrl} target="_blank" rel="noreferrer">{v.sourceWarning?'Enlace referencial':'Fuente oficial'}</a>}<Link to={'/admin/documentos/'+v.id}>{v.automatic?'Ver análisis':'Revisar versión'}</Link>{v.publicationStatus!=='WITHDRAWN'&&<button onClick={()=>{setRemoveTarget({...v,title:d.title});window.scrollTo({top:0});}}>Eliminar</button>}</div></div>)}<button onClick={()=>{setVersionTarget(d.id);setOpen(true);setFiles([]);setMetadata([]);window.scrollTo({top:0});}}>Subir nueva versión</button></article>)}</div>}
 </section>;
}

