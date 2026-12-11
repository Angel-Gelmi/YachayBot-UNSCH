import { request } from './api';
export const documentsApi={
 remove:(id:string,expectedRevision:number)=>request<any>('/api/admin/document-versions/'+id+'/withdraw',{method:'POST',body:JSON.stringify({expectedRevision,reason:'Eliminado del catálogo por Administración'})}),
 list:()=>request<any[]>('/api/admin/documents'),
 batch:(id:string)=>request<any>('/api/admin/document-upload-batches/'+id),
 createBatch:(items:any[])=>request<any>('/api/admin/document-upload-batches',{method:'POST',body:JSON.stringify({items})}),
 upload:(item:any,file:File)=>{const body=new FormData();body.set('file',file);return request<any>('/api/admin/document-upload-items/'+item.id+'/file',{method:'POST',headers:{'Idempotency-Key':item.idempotencyKey},body});},
 version:(id:string)=>request<any>('/api/admin/document-versions/'+id),
 pages:(id:string)=>request<any[]>('/api/admin/document-versions/'+id+'/pages?summary=true'),
 page:(id:string,page:number,generationId:string)=>request<any>('/api/admin/document-versions/'+id+'/pages/'+page+'?generationId='+generationId),
 metadata:(id:string,body:any)=>request<any>('/api/admin/document-versions/'+id+'/metadata',{method:'PATCH',body:JSON.stringify(body)}),
 review:(id:string,page:number,body:any)=>request<any>('/api/admin/document-versions/'+id+'/pages/'+page+'/review',{method:'POST',body:JSON.stringify(body)}),
 index:(id:string,generationId:string)=>request<any>('/api/admin/document-versions/'+id+'/index',{method:'POST',body:JSON.stringify({generationId})}),
 publish:(id:string,body:any)=>request<any>('/api/admin/document-versions/'+id+'/publish',{method:'POST',body:JSON.stringify(body)}),
 retry:(id:string)=>request<any>('/api/admin/document-versions/'+id+'/reprocess',{method:'POST',body:'{}'}),
 retryPage:(id:string,page:number)=>request<any>('/api/admin/document-versions/'+id+'/pages/'+page+'/retry',{method:'POST',body:'{}'}),
 citation:(id:string)=>request<any>('/api/citations/'+id),
};
export const preparationRunning=(v:any)=>!!v&&(
 ['QUEUED','PROCESSING','INDEXING'].includes(v.generation?.status)||
 v.automatic?.status==='VALIDATING'||
 v.automaticEnabled&&v.generation?.stage==='VALIDATE'&&(!v.automatic||v.automatic.generationId!==v.generation.id)
);
export const prepLabel=(v:any)=>{
 if(v.publicationStatus==='WITHDRAWN')return 'Eliminado del catálogo · conservado para citas anteriores';
 if(v.generation?.stage==='VALIDATE'&&v.generation?.jobStatus==='QUEUED')return 'Fuente guardada · validación automática en cola';
 if(v.generation?.stage==='VALIDATE'&&v.generation?.jobStatus==='PROCESSING'&&v.automatic?.status!=='VALIDATING')return 'Comprobando fuente oficial del PDF…';
 const g=v.generation;
 if(!v.originalSaved)return 'Original no disponible';
 if(v.automatic?.status==='VALIDATING')return 'Validando pasajes · '+v.automatic.pagesClassified+' de '+v.pageCount+' páginas clasificadas';
 if(['BLOCKED','ERROR'].includes(v.automatic?.status))return 'Original recibido · '+v.automatic.error;
 if(v.automatic?.status==='READY')return 'Análisis terminado · '+v.automatic.available+' pasajes consultables · '+v.automatic.doubtful+' dudosos';
 if(g?.stage==='VALIDATE')return 'Extracción terminada · validación automática en cola';
 if(v.availableForChat&&v.publicationGenerationId===g?.id)return 'Disponible en el chat';
 if(g?.status==='INDEXING')return 'Preparando búsqueda para el chat…';
 if(g?.status==='ERROR')return (g.stage==='INDEX'?'No se pudo preparar la búsqueda: ':'Análisis interrumpido: ')+(g.error||'revisa las páginas fallidas y reintenta');
 if(g?.status==='PROCESSING')return 'Analizando página '+(g.running?.[0]||Math.min((g.extracted||0)+1,v.pageCount))+' de '+v.pageCount;
 if(g?.status==='QUEUED')return 'PDF recibido · análisis automático en cola';
 if(g?.status==='READY')return 'Análisis terminado · listo para publicar';
 if(g?.extracted===v.pageCount)return 'Análisis terminado · '+g.pendingReview.length+' páginas pendientes de cotejo';
 return 'Pendiente de análisis';
};

