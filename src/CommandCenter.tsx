import React from 'react';
import {Link} from 'react-router-dom';
import {supabase} from './lib/supabase';

type Lead={id:string;stage:string;contact_name:string;created_at:string};
type Request={id:string;tier:string;status:string;created_at:string};
type Appointment={id:string;title:string;starts_at:string;status:string};
type Task={id:string;title:string;due_at:string|null;completed_at:string|null};
type DashboardData={leads:Lead[];requests:Request[];appointments:Appointment[];tasks:Task[];customers:number;properties:number};
const initial:DashboardData={leads:[],requests:[],appointments:[],tasks:[],customers:0,properties:0};
const fmt=(date:string)=>new Date(date).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
const labels:Record<string,string>={energy_checkup:'Energy Checkup',performance_assessment:'Performance Assessment',advanced_diagnostics:'Advanced Diagnostics',optimization_verification:'Optimization & Verification'};
export default function CommandCenter(){
 const [data,setData]=React.useState(initial),[loading,setLoading]=React.useState(true),[error,setError]=React.useState('');
 const refresh=React.useCallback(async()=>{
  setLoading(true);setError('');
  if(!supabase){setError('Supabase is not configured.');setLoading(false);return;}
  const [leads,requests,appointments,tasks,customers,properties]=await Promise.all([
   supabase.from('leads').select('id,stage,contact_name,created_at').order('created_at',{ascending:false}).limit(500),
   supabase.from('service_requests').select('id,tier,status,created_at').order('created_at',{ascending:false}).limit(500),
   supabase.from('appointments').select('id,title,starts_at,status').order('starts_at',{ascending:true}).gte('starts_at',new Date().toISOString()).limit(100),
   supabase.from('tasks').select('id,title,due_at,completed_at').is('completed_at',null).order('due_at',{ascending:true,nullsFirst:false}).limit(100),
   supabase.from('organizations').select('id',{count:'exact',head:true}),
   supabase.from('properties').select('id',{count:'exact',head:true})
  ]);
  const failed=[leads,requests,appointments,tasks,customers,properties].find(result=>result.error);
  if(failed?.error){setError(failed.error.message);setLoading(false);return;}
  setData({leads:leads.data??[],requests:requests.data??[],appointments:appointments.data??[],tasks:tasks.data??[],customers:customers.count??0,properties:properties.count??0});
  setLoading(false);
 },[]);
 React.useEffect(()=>{void refresh()},[refresh]);
 const activeRequests=data.requests.filter(r=>!['completed','cancelled'].includes(r.status));
 const openLeads=data.leads.filter(l=>!['won','lost'].includes(l.stage));
 const upcoming=data.appointments.filter(a=>a.status!=='cancelled').slice(0,5);
 const pipeline=['new','contacted','qualified','proposal','won','lost'];
 return <section className="module command-center">
  <div className="command-heading"><div><p className="eyebrow">SYNRGY ENERGY MANAGEMENT · OPERATIONS</p><h1>Command Center</h1><p className="muted">Your live business overview, from first contact to completed assessment.</p></div><button className="refresh-button" onClick={()=>void refresh()} disabled={loading}>{loading?'Loading…':'Refresh data'}</button></div>
  {error&&<p className="error" role="alert">Unable to load dashboard: {error}</p>}
  <div className="command-metrics">
   <Link to="/admin/crm" className="metric-card"><span>Open leads</span><strong>{loading?'—':openLeads.length}</strong><small>Prospects in progress</small></Link>
   <Link to="/admin/customers" className="metric-card"><span>Customers</span><strong>{loading?'—':data.customers}</strong><small>Organizations on file</small></Link>
   <Link to="/admin/requests" className="metric-card"><span>Active service requests</span><strong>{loading?'—':activeRequests.length}</strong><small>Not completed or cancelled</small></Link>
   <Link to="/admin/appointments" className="metric-card"><span>Upcoming visits</span><strong>{loading?'—':data.appointments.filter(a=>a.status!=='cancelled').length}</strong><small>Scheduled from today onward</small></Link>
  </div>
  <div className="command-grid">
   <article className="command-panel"><div className="panel-heading"><h2>Sales pipeline</h2><Link to="/admin/crm">Open CRM →</Link></div><p className="muted">Most recent 500 leads; counts reflect loaded records.</p><div className="pipeline-list">{pipeline.map(stage=>{const count=data.leads.filter(l=>l.stage===stage).length;const total=data.leads.length;return <div className="pipeline-row" key={stage}><span className="stage-name">{stage}</span><div className="pipeline-track"><div style={{width:total?((count/total)*100)+'%':'0%'}}/></div><strong>{loading?'—':count}</strong></div>})}</div></article>
   <article className="command-panel"><div className="panel-heading"><h2>Upcoming appointments</h2><Link to="/admin/appointments">View schedule →</Link></div>{upcoming.length?upcoming.map(a=><div className="activity-row" key={a.id}><div><strong>{a.title}</strong><small>{fmt(a.starts_at)} · {new Date(a.starts_at).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})}</small></div><span className="status-chip">{a.status}</span></div>):<p className="panel-empty">{loading?'Loading appointments…':'No upcoming appointments.'}</p>}</article>
   <article className="command-panel"><div className="panel-heading"><h2>Service delivery</h2><Link to="/admin/requests">View requests →</Link></div>{data.requests.length?data.requests.slice(0,5).map(r=><div className="activity-row" key={r.id}><div><strong>{labels[r.tier]??r.tier}</strong><small>Created {fmt(r.created_at)}</small></div><span className="status-chip">{r.status.replaceAll('_',' ')}</span></div>):<p className="panel-empty">{loading?'Loading requests…':'No service requests yet.'}</p>}</article>
   <article className="command-panel"><div className="panel-heading"><h2>Operations snapshot</h2><Link to="/admin/properties">View properties →</Link></div><div className="ops-line"><span>Registered properties</span><strong>{loading?'—':data.properties}</strong></div><div className="ops-line"><span>Open tasks</span><strong>{loading?'—':data.tasks.length}</strong></div><div className="ops-line"><span>Completed requests (loaded)</span><strong>{loading?'—':data.requests.filter(r=>r.status==='completed').length}</strong></div>{data.tasks.slice(0,3).map(t=><div className="activity-row" key={t.id}><div><strong>{t.title}</strong><small>{t.due_at?'Due '+fmt(t.due_at):'No due date'}</small></div></div>)}<p className="muted snapshot-note">Task and request lists are capped for dashboard performance.</p></article>
  </div>
 </section>;
}
