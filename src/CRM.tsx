import React from 'react';
import {supabase} from './lib/supabase';
type Lead={id:string;contact_name:string;contact_email:string|null;stage:string;source:string|null;notes:string|null;organization_id:string|null;created_at:string};
const stages=['new','contacted','qualified','proposal','won','lost'];
export default function CRM(){
 const [leads,setLeads]=React.useState<Lead[]>([]),[busy,setBusy]=React.useState(false),[error,setError]=React.useState(''),[message,setMessage]=React.useState('');
 const [filter,setFilter]=React.useState(''),[stageFilter,setStageFilter]=React.useState('all');
 const [name,setName]=React.useState(''),[email,setEmail]=React.useState(''),[source,setSource]=React.useState(''),[stage,setStage]=React.useState('new');
 const load=React.useCallback(async()=>{const {data,error}=await supabase!.from('leads').select('id,contact_name,contact_email,stage,source,notes,organization_id,created_at').order('created_at',{ascending:false}).limit(200);if(error)setError(error.message);else{setLeads(data??[]);setError('')}},[]);
 React.useEffect(()=>{void load()},[load]);
 const add=async(e:React.FormEvent)=>{e.preventDefault();setBusy(true);setError('');setMessage('');const {error}=await supabase!.from('leads').insert({contact_name:name.trim(),contact_email:email.trim()||null,source:source.trim()||null,stage});if(error)setError(error.message);else{setName('');setEmail('');setSource('');setStage('new');setMessage('Lead created.');await load()}setBusy(false)};
 const change=async(id:string,next:string)=>{setBusy(true);setError('');const {error}=await supabase!.from('leads').update({stage:next}).eq('id',id);if(error)setError(error.message);else await load();setBusy(false)};
 const convert=async(l:Lead)=>{if(l.organization_id)return;if(!window.confirm('Create a customer record for '+l.contact_name+'?'))return;setBusy(true);setError('');setMessage('');const {error:conversionError}=await supabase!.rpc('convert_lead_to_customer',{p_lead_id:l.id});if(conversionError)setError(conversionError.message);else{setMessage('Customer created and lead linked.');await load()}
