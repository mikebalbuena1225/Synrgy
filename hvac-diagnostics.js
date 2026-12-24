document.addEventListener('DOMContentLoaded',()=>{
 const root=document.querySelector('[data-hvac-diagnostics]');if(!root)return;
 const get=id=>root.querySelector('#hvac-'+id);
 const fields=['name','schedule','runtime','days','kw','rate','sat','rat','mode','coverage'];
 const status=root.querySelector('[data-hvac-status]');
 const out={energy:root.querySelector('[data-hvac-energy]'),extra:root.querySelector('[data-hvac-extra]'),cost:root.querySelector('[data-hvac-cost]'),delta:root.querySelector('[data-hvac-delta]')};
 const findings=root.querySelector('[data-hvac-findings]');
 const reset=message=>{status.textContent=message;Object.values(out).forEach(el=>el.textContent='—');findings.replaceChildren();const p=document.createElement('p');p.textContent='No diagnosis or savings claim is available from these inputs.';findings.append(p)};
 const number=(key,min,max)=>{const input=get(key),v=input.value.trim();if(v==='')return null;const n=Number(v);return Number.isFinite(n)&&n>=min&&n<=max?n:null};
 const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2}).format(n);
 function analyze(){
  const schedule=number('schedule',0,24),runtime=number('runtime',0,24),days=number('days',1,31),kw=number('kw',0,1000),rate=number('rate',0,200),sat=number('sat',-40,150),rat=number('rat',-40,150);
  if([schedule,runtime,days,kw,rate,sat,rat].some(x=>x===null)||!Number.isInteger(days)){reset('Check all inputs and their allowed ranges.');return}
  if(get('coverage').value!=='verified'){reset('Analysis withheld: confirm comparable schedule and runtime periods.');return}
  const extra=Math.max(0,runtime-schedule),kwh=runtime*days*kw,cost=extra*days*kw*rate/100,delta=rat-sat;
  out.energy.textContent=kwh.toLocaleString('en-US',{maximumFractionDigits:1})+' kWh / '+days+' days';
  out.extra.textContent=extra.toFixed(1)+' h/day';
  out.cost.textContent=money(cost)+' / '+days+' days';
  out.delta.textContent=(delta>=0?'+':'')+delta.toFixed(1)+' °F';
  status.textContent='Screening complete — review findings, not confirmed faults.';
  const notes=[];
  if(extra>0)notes.push('Observed runtime exceeds scheduled hours by '+extra.toFixed(1)+' h/day. Investigate overrides, setback, ventilation, safety sequences and occupancy before labeling it unnecessary.');
  else notes.push('Observed runtime does not exceed entered scheduled hours. This does not prove the schedule or equipment is optimized.');
  if(get('mode').value==='cooling'){
   if(delta<=0)notes.push('Return air is not warmer than supply air during expected cooling. Verify sensor accuracy, operating state and whether cooling was actually commanded.');
   else notes.push('Supply air is '+delta.toFixed(1)+' °F cooler than return air. This is an observation, not proof of cooling capacity or efficiency.');
  }else if(get('mode').value==='heating'){
   if(delta>=0)notes.push('Supply air is not warmer than return air during expected heating. Verify sensor accuracy, operating state and heating demand.');
   else notes.push('Supply air is '+Math.abs(delta).toFixed(1)+' °F warmer than return air. This is not a heating capacity test.');
  }else notes.push('Operating mode is unconfirmed. Temperature difference is reported without a heating/cooling interpretation.');
  notes.push('Illustrative cost assumes constant fan kW and that every hour above schedule could be eliminated. Actual avoidable runtime and savings have not been established.');
  findings.replaceChildren();const list=document.createElement('ul');for(const note of notes){const li=document.createElement('li');li.textContent=note;list.append(li)}findings.append(list);
 }
 root.querySelector('[data-hvac-analyze]').addEventListener('click',analyze);
 root.querySelector('[data-hvac-reset]').addEventListener('click',()=>{get('name').value='AHU-1';get('schedule').value='10';get('runtime').value='14';get('days').value='7';get('kw').value='5';get('rate').value='20';get('sat').value='55';get('rat').value='74';get('mode').value='cooling';get('coverage').value='unknown';reset('Confirm schedule coverage, then analyze.')});
 for(const key of fields){get(key).addEventListener('input',()=>reset('Inputs changed. Analyze again to refresh the results.'));get(key).addEventListener('change',()=>reset('Inputs changed. Analyze again to refresh the results.'))}
});
