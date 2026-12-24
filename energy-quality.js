/* SYNRGY educational data-quality screening; no data leaves the browser. */
document.addEventListener('DOMContentLoaded',()=>{
  const root=document.querySelector('[data-weather-model]');
  if(!root)return;
  const panel=root.querySelector('[data-quality]');
  const state=panel.querySelector('[data-quality-state]');
  const findings=panel.querySelector('[data-quality-findings]');
  const period=panel.querySelector('#quality-period');
  const fuel=panel.querySelector('#quality-fuel');
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function inspect(){
    const rows=[...root.querySelectorAll('[data-weather-rows] tr')].map(row=>[...row.querySelectorAll('input')].map(el=>el.value.trim()));
    if(rows.length!==12)return;
    const issues=[];
    const push=(severity,message)=>issues.push({severity,message});
    const missing=rows.flat().filter(v=>v==='').length;
    const bad=rows.flat().filter(v=>v!==''&&(!Number.isFinite(Number(v))||Number(v)<0||Number(v)>1000000)).length;
    if(missing)push('block',missing+' missing input'+(missing===1?'':'s')+'. All 12 months need kWh, HDD and CDD.');
    if(bad)push('block',bad+' invalid value'+(bad===1?'':'s')+'. Values must be finite and nonnegative.');
    if(period.value==='unknown')push('block','Billing-period alignment is unverified. Calendar-month weather may not match bill dates.');
    if(period.value==='billing')push('block','Billing periods differ from calendar months. Align weather and consumption periods before interpreting the model.');
    if(fuel.value==='unknown')push('block','Meter and energy-use coverage have not been confirmed.');
    if(fuel.value==='changed')push('block','Meter or energy-use scope changed during the year. The baseline may not be comparable.');
    if(!missing&&!bad){
      const kwh=rows.map(r=>Number(r[0])),hdd=rows.map(r=>Number(r[1])),cdd=rows.map(r=>Number(r[2]));
      const sorted=[...kwh].sort((a,b)=>a-b),median=(sorted[5]+sorted[6])/2;
      if(kwh.every(v=>v===0))push('block','All monthly kWh values are zero. A useful baseline cannot be established.');
      for(let i=0;i<12;i++){
        if(kwh[i]===0&&median>0)push('review',months[i]+' reports zero consumption; check for missing readings or a vacant building.');
        else if(median>0&&kwh[i]>median*2.5)push('review',months[i]+' consumption exceeds 2.5× the annual median. Confirm the bill and operating conditions.');
        if(hdd[i]>0&&cdd[i]>0&&Math.min(hdd[i],cdd[i])>Math.max(hdd[i],cdd[i])*0.8)push('review',months[i]+' has substantial heating and cooling degree days; verify the source and base temperature.');
      }
      const avg=kwh.reduce((a,b)=>a+b,0)/12;
      if(avg>0&&Math.max(...kwh)-Math.min(...kwh)<avg*.02)push('review','Consumption varies by less than 2% of the mean. Weather sensitivity may not be identifiable.');
    }
    findings.replaceChildren();
    if(issues.length===0){
      state.textContent='Inputs screened';state.dataset.level='pass';
      const p=document.createElement('p');p.textContent='No issues found by these basic checks. This is not a verified or calibrated model.';findings.append(p);
    }else{
      const blocks=issues.filter(x=>x.severity==='block').length;
      state.textContent=blocks?'Not ready for interpretation':'Review recommended';
      state.dataset.level=blocks?'block':'review';
      const ul=document.createElement('ul');
      for(const issue of issues){
        const li=document.createElement('li');li.textContent=issue.message;li.dataset.severity=issue.severity;ul.append(li);
      }
      findings.append(ul);
    }
    root.dispatchEvent(new Event('synrgy:quality-updated'));
  }
  root.addEventListener('input',inspect);
  root.addEventListener('change',inspect);
  inspect();
});
