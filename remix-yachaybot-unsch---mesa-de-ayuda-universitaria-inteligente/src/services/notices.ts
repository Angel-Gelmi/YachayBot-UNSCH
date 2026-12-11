import {toast} from 'sonner';

// Explicit action feedback only: polling and reads never create repeated notices.
export function actionNotice(endpoint:string,method:string,data:any,error?:unknown,fileName?:string){
 if(['GET','HEAD'].includes(method))return;
 const upload=/\/document-upload-items\/[^/]+\/file$/.test(endpoint);
 const chat=endpoint==='/api/chat/query';
 if(error){
  const detail=error instanceof Error?error.message:'No pudimos completar la operación. Intenta nuevamente.';
  toast.error(upload?'No se pudo subir el PDF':chat?'No se pudo responder la consulta':'No se pudo completar la acción',{
   id:'error:'+endpoint,description:(fileName?fileName+' · ':'')+detail,duration:Infinity,
  });return;
 }
 toast.dismiss('error:'+endpoint);
 if(upload){
  if(data?.duplicate)toast.info('Este PDF ya existe',{description:(fileName?fileName+' · ':'')+'Se conserva la versión y su avance. No se creó otra copia.'});
  else if(data?.originalSaved)toast.success('Guardado con éxito',{description:(fileName?fileName+' · ':'')+'PDF recibido. El análisis continúa en segundo plano; todavía debe comprobarse su disponibilidad para consultas.'});
 }else if(/\/metadata$/.test(endpoint)){
  toast.success('Guardado con éxito',{description:'Datos documentales guardados. Consulta el estado del análisis para saber si el PDF ya está disponible.'});
 }else if(/\/withdraw$/.test(endpoint)){
  toast.success('PDF eliminado del catálogo',{description:'Ya no se usará en consultas nuevas. Se conservan las citas anteriores.'});
 }else if(/\/(reprocess|retry|index)$/.test(endpoint)){
  toast.info('Procesamiento solicitado',{description:'El avance se mostrará en el documento. Puedes salir y regresar.'});
 }else if(/\/publish$/.test(endpoint)){
  toast.success('Versión publicada',{description:'La versión revisada quedó activada.'});
 }else if(/\/review$/.test(endpoint)){
  toast.success('Revisión guardada',{description:'Se registró tu decisión sobre esta página.'});
 }else if(chat){
  if(data?.assistantMessage?.answerStatus==='TECHNICAL_ERROR')toast.error('No se pudo completar la consulta',{description:'Ocurrió un fallo técnico. Usa «Reintentar consulta» en el mensaje.',duration:Infinity,id:'error:'+endpoint});
  else toast.success('Respuesta lista',{description:'Puedes leerla y consultar su respaldo en la conversación.',duration:4000});
 }else if(endpoint.startsWith('/api/admin/users')){
  toast.success('Guardado con éxito',{description:'Los datos de acceso del usuario fueron actualizados.'});
 }else if(method==='DELETE'&&endpoint.includes('/conversations/')){
  toast.success('Consulta archivada',{description:'Se retiró de tu lista; sus fuentes se conservan.'});
 }
}
