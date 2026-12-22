import React from 'react';
import {supabase} from './lib/supabase';
type Lead={id:string;contact_name:string;contact_email:string|null;stage:string;source:string|null;notes:string|null;created_at:string};
const stages=['new','contacted','qualified','proposal','won','lost'];
export default function CRM(){
 const [leads,setLeads]=React.useState<Lead[]>([]),[busy,setBusy]=React.useState(false),[error,setError]=React.useState(''),[message,setMessage]=React.useState('');
 const [name,setName]=React.useState(''),[email,setEmail]=React.useState(''),[source,setSource]=React.useState(''),[stage,setStage]=React.useState('new');
 const load=React.useCallback(async()=>{const {data,error}=await supabase!.from('leads').select('id,contact_name,contact_email,stage,source,notes,created_at').order('created_at',{ascending:false}).limit(200);if(error)setError(error.message);else{setLeads(data??[]);setError('')}},[]);
 React.useEffect(()=>{void load()},[load]);
 const add=async(e:React.FormEvent)=>{e.preventDefault();setBusy(true);setError('');setMessage('');const {error}=await supabase!.from('leads').insert({contact_name:name.trim(),contact_email:email.trim()||null,source:source.trim()||null,stage});if(error)setError(error.message);else{setName('');setEmail('');setSource('');setStage('new');setMessage('Lead created.');await load()}setBusy(false)};
 const change=async(id:string,next:string)=>{setBusy(true);setError('');const {error}=await supabase!.from('leads').update({stage:next}).eq('id',id);if(error)setError(error.message);else await load();setBusy(false)};
 return <section className="module"><p className="eyebrow">SALES PIPELINE</p><h1>CRM · Leads</h1><p className="muted">Manage incoming prospects and track their stage. Data is saved to SYNRGY's development database.</p>
 <form className="record-form" onSubmit={add}><h2>New lead</h2><label>Contact name<input required maxLength={160} value={name} onChange={e=>setName(e.target.value)}/></label><label>Email<input type="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Source<input maxLength={100} value={source} onChange={e=>setSource(e.target.value)} placeholder="Referral, website…"/></label><label>Stage<select value={stage} onChange={e=>setStage(e.target.value)}>{stages.map(s=><option key={s} value={s}>{s}</option>)}</select></label><button disabled={busy||!name.trim()}>Add lead</button></form>
 {error&&<p role="alert" className="error">{error}</p>}{message&&<p role="status">{message}</p>}
 <div className="records"><h2>Pipeline ({leads.length})</h2>{leads.length===0?<p className="muted">No leads yet.</p>:<div className="table-scroll"><table><thead><tr><th>Contact</th><th>Email</th><th>Source</th><th>Stage</th></tr></thead><tbody>{leads.map(l=><tr key={l.id}><td>{l.contact_name}</td><td>{l.contact_email||'—'}</td><td>{l.source||'—'}</td><td><select aria-label={'Stage for '+l.contact_name} disabled={busy} value={l.stage} onChange={e=>void change(l.id,e.target.value)}>{stages.map(s=><option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div>}</div></section>
}
