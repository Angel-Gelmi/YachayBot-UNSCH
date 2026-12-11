import React,{useState,useEffect} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {api} from '../../services/api';
import '../../sources.css';
export function StudentDashboard(){
 const [question,setQuestion]=useState(''),[recent,setRecent]=useState<any[]>([]),[error,setError]=useState('');
 const navigate=useNavigate();
 useEffect(()=>{api.getConversations().then(setRecent).catch(e=>setError(e.message));},[]);
 return <section className="sources-workspace"><header className="sources-heading"><div><h1>YachayBot UNSCH</h1><p>Respuestas para estudiantes y personas interesadas en la UNSCH, con fuentes oficiales.</p></div></header>
 <section className="source-panel"><h2>¿Qué necesitas saber?</h2><form className="composer" onSubmit={e=>{e.preventDefault();navigate('/app/chat?q='+encodeURIComponent(question));}}><label htmlFor="home-question">Tu consulta</label><textarea id="home-question" value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Pregunta qué dice un documento sobre un requisito o una fecha"/><button className="primary" disabled={!question.trim()}>Consultar con YachayBot</button></form></section>
 <section className="source-panel"><div className="sources-heading"><h2>Mis consultas recientes</h2><Link to="/app/consultas">Ver todas</Link></div>{error?<p role="alert">{error}</p>:recent.length?recent.slice(0,5).map(c=><Link className="recent-query" key={c.id} to={'/app/chat?conversationId='+c.id}>{c.title}<span>{new Date(c.updatedAt).toLocaleDateString('es-PE')}</span></Link>):<p>Tus conversaciones aparecerán aquí después de la primera pregunta.</p>}</section></section>;
}

