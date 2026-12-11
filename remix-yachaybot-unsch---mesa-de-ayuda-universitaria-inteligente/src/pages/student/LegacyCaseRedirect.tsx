import React,{useEffect,useState} from 'react';
import {useNavigate,useParams} from 'react-router-dom';
import {request} from '../../services/api';
export function LegacyCaseRedirect(){const {id}=useParams();const navigate=useNavigate();const [error,setError]=useState('');useEffect(()=>{request<any>('/api/tickets/'+id).then(t=>{if(t.sourceConversationId)navigate('/app/chat?conversationId='+t.sourceConversationId,{replace:true});else setError('Este caso no tiene una conversación vinculada. Contacta a Administración.');}).catch(e=>setError(e.message));},[id]);return <p role={error?'alert':'status'}>{error||'Abriendo tu consulta…'}</p>;}
