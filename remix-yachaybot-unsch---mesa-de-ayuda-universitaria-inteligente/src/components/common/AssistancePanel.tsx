import React,{useEffect,useRef,useState} from 'react';
import {request} from '../../services/api';
export const caseStatus=(status:string)=>({PENDING:'Pendiente',ASSIGNED:'Asignada',IN_REVIEW:'En revisión',ANSWERED:'Respondida',CLOSED:'Cerrada'} as any)[status]||status;
export function AssistanceRequest({conversationId,messageId,onChange}:{conversationId:string;messageId:string;onChange:()=>void}){
 const [areas,setAreas]=useState<any[]>([]),[area,setArea]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);const lock=useRef(false),key=useRef(crypto.randomUUID());
 useEffect(()=>{request<any>('/api/assistance/options').then(r=>setAreas(r.areas)).catch(e=>setError(e.message));},[]);
 async function send(){if(lock.current)return;lock.current=true;setBusy(true);setError('');try{await request('/api/chat/conversations/'+conversationId+'/assistance',{method:'POST',body:JSON.stringify({sourceMessageId:messageId,requestId:key.current,areaId:area||null})});onChange();}catch(e:any){setError(e.message);}finally{lock.current=false;setBusy(false);}}
 return <div className="help-offer"><p>La oficina recibirá tu pregunta, la respuesta y las referencias del documento. La atención continuará en esta conversación.</p><label>Oficina de atención<select aria-label="Oficina de atención" value={area} onChange={e=>{setArea(e.target.value);key.current=crypto.randomUUID();}}><option value="">No sé qué oficina corresponde</option>{areas.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select></label><button disabled={busy} onClick={()=>void send()}>{busy?'Solicitando…':'Solicitar atención'}</button>{error&&<p role="alert">{error}</p>}</div>;
}
export function CaseFollowup({cases,onChange}:{cases:any[];onChange:()=>void}){
 const [draft,setDraft]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');const open=cases.find(t=>t.status!=='CLOSED');
 async function reply(e:React.FormEvent){e.preventDefault();if(busy||!open)return;setBusy(true);try{await request('/api/tickets/'+open.id+'/messages',{method:'POST',body:JSON.stringify({message:draft,isInternal:false})});setDraft('');onChange();}catch(e:any){setError(e.message);}finally{setBusy(false);}}
 return cases.length?<aside className="case-followup" aria-label="Atención de la oficina"><h2>Atención de la oficina</h2>{cases.map(t=><p key={t.id}><strong>{t.code}</strong> · {caseStatus(t.status)} · {t.area?.name||'Pendiente de asignación de oficina'}</p>)}{open&&<form onSubmit={reply}><label htmlFor="office-reply">Responder a la oficina</label><textarea id="office-reply" value={draft} onChange={e=>setDraft(e.target.value)} rows={2}/><button disabled={busy||!draft.trim()}>Enviar a la oficina</button></form>}{error&&<p role="alert">{error}</p>}</aside>:null;
}
