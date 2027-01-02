import React from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter, Navigate, NavLink, Route, Routes, useNavigate} from 'react-router-dom';
import {type User} from '@supabase/supabase-js';
import {supabase, configured} from './lib/supabase';
import './styles.css';
import CRM from './CRM';
import WebsiteInquiries from './WebsiteInquiries';
import CommandCenter from './CommandCenter';
import ServiceRequests from './ServiceRequests';
import Appointments from './Appointments';
import Assessments from './Assessments';
import {Customers, Properties} from './Records';

type Role = 'owner'|'admin'|'technician'|'customer';
type Identity = {user:User;role:Role};
const adminLinks=[['/admin','Command Center'],['/admin/crm','CRM & Leads'],['/admin/inquiries','Website Inquiries'],['/admin/customers','Customers'],['/admin/properties','Properties'],['/admin/requests','Service Requests'],['/admin/appointments','Appointments'],['/admin/assessments','Assessments']];
const adminGroups=[{name:'Operations',links:adminLinks.slice(0,3)},{name:'Customers & Properties',links:adminLinks.slice(3,5)},{name:'Field Services',links:adminLinks.slice(5)}];
const customerLinks=[['/portal','Overview'],['/portal/properties','My Properties'],['/portal/requests','My Requests'],['/portal/appointments','My Appointments'],['/portal/documents','Documents'],['/portal/assessments','My Assessments']];

function App(){
 const recovery=window.location.pathname==='/reset-password'||new URLSearchParams(window.location.hash.slice(1)).get('type')==='recovery';
 const [identity,setIdentity]=React.useState<Identity|null>(null);
 const [loading,setLoading]=React.useState(true);
 const [error,setError]=React.useState('');
 React.useEffect(()=>{
  let alive=true;
  const load=async()=>{
   if(!supabase){if(alive)setLoading(false);return;}
   const {data:{user},error:authError}=await supabase.auth.getUser();
   if(!alive)return;
   if(authError||!user){setIdentity(null);setLoading(false);return;}
   // Staff membership is server-controlled, never read from user-editable metadata.
   const staff=await supabase.from('staff_members').select('role').eq('user_id',user.id).maybeSingle();
   if(!alive)return;
   if(staff.error){setError('Unable to verify your account permissions.');setLoading(false);return;}
   if(staff.data){setIdentity({user,role:staff.data.role as Role});setLoading(false);return;}
   const member=await supabase.from('organization_members').select('organization_id').eq('user_id',user.id).limit(1);
   if(!alive)return;
   if(member.error){setError('Unable to verify your customer membership.');setLoading(false);return;}
   setIdentity(member.data?.length?{user,role:'customer'}:null);
   if(!member.data?.length)setError('Your account has no assigned access. Contact SYNRGY support.');
   setLoading(false);
  };
  void load();
  const {data:listener}=supabase?.auth.onAuthStateChange(()=>{setError('');setLoading(true);void load()})??{data:null};
  return()=>{alive=false;listener?.subscription.unsubscribe()};
 },[]);
 if(!configured)return <div className="setup"><h1>SYNRGY Platform</h1><p>Development setup required. Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to enable sign-in.</p><p>No customer data is being accessed.</p></div>;
 if(recovery)return <ResetPassword/>;
 if(loading)return <div className="setup" role="status">Checking your account…</div>;
 if(error)return <div className="setup" role="alert"><h1>Account access</h1><p>{error}</p><button onClick={()=>void supabase?.auth.signOut()}>Sign out</button></div>;
 return <Routes>
  <Route path="/login" element={identity?<Navigate to={identity.role==='customer'?'/portal':'/admin'} replace/>:<Login/>}/>
  <Route path="/admin/*" element={identity&&identity.role!=='customer'?<Workspace identity={identity} kind="admin"/>:<Navigate to={identity?'/portal':'/login'} replace/>}/>
  <Route path="/portal/*" element={identity&&identity.role==='customer'?<Workspace identity={identity} kind="customer"/>:<Navigate to={identity?'/admin':'/login'} replace/>}/>
  <Route path="*" element={<Navigate to={identity?(identity.role==='customer'?'/portal':'/admin'):'/login'} replace/>}/>
 </Routes>;
}
function ResetPassword(){
 const [ready,setReady]=React.useState(false),[password,setPassword]=React.useState(''),[confirm,setConfirm]=React.useState(''),[message,setMessage]=React.useState(''),[busy,setBusy]=React.useState(false);
 React.useEffect(()=>{if(!supabase)return;let alive=true;const hash=new URLSearchParams(window.location.hash.slice(1));const isRecoveryLink=hash.get('type')==='recovery'||new URLSearchParams(window.location.search).has('code');const {data}=supabase.auth.onAuthStateChange((event,session)=>{if(!alive)return;if(event==='PASSWORD_RECOVERY'&&session){setReady(true);setMessage('')}else if(event==='SIGNED_OUT'){setReady(false)}});void supabase.auth.getSession().then(({data:sessionData,error})=>{if(!alive)return;if(error)setMessage(error.message);else if(isRecoveryLink&&sessionData.session){setReady(true);setMessage('')}else if(!sessionData.session)setMessage('Open the password recovery link from your email. If it expired, request a new link.');else setMessage('Request a password recovery email to authorize a password change.')});return()=>{alive=false;data.subscription.unsubscribe()}},[]);
 const submit=async(e:React.FormEvent)=>{e.preventDefault();if(password!==confirm){setMessage('Passwords do not match.');return}if(password.length<12){setMessage('Use at least 12 characters.');return}setBusy(true);setMessage('');try{const {error}=await supabase!.auth.updateUser({password});if(error)setMessage(error.message);else{await supabase!.auth.signOut();window.location.replace('/login')}}catch{setMessage('Unable to update your password. Please try again.')}finally{setBusy(false)}};
 return <main className="login"><div className="login-card"><h1>Set your password</h1><p>Choose a new password for your SYNRGY account.</p>{ready&&<form onSubmit={submit}><label>New password<input type="password" autoComplete="new-password" minLength={12} required value={password} onChange={e=>setPassword(e.target.value)}/></label><label>Confirm password<input type="password" autoComplete="new-password" minLength={12} required value={confirm} onChange={e=>setConfirm(e.target.value)}/></label><button disabled={busy}>Save password</button></form>}{message&&<p role="status">{message}</p>}<a href="/login">Back to sign in</a><p><small>Recovery links must be opened on the same SYNRGY portal domain used to request them.</small></p></div></main>;
}
function Login(){
 const [email,setEmail]=React.useState('');const [password,setPassword]=React.useState('');
 const [message,setMessage]=React.useState('');const [busy,setBusy]=React.useState(false);
 const submit=async(e:React.FormEvent)=>{e.preventDefault();setBusy(true);setMessage('');const {error}=await supabase!.auth.signInWithPassword({email,password});if(error)setMessage(error.message);setBusy(false)};
 const reset=async()=>{if(!email){setMessage('Enter your email address first.');return;}setBusy(true);try{const {error}=await supabase!.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+'/reset-password'});setMessage(error?error.message:'If this account exists, password recovery instructions will be sent. Check your inbox and spam folder.')}catch{setMessage('Password recovery is temporarily unavailable. Please try again.')}finally{setBusy(false)}};
 return <main className="login"><div className="login-card"><div className="logo">S<span>YNRGY</span></div><p className="eyebrow">SECURE ACCOUNT ACCESS</p><h1>Welcome back</h1><p>Sign in to your SYNRGY workspace.</p><form onSubmit={submit}><label>Email<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={busy} type="submit">Sign in</button></form><button className="text-button" disabled={busy} onClick={()=>void reset()}>Forgot password?</button>{message&&<p role="status">{message}</p>}<small>Accounts are currently invitation-only.</small></div></main>;
}
function Workspace({identity,kind}:{identity:Identity;kind:'admin'|'customer'}){
 const links=kind==='admin'?adminLinks:customerLinks;const navigate=useNavigate();
 const [menuOpen,setMenuOpen]=React.useState(false);const [search,setSearch]=React.useState('');
 const groups=kind==='admin'?adminGroups:[{name:'My Account',links}];
 const matches=links.filter(([,label])=>label.toLowerCase().includes(search.trim().toLowerCase()));
 const go=(href:string)=>{navigate(href);setSearch('');setMenuOpen(false)};
 return <div className="app-shell"><aside className={menuOpen?'sidebar sidebar-open':'sidebar'}><div className="sidebar-brand"><div className="logo">S<span>YNRGY</span></div><button className="sidebar-close" aria-label="Close navigation" onClick={()=>setMenuOpen(false)}>×</button></div><p className="sidebar-sub">{kind==='admin'?'BUSINESS OPERATIONS':'MY ENERGY PORTAL'}</p><nav aria-label="Primary">{groups.map(group=><div className="nav-group" key={group.name}><p className="nav-heading">{group.name}</p>{group.links.map(([href,label])=><NavLink key={href} to={href} onClick={()=>setMenuOpen(false)} end={href==='/admin'||href==='/portal'}>{label}</NavLink>)}</div>)}</nav><div className="sidebar-bottom">{kind==='admin'&&<button type="button" onClick={()=>window.open('https://synrgyenergy.com/', '_blank', 'noopener,noreferrer')}>View Public Website</button>}<span title={identity.user.email}>{identity.user.email}</span><button onClick={async()=>{await supabase!.auth.signOut();navigate('/login')}}>Sign out</button></div></aside>{menuOpen&&<button className="sidebar-backdrop" aria-label="Close navigation" onClick={()=>setMenuOpen(false)}/>}<main className="workspace"><header className="workspace-topbar"><div className="topbar-start"><button className="mobile-menu" aria-label="Open navigation" onClick={()=>setMenuOpen(true)}>☰</button><span>{kind==='admin'?'SYNRGY Operations':'Customer Portal'}</span></div><div className="topbar-actions"><div className="workspace-search"><input aria-label="Search workspace modules" placeholder="Find a workspace…" value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&matches.length)go(matches[0][0]);if(e.key==='Escape')setSearch('')}}/>{search.trim()&&<div className="search-results" role="listbox">{matches.length?matches.map(([href,label])=><button key={href} onClick={()=>go(href)}>{label}</button>):<p>No matching workspace</p>}</div>}</div><span className="role">{identity.role}</span></div></header><Routes>{links.map(([href,label])=><Route key={href} path={href.slice((kind==='admin'?'/admin':'/portal').length).replace(/^\//,'')||'/'} element={kind==='admin'&&href==='/admin'?<CommandCenter/>:kind==='admin'&&href==='/admin/crm'?<CRM/>:kind==='admin'&&href==='/admin/inquiries'?<WebsiteInquiries/>:kind==='admin'&&href==='/admin/customers'?<Customers/>:href==='/admin/properties'?<Properties/>:href==='/portal/properties'?<Properties customer/>:href==='/admin/requests'?<ServiceRequests/>:href==='/portal/requests'?<ServiceRequests customer/>:href==='/admin/appointments'?<Appointments/>:href==='/admin/assessments'?<Assessments/>:href==='/portal/assessments'?<Assessments customer/>:href==='/portal/appointments'?<Appointments customer/>:<Module title={label} kind={kind}/>}/>)}<Route path="*" element={<Navigate to={kind==='admin'?'/admin':'/portal'} replace/>}/></Routes></main></div>;
}
function Module({title,kind}:{title:string;kind:'admin'|'customer'}){
 return <section className="module"><p className="eyebrow">{kind==='admin'?'SYNRGY OPERATIONS':'MY SYNRGY'}</p><h1>{title}</h1><p className="muted">This module is under development. No example records are being presented as real customer data.</p><div className="empty"><strong>{title} workspace</strong><p>Account access is protected. Data management and workflow features will be enabled after database migrations and authorization tests.</p></div></section>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><BrowserRouter><App/></BrowserRouter></React.StrictMode>);
