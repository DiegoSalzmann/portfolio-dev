import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';
type EventItem={id:string;date:string;title:string};
function load():EventItem[]{try{const data:unknown=JSON.parse(localStorage.getItem('agenda-demo')??'[]');return Array.isArray(data)?data.filter((x):x is EventItem=>x&&typeof x.id==='string'&&typeof x.date==='string'&&typeof x.title==='string'):[];}catch{return [];}}
function Agenda(){
 const [items,setItems]=useState<EventItem[]>(load);
 const [title,setTitle]=useState('');const [date,setDate]=useState('');
 useEffect(()=>{try{localStorage.setItem('agenda-demo',JSON.stringify(items));}catch{/* Sessão continua em memória se armazenamento indisponível. */}},[items]);
 function add(e:React.FormEvent){e.preventDefault();if(!title.trim()||!date)return;setItems(old=>[...old,{id:crypto.randomUUID(),date,title:title.trim()}]);setTitle('');}
 const sorted=[...items].sort((a,b)=>a.date.localeCompare(b.date));
 return <main><div className="tag">DEMO REACT · TYPESCRIPT</div><h1>Minha agenda</h1><p>Planeje atividades e mantenha seus compromissos neste navegador.</p><form onSubmit={add}><label>Atividade<input value={title} onChange={e=>setTitle(e.target.value)} required maxLength={100}/></label><label>Data<input type="date" value={date} onChange={e=>setDate(e.target.value)} required/></label><button>Adicionar</button></form><h2>Compromissos</h2>{sorted.length===0?<p>Nenhum compromisso cadastrado.</p>:<ul>{sorted.map(item=><li key={item.id}><div><strong>{item.title}</strong><small>{item.date.split('-').reverse().join('/')}</small></div><button type="button" aria-label={'Remover '+item.title} onClick={()=>setItems(old=>old.filter(x=>x.id!==item.id))}>Remover</button></li>)}</ul>}</main>;
}
createRoot(document.getElementById('root')!).render(<Agenda/>);
