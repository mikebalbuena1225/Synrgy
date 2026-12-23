import React from 'react';
import {supabase} from './lib/supabase';

type Inquiry={id:string;name:string;email:string;postal_code:string;concern:string;details:string;status:'new'|'contacted'|'closed';created_at:string};
const statuses:Inquiry['status'][]=['new','contacted','closed'];

export default function WebsiteInquiries(){
 const [items,setItems]=React.useState<Inquiry[]>([]);
 const [loading,setLoading]=React.useState(true);
 const [busy,setBusy]=React.useState<string|null>(null);
 const [error,setError]=React.useState('');
 const [notice,setNotice]=React.useState('');
 const [filter,setFilter]=React.useState('all');
 const [search,setSearch]=React.useState('');
 const load=React.useCallback(async()=>{
  setLoading(true);
  const {data,error:loadError}=await supabase!.from('website_inquiries').select('id,name,email,postal_code,concern,details,status,created_at').order('created_at',{ascending:false}).limit(250);
  if(loadError)setError(loadError.message);
  else {setItems((data??[]) as Inquiry[]);setError('');}
  setLoading(false);
 },[]);
 React.useEffect(()=>{void load()},[load]);
 const update=async(item:Inquiry,status:Inquiry['status'])=>{
  setBusy(item.id);setError('');setNotice('');
  const {data,error:updateError}=await supabase!.from('website_inquiries').update({status}).eq('id',item.id).select('id,status').single();
  if(updateError)setError(updateError.message);
  else if(data){setItems(current=>current.map(row=>row.id===item.id?{...row,status:data.status as Inquiry['status']}:row));setNotice('Inquiry status updated.');}
  setBusy(null);
 };
 const visible=items.filter(item=>(filter==='all'||item.status===filter)&&[item.name,item.email,item.concern,item.postal_code,item.details].some(value=>value.toLowerCase().includes(search.trim().toLowerCase())));
 return <section className="module"><p className="eyebrow">WEBSITE / CUSTOMER INTAKE</p><h1>Website inquiries</h1><p className="muted">Review requests submitted through the public website. This inbox shows up to 250 recent inquiries; it does not automatically send email or create CRM leads.</p>
 <div className="inquiry-toolbar"><label>Search inquiries<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Name, email, concern, ZIP…" /></label><label>Status<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All statuses</option>{statuses.map(status=><option key={status} value={status}>{status}</option>)}</select></label><button type="button" onClick={()=>void load()} disabled={loading||busy!==null}>Refresh</button></div>
 {error&&<p role="alert" className="error">{error}</p>}{notice&&<p role="status">{notice}</p>}
 {loading?<p role="status">Loading inquiries…</p>:<><p className="muted">{visible.length} matching inquiries · {items.filter(item=>item.status==='new').length} new in loaded results</p>{visible.length===0?<div className="empty">No inquiries match these filters.</div>:<div className="inquiry-list">{visible.map(item=><article className="inquiry-card" key={item.id}><div className="inquiry-card-head"><div><p className="eyebrow">{item.concern}</p><h2>{item.name}</h2><p className="muted">{new Date(item.created_at).toLocaleString()} · ZIP {item.postal_code}</p></div><span className="status-chip">{item.status}</span></div><p><a href={'mailto:'+encodeURIComponent(item.email)}>{item.email}</a></p><div className="inquiry-details"><strong>Customer message</strong><p>{item.details||'No additional details provided.'}</p></div><label className="inquiry-status">Inquiry status<select value={item.status} disabled={busy!==null} onChange={e=>void update(item,e.target.value as Inquiry['status'])}>{statuses.map(status=><option key={status} value={status}>{status}</option>)}</select></label></article>)}</div>}</>}
 </section>;
}
