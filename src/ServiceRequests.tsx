import React from 'react';
import {supabase} from './lib/supabase';
type Org={id:string;name:string};
type Property={id:string;name:string;organization_id:string};
type Request={id:string;organization_id:string;property_id:string|null;tier:string;status:string;description:string|null;created_at:string};
const tiers=[['energy_checkup','Energy Checkup'],['performance_assessment','Energy Performance Assessment'],['advanced_diagnostics','Advanced Energy Diagnostics'],['optimization_verification','Energy Optimization & Verification']];
const statuses=['requested','reviewing','scheduled','in_progress','completed','cancelled'];
export default function ServiceRequests({customer=false}:{customer?:boolean}){
 const [orgs,setOrgs]=React.useState<Org[]>([]),[properties,setProperties]=React.useState<Property[]>([]),[requests,setRequests]=React.useState<Request[]>([]);
 const [org,setOrg]=React.useState(''),[property,setProperty]=React.useState(''),[tier,setTier]=React.useState(tiers[0][0]),[description,setDescription]=React.useState('');
 const [error,setError]=React.useState(''),[message,setMessage]=React.useState(''),[busy,setBusy]=React.useState(false);
 const load=React.useCallback(async()=>{const [a,b,c]=await Promise.all([
 supabase!.from('organizations').select('id,name').order('name'),
 supabase!.from('properties').select('id,name,organization_id').order('name'),
 supabase!.from('service_requests').select('id,organization_id,property_id,tier,status,description,created_at').order('created_at',{ascending:false}).limit(200)
 ]);const err=a.error||b.error||c.error;if(err){setError(err.message);return;}setOrgs(a.data??[]);setProperties(b.data??[]);setRequests(c.data??[]);setOrg(prev=>prev||a.data?.[0]?.id||'');setError('')},[]);
 React.useEffect(()=>{void load()},[load]);
 const filtered=properties.filter(p=>p.organization_id===org);
 const add=async(e:React.FormEvent)=>{e.preventDefault();setBusy(true);setError('');setMessage('');const result=await supabase!.from('service_requests').insert({organization_id:org,property_id:property||null,tier,description:description.trim()||null});if(result.error)setError(result.error.message);else{setDescription('');setProperty('');setMessage('Service request created.');await load()}setBusy(false)};
 const update=async(id:string,status:string)=>{setBusy(true);setError('');const result=await supabase!.from('service_requests').update({status}).eq('id',id);if(result.error)setError(result.error.message);else await load();setBusy(false)};
 return <section className="module"><p className="eyebrow">ENERGY SERVICES</p><h1>{customer?'My Requests':'Service Requests'}</h1><p className="muted">{customer?'Your requests and their current progress.':'Track each assessment from intake to completion.'}</p>
 {!customer&&<form className="record-form" onSubmit={add}><h2>New service request</h2><label>Customer<select required value={org} onChange={e=>{setOrg(e.target.value);setProperty('')}}>{orgs.length===0&&<option value="">Create a customer first</option>}{orgs.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}</select></label><label>Property<select value={property} onChange={e=>setProperty(e.target.value)}><option value="">Not assigned</option>{filtered.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Service<select value={tier} onChange={e=>setTier(e.target.value)}>{tiers.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label><label>Description<textarea value={description} onChange={e=>setDescription(e.target.value)} rows={3}/></label><button disabled={busy||!org}>Create request</button></form>}
 {error&&<p role="alert" className="error">{error}</p>}{message&&<p role="status">{message}</p>}
 <div className="records"><h2>Requests ({requests.length})</h2>{requests.length===0?<p className="muted">No service requests yet.</p>:requests.map(r=><div className="record" key={r.id}><strong>{tiers.find(t=>t[0]===r.tier)?.[1]||r.tier}</strong><p className="muted">{orgs.find(o=>o.id===r.organization_id)?.name||'Customer'} · {properties.find(p=>p.id===r.property_id)?.name||'Unassigned property'}</p>{r.description&&<p>{r.description}</p>}{customer?<small>Status: {r.status.replaceAll('_',' ')}</small>:<label>Status <select disabled={busy} value={r.status} onChange={e=>void update(r.id,e.target.value)}>{statuses.map(s=><option key={s} value={s}>{s.replaceAll('_',' ')}</option>)}</select></label>}</div>)}</div></section>
}
