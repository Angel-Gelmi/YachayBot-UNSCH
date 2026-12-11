import React,{useEffect,useRef,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {api,request} from '../../services/api';
import {DocumentViewerModal} from '../../components/common/DocumentViewerModal';
import '../../sources.css';
export function YachayBotChatPage(){
 const [params,setParams]=useSearchParams();
 const [conversationId,setConversationId]=useState(''),[messages,setMessages]=useState<any[]>([]),[draft,setDraft]=useState(''),[error,setError]=useState(''),[sending,setSending]=useState(false),[loading,setLoading]=useState(true);
 useEffect(()=>{const focus=params.get('messageId');if(focus&&messages.length)document.querySelector('[data-message-id="'+CSS.escape(focus)+'"]')?.scrollIntoView({block:'center'});},[params.get('messageId'),messages.length]);
 const [citation,setCitation]=useState<any>(null);const pending=useRef<{id:string;text:string}|null>(null);
 const messageEnd=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   let alive=true;
   const id=params.get('conversationId')||params.get('id');
   if(id){setLoading(true);api.getConversation(id).then(result=>{if(!alive)return;setConversationId(id);setMessages(result.messages);setDraft(sessionStorage.getItem('draft-'+id)||'');}).catch(e=>setError(e.message)).finally(()=>{if(alive)setLoading(false);});}
   else{setConversationId('');setMessages([]);setDraft(params.get('q')||'');setLoading(false);}
   return()=>{alive=false;};
 },[params.get('conversationId'),params.get('id')]);
 useEffect(()=>{if(conversationId)sessionStorage.setItem('draft-'+conversationId,draft);},[draft,conversationId]);
 async function send(text=draft){
   if(!text.trim()||sending)return;
   setSending(true);setError('');
   try{
     let id=conversationId;
     if(!id){const created=await api.createConversation({title:text.slice(0,80)});id=created.id;setConversationId(id);setParams({conversationId:id},{replace:true});}
     if(!pending.current||pending.current.text!==text)pending.current={id:crypto.randomUUID(),text};
     const result=await request<any>('/api/chat/query',{method:'POST',body:JSON.stringify({conversationId:id,requestId:pending.current.id,prompt:text})});
     setMessages(old=>[...old.filter(m=>m.id!==result.userMessage.id&&m.id!==result.assistantMessage.id),result.userMessage,result.assistantMessage]);
     pending.current=null;setDraft('');
     requestAnimationFrame(()=>messageEnd.current?.scrollIntoView({block:'nearest'}));
   }catch(e:any){setError(e.message);setDraft(text);}finally{setSending(false);}
 }
 return <section className="sources-workspace chat-workspace">
   <header className="sources-heading"><div><h1>Consulta con fuentes</h1><p>Pregunta, abre la evidencia y conserva tu conversación.</p></div><Link to="/app/consultas">Mis consultas</Link></header>
   <div className={'chat-grid'+(citation?' with-source':'')}>
   <div className="chat-main">
     {loading?<p role="status">Cargando conversación…</p>:!messages.length?<div className="chat-empty"><h2>¿Qué necesitas consultar?</h2><p>Las respuestas se respaldan en documentos oficiales revisados. Si falta evidencia, te lo indicaremos.</p><button onClick={()=>setDraft('¿Cuántas fotos pide el FUT de bachiller y de qué tamaño?')}>Consultar las fotografías del FUT de bachiller</button></div>:<div className="messages" aria-live="polite">{messages.map((m,i)=><article className={'chat-message '+(m.role==='USER'?'from-user':'from-assistant')} key={m.id} data-message-id={m.id}>
       <h2>{m.role==='USER'?'Tu consulta':m.role==='STAFF'?('Mensaje histórico: '+m.authorName+' \u00b7 '+m.officeName):m.role==='SYSTEM'?'Registro histórico':'YachayBot'}</h2>
       {(m.role==='STAFF'||m.role==='SYSTEM'||m.suggestCreateTicket)&&<p className="support-label">Contenido conservado del recorrido anterior. Actualmente YachayBot solo ofrece consultas documentales.</p>}
       {m.role==='ASSISTANT'&&<p className="support-label">{m.answerStatus==='TECHNICAL_ERROR'?'Fallo técnico':({HIGH:'Respaldo alto',MEDIUM:'Respaldo medio',INSUFFICIENT:'Información insuficiente'} as any)[m.supportLevel]}</p>}
       <div className="answer-content">{m.content}</div>
       {m.citations?.length>0&&<div className="citation-list" aria-label="Citas de la respuesta">{m.citations.map((c:any)=><button key={c.id} onClick={()=>setCitation(c)} aria-label={'Abrir cita '+c.titleSnapshot+', página '+c.pageStart+', '+c.sectionTitle}><strong>{c.titleSnapshot}</strong><span>Página {c.pageStart} · {c.sectionTitle}</span></button>)}</div>}
       {m.answerStatus==='TECHNICAL_ERROR'&&<button onClick={()=>send(messages[i-1]?.content||'')}>Reintentar consulta</button>}
       {m.evidenceContext?.map((w:any)=><p key={w.passageId}><button onClick={()=>setCitation({documentVersionId:w.versionId,initialPage:w.page})}>Ver pasaje dudoso: {w.title}, página {w.page}</button></p>)}

     </article>)}<div ref={messageEnd}/></div>}
     {error&&<div className="notice error" role="alert">{error}<button disabled={sending} onClick={()=>send()}>Reintentar consulta</button></div>}
     <form className="composer" onSubmit={e=>{e.preventDefault();void send();}}><label htmlFor="question">Tu pregunta</label><textarea id="question" value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Escribe tu consulta académica o administrativa" rows={3}/><button className="primary" disabled={sending||!draft.trim()}>{sending?'Consultando fuentes…':'Enviar consulta'}</button></form>
   </div>
   {citation&&<DocumentViewerModal key={citation.id} versionId={citation.documentVersionId} citationId={citation.id} initialPage={citation.initialPage} onClose={()=>setCitation(null)}/>}
   </div>
 </section>;
}

