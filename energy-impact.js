document.addEventListener('DOMContentLoaded',()=>{const data=[[2015,12.65],[2016,12.55],[2017,12.89],[2018,12.87],[2019,13.01],[2020,13.15],[2021,13.66],[2022,15.04],[2023,16.00],[2024,16.48],[2025,17.23]];const bars=document.querySelector('[data-price-bars]');if(bars){for(const [year,price] of data){const item=document.createElement('div');item.className='impact-bar-item';const value=document.createElement('span');value.className='impact-bar-value';value.textContent=price.toFixed(2)+'¢';const bar=document.createElement('div');bar.className='impact-bar';bar.style.height=(price/18*100).toFixed(2)+'%';const label=document.createElement('span');label.className='impact-bar-year';label.textContent=year;item.append(value,bar,label);bars.append(item)}}const calc=document.querySelector('[data-impact-calc]');if(!calc)return;const annual=calc.querySelector('#annual-cost'),share=calc.querySelector('#waste-share'),years=calc.querySelector('#years'),out=calc.querySelector('[data-total]'),formula=calc.querySelector('[data-formula]'),shareOut=calc.querySelector('#waste-output');const dollars=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);function update(){const cost=Math.max(0,Math.min(100000,Number(annual.value)||0));const pct=Number(share.value)||0;const duration=Number(years.value)||1;const perYear=cost*pct/100;shareOut.textContent=pct+'%';out.textContent=dollars(perYear*duration);formula.textContent=dollars(perYear)+' per year × '+duration+' '+(duration===1?'year':'years')}[annual,share,years].forEach(el=>el.addEventListener('input',update));update()});

document.addEventListener('DOMContentLoaded',()=>{
 const dollars=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
 const model=document.querySelector('[data-bill-model]');
 if(model){
  const get=id=>model.querySelector('#'+id);
  const zip=get('bill-zip'),kwh=get('electric-kwh'),rate=get('electric-rate'),fuel=get('heating-fuel'),fuelMonthly=get('fuel-monthly'),fields=model.querySelector('[data-fuel-fields]');
  const update=()=>{
   const electric=Math.max(0,Math.min(100000,Number(kwh.value)||0))*Math.max(0,Math.min(200,Number(rate.value)||0))/100;
   const additional=fuel.value==='electric'?0:Math.max(0,Math.min(100000,Number(fuelMonthly.value)||0));
   fields.hidden=fuel.value==='electric';
   const monthly=electric+additional;
   model.querySelector('[data-bill-annual]').textContent=dollars(monthly*12);
   model.querySelector('[data-bill-monthly]').textContent=dollars(monthly)+' per month';
   model.querySelector('[data-bill-note]').textContent='Illustration from your entered values, assuming 12 identical months. '+(fuel.value==='electric'?'Electric heating is included in the electricity amount.':'Additional heating fuel spending is included separately.');
   model.querySelector('[data-bill-location]').textContent=/^\d{5}$/.test(zip.value)?'ZIP '+zip.value+' (no automatic rate lookup)':'Not specified';
  };
  [zip,kwh,rate,fuel,fuelMonthly].forEach(el=>el.addEventListener('input',update));update();
 }
 const upgrades=document.querySelector('[data-upgrades]');
 if(upgrades){
  for(const kind of ['seal','storm','replace']){
   const cost=upgrades.querySelector('#'+kind+'-cost'),save=upgrades.querySelector('#'+kind+'-save'),output=upgrades.querySelector('[data-payback="'+kind+'"]');
   const update=()=>{
    if(cost.value===''||save.value===''){output.textContent='Enter both values to compare.';return}
    const c=Number(cost.value),s=Number(save.value);
    if(!Number.isFinite(c)||!Number.isFinite(s)||c<0||s<0||c>1000000||s>1000000){output.textContent='Enter valid nonnegative amounts.';return}
    output.textContent=s===0?'No payback from energy savings at this assumption.':'Simple payback: '+(c/s).toFixed(1)+' years. 10-year net energy savings: '+dollars(s*10-c)+'.';
   };
   [cost,save].forEach(el=>el.addEventListener('input',update));update();
  }
 }
});


document.addEventListener('DOMContentLoaded',()=>{
 const root=document.querySelector('[data-building-profile]');if(!root)return;
 const ids=['building-region','building-age','building-windows','building-hvac','building-comfort'];
 const inputs=Object.fromEntries(ids.map(id=>[id,root.querySelector('#'+id)]));
 function update(){
  const region=inputs['building-region'].value,age=inputs['building-age'].value,windows=inputs['building-windows'].value,hvac=inputs['building-hvac'].value,comfort=inputs['building-comfort'].value;
  let headline,explanation,measures;
  if(windows==='drafty'){
   headline='Investigate the envelope first.';
   explanation='Reported drafts or condensation are reasons to check window assemblies, air leakage paths, and moisture conditions. Replacement may not be the first or most cost-effective action.';
   measures='Window condition survey; air-leakage inspection; indoor humidity; room-by-room temperatures.';
  }else if(hvac==='long'){
   headline='Check HVAC operation and load.';
   explanation='Long runtimes can be normal in extreme weather, but may also indicate airflow, controls, maintenance, sizing, or envelope issues. A technician should verify before equipment changes.';
   measures='Outdoor and indoor temperatures; thermostat setpoints; equipment runtimes; airflow and maintenance records.';
  }else if(comfort==='uneven'){
   headline='Map the comfort differences.';
   explanation='Room-to-room temperature differences can involve solar exposure, distribution, insulation, and control zoning. Identify when and where they occur.';
   measures='Room temperature logging; supply and return airflow; thermostat location; solar exposure.';
  }else if(age==='older'){
   headline='Establish an envelope and system baseline.';
   explanation='An older construction date can justify reviewing insulation, air sealing, windows, and equipment history, but age alone does not establish inefficiency.';
   measures='Construction and retrofit history; utility bills; envelope survey; HVAC nameplate and controls.';
  }else{
   headline='Start with bills and operating patterns.';
   explanation='Without a clear symptom, compare seasonal usage, occupancy, operating schedules, and equipment behavior before selecting upgrades.';
   measures='12 months of bills; occupied and unoccupied schedules; heating fuel; equipment inventory.';
  }
  if(region==='cold')explanation+=' In a cold-winter climate, review heating season patterns.';
  if(region==='hot')explanation+=' In a cooling-dominant climate, review summer cooling and solar gain.';
  if(region==='mild')explanation+=' In a mild climate, compare weather-sensitive and year-round loads.';
  root.querySelector('[data-profile-headline]').textContent=headline;
  root.querySelector('[data-profile-explanation]').textContent=explanation;
  root.querySelector('[data-profile-measures]').textContent=measures;
 }
 Object.values(inputs).forEach(el=>el.addEventListener('change',update));update();
});


document.addEventListener('DOMContentLoaded',()=>{
 const root=document.querySelector('[data-monthly]');if(!root)return;
 const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const fields=root.querySelector('[data-month-inputs]'),bars=root.querySelector('[data-month-bars]');
 const inputs=[];
 for(const month of months){
  const label=document.createElement('label');label.textContent=month;
  const input=document.createElement('input');input.type='number';input.min='0';input.max='100000';input.step='1';input.placeholder='—';input.setAttribute('aria-label',month+' energy spending in dollars');label.append(input);fields.append(label);inputs.push(input);
 }
 const fmt=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
 function update(){
  const entries=inputs.map((el,i)=>({month:months[i],value:el.value.trim()===''?null:Number(el.value)}));
  const valid=entries.filter(x=>x.value!==null&&Number.isFinite(x.value)&&x.value>=0&&x.value<=100000);
  const sum=valid.reduce((n,x)=>n+x.value,0),avg=valid.length?sum/valid.length:0;
  root.querySelector('[data-month-total]').textContent=valid.length===12?fmt(sum):fmt(sum)+' entered';
  root.querySelector('[data-month-average]').textContent=valid.length?fmt(avg):'—';
  const highest=valid.length?valid.reduce((a,b)=>b.value>a.value?b:a):null;
  root.querySelector('[data-month-high]').textContent=highest?highest.month+' '+fmt(highest.value):'—';
  const max=Math.max(1,...valid.map(x=>x.value));bars.replaceChildren();
  for(const item of entries){
   const col=document.createElement('div');col.className='impact-month-col';
   const bar=document.createElement('span');bar.className='impact-month-bar';bar.style.height=item.value===null?'0%':Math.max(2,item.value/max*100)+'%';
   const label=document.createElement('small');label.textContent=item.month;
   col.append(bar,label);bars.append(col);
  }
  root.querySelector('[data-month-insight]').textContent=valid.length<2?'Enter at least two months to see your spending pattern.':valid.length<12?'You have entered '+valid.length+' of 12 months. Totals are incomplete.':'All 12 months entered. Compare the seasonal highs with heating and cooling demand, billing days, and rates before interpreting causes.';
 }
 inputs.forEach(x=>x.addEventListener('input',update));update();
});


document.addEventListener('DOMContentLoaded',()=>{
 const root=document.querySelector('[data-region-model]');if(!root)return;
 const rates={NJ:22.48,NY:26.39,PA:19.29,CT:29.31};
 const state=root.querySelector('#region-state'),usage=root.querySelector('#region-kwh');
 const dollars=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
 function update(){
  const rate=rates[state.value],kwh=Math.max(0,Math.min(100000,Number(usage.value)||0));
  root.querySelector('[data-region-rate]').textContent=rate.toFixed(2)+'¢';
  root.querySelector('[data-region-annual]').textContent=dollars(kwh*12*rate/100);
  root.querySelector('[data-region-delta]').textContent='At '+kwh.toLocaleString('en-US')+' kWh per month for 12 months, using a statewide annual average—not your utility tariff.';
 }
 [state,usage].forEach(el=>el.addEventListener('input',update));
 root.querySelector('[data-use-region-rate]').addEventListener('click',()=>{
  const bill=document.querySelector('[data-bill-model]'),field=bill?.querySelector('#electric-rate');
  if(!field)return;
  field.value=rates[state.value].toFixed(2);field.dispatchEvent(new Event('input',{bubbles:true}));
  document.querySelector('#bill-explorer')?.scrollIntoView({behavior:'smooth',block:'start'});
 });
 update();
});


document.addEventListener('DOMContentLoaded',()=>{
 const root=document.querySelector('[data-weather-model]');if(!root)return;
 const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 const tbody=root.querySelector('[data-weather-rows]'),inputs=[];
 for(const month of months){
  const tr=document.createElement('tr'),th=document.createElement('th');th.scope='row';th.textContent=month;tr.append(th);
  const row=[];
  for(const field of ['kWh','HDD','CDD']){
   const td=document.createElement('td'),input=document.createElement('input');
   input.type='number';input.min='0';input.max='1000000';input.step='any';input.placeholder='—';input.setAttribute('aria-label',month+' '+field);
   td.append(input);tr.append(td);row.push(input);
  }
  tbody.append(tr);inputs.push(row);
 }
 const status=root.querySelector('[data-weather-status]'),eq=root.querySelector('[data-weather-equation]'),base=root.querySelector('[data-weather-base]'),fit=root.querySelector('[data-weather-fit]'),detail=root.querySelector('[data-weather-detail]'),deviations=root.querySelector('[data-weather-deviations]');
 const reset=message=>{status.textContent=message;eq.textContent='Model: monthly kWh = base load + heating sensitivity × HDD + cooling sensitivity × CDD.';base.textContent='—';fit.textContent='—';detail.textContent='A baseline needs consistent consumption and weather inputs.';deviations.replaceChildren()};
 function solve(A,b){
  const n=b.length,mat=A.map((row,i)=>[...row,b[i]]);
  for(let col=0;col<n;col++){
   let pivot=col;for(let i=col+1;i<n;i++)if(Math.abs(mat[i][col])>Math.abs(mat[pivot][col]))pivot=i;
   if(Math.abs(mat[pivot][col])<1e-8)return null;
   [mat[pivot],mat[col]]=[mat[col],mat[pivot]];
   const scale=mat[col][col];for(let j=col;j<=n;j++)mat[col][j]/=scale;
   for(let i=0;i<n;i++)if(i!==col){const k=mat[i][col];for(let j=col;j<=n;j++)mat[i][j]-=k*mat[col][j]}
  }
  return mat.map(row=>row[n]);
 }
 function update(){
  const quality=root.querySelector('[data-quality]');
  const period=quality?.querySelector('#quality-period')?.value;
  const coverage=quality?.querySelector('#quality-fuel')?.value;
  if(period!=='calendar'||coverage!=='consistent'){
   reset('Baseline withheld until billing periods and meter coverage are confirmed.');
   detail.textContent='Select “Aligned to calendar months” and “Same meter and usage scope throughout” in the data-quality gate. Correct misaligned data before confirming.';
   return;
  }
  const data=inputs.map(row=>row.map(input=>input.value.trim()===''?NaN:Number(input.value)));
  if(data.some(row=>row.some(v=>!Number.isFinite(v)||v<0||v>1000000))){reset('Enter all 12 months with valid nonnegative values.');return}
  const qualityState=root.querySelector('[data-quality-state]');
  if(qualityState?.dataset.level==='block'){
   reset('Baseline withheld: the data-quality checks found blocking issues.');
   detail.textContent='Resolve the blocking findings in the data-quality gate, then review the fitted baseline.';
   return;
  }
  if(data.every(row=>row[0]===0)){reset('Baseline withheld: all electricity readings are zero.');return}
  const ordered=data.map(row=>row[0]).sort((a,b)=>a-b),median=(ordered[5]+ordered[6])/2;
  if(data.some(row=>row[0]===0&&median>0)){
   reset('Baseline withheld: a zero-usage month needs verification.');
   detail.textContent='Check for missing bills, meter changes, or vacant periods before fitting.';
   return;
  }
  const means=[0,1,2].map(i=>data.reduce((s,row)=>s+row[i],0)/12);
  const scale=[1,Math.max(1,...data.map(row=>row[1])),Math.max(1,...data.map(row=>row[2]))];
  const X=data.map(row=>[1,row[1]/scale[1],row[2]/scale[2]]),y=data.map(row=>row[0]);
  const A=Array.from({length:3},(_,i)=>Array.from({length:3},(_,j)=>X.reduce((s,row)=>s+row[i]*row[j],0)));
  const b=Array.from({length:3},(_,i)=>X.reduce((s,row,k)=>s+row[i]*y[k],0));
  const beta=solve(A,b);
  if(!beta){reset('Unable to fit: heating and cooling inputs lack independent variation.');return}
  const coefficients=[beta[0],beta[1]/scale[1],beta[2]/scale[2]];
  if(coefficients.some(v=>!Number.isFinite(v))||coefficients.some(v=>v< -1e-6)){reset('Model withheld: fitted base load or weather sensitivities are negative. Review inputs and fuel coverage.');return}
  const predicted=data.map(row=>coefficients[0]+coefficients[1]*row[1]+coefficients[2]*row[2]);
  const total=y.reduce((s,v)=>s+(v-means[0])**2,0);
  if(total<1e-6){reset('Unable to fit: consumption does not vary enough to evaluate a baseline.');return}
  const residual=y.reduce((s,v,i)=>s+(v-predicted[i])**2,0);
  const r2=1-residual/total;
  if(!Number.isFinite(r2)){reset('Unable to calculate a stable model fit.');return}
  if(r2<0.5){
   reset('Baseline withheld: weak weather relationship (R² below 0.50).');
   detail.textContent='The fitted relationship explains too little of the monthly variation for this screening threshold. Investigate schedules, occupancy, and data coverage.';
   return;
  }
  status.textContent='Exploratory weather baseline fitted.';
  eq.textContent='Monthly kWh ≈ '+coefficients[0].toFixed(0)+' + '+coefficients[1].toFixed(3)+' × HDD + '+coefficients[2].toFixed(3)+' × CDD';
  base.textContent=coefficients[0].toFixed(0)+' kWh/month';fit.textContent=(r2*100).toFixed(1)+'%';
  detail.textContent='R² is the fraction of variation explained within these 12 entered months—not proof of causation or predictive accuracy. Review unusual months before drawing conclusions.';
  deviations.replaceChildren();
  const sorted=y.map((v,i)=>({month:months[i],difference:v-predicted[i],actual:v,expected:predicted[i]})).sort((a,b)=>Math.abs(b.difference)-Math.abs(a.difference)).slice(0,3);
  const title=document.createElement('h4');title.textContent='Largest differences from fitted baseline';deviations.append(title);
  for(const row of sorted){const p=document.createElement('p');p.textContent=row.month+': '+(row.difference>=0?'+':'')+row.difference.toFixed(0)+' kWh ('+row.actual.toFixed(0)+' actual vs '+row.expected.toFixed(0)+' fitted).';deviations.append(p)}
 }
 inputs.flat().forEach(el=>el.addEventListener('input',update));
 ['quality-period','quality-fuel'].forEach(id=>root.querySelector('#'+id)?.addEventListener('change',update));
 root.addEventListener('synrgy:quality-updated',update);
 root.querySelector('[data-clear-weather]').addEventListener('click',()=>{inputs.flat().forEach(el=>el.value='');update()});
 root.querySelector('[data-fill-weather-demo]').addEventListener('click',()=>{
  const hdd=[850,710,530,310,120,20,0,0,55,260,490,740],cdd=[0,0,0,5,40,170,300,260,110,15,0,0];
  inputs.forEach((row,i)=>{row[0].value=Math.round(460+.65*hdd[i]+1.1*cdd[i]+[20,-30,15,25,-10,35,-25,10,15,-20,25,-15][i]);row[1].value=hdd[i];row[2].value=cdd[i]});inputs[0][0].dispatchEvent(new Event('input',{bubbles:true}));
  status.textContent='DEMONSTRATION DATA — not actual building measurements.';
 });
 update();
});


document.addEventListener('DOMContentLoaded',()=>{
 const root=document.querySelector('[data-weather-model]');if(!root)return;
 const zip=root.querySelector('#weather-zip'),button=root.querySelector('[data-fetch-weather]'),status=root.querySelector('[data-weather-fetch-status]');
 button.addEventListener('click',async()=>{
  const value=zip.value.trim();
  if(!/^\d{5}$/.test(value)){status.textContent='Enter a valid five-digit U.S. ZIP code.';return}
  button.disabled=true;status.textContent='Looking up 2025 historical weather…';
  try{
   const geoResponse=await fetch('https://api.zippopotam.us/us/'+encodeURIComponent(value),{signal:AbortSignal.timeout(12000)});
   if(!geoResponse.ok)throw Error('ZIP code lookup failed.');
   const geo=await geoResponse.json(),place=geo.places?.[0],lat=Number(place?.latitude),lon=Number(place?.longitude);
   if(!Number.isFinite(lat)||!Number.isFinite(lon))throw Error('Coordinates unavailable for this ZIP.');
   const params=new URLSearchParams({latitude:String(lat),longitude:String(lon),start_date:'2025-01-01',end_date:'2025-12-31',daily:'temperature_2m_mean',temperature_unit:'fahrenheit',timezone:'America/New_York'});
   const response=await fetch('https://archive-api.open-meteo.com/v1/archive?'+params.toString(),{signal:AbortSignal.timeout(25000)});
   if(!response.ok)throw Error('Historical weather service unavailable.');
   const weather=await response.json(),dates=weather.daily?.time,temps=weather.daily?.temperature_2m_mean;
   if(!Array.isArray(dates)||!Array.isArray(temps)||dates.length!==365||temps.length!==365)throw Error('Incomplete 2025 daily weather series.');
   const sums=Array.from({length:12},()=>[0,0]),counts=Array(12).fill(0);
   for(let i=0;i<365;i++){
    const t=temps[i],date=dates[i],month=Number(String(date).slice(5,7))-1;
    if(!Number.isFinite(t)||month<0||month>11)throw Error('Weather series contains missing values.');
    sums[month][0]+=Math.max(0,65-t);sums[month][1]+=Math.max(0,t-65);counts[month]++;
   }
   if(counts.some(n=>n<28))throw Error('Incomplete monthly weather series.');
   const rows=root.querySelectorAll('[data-weather-rows] tr');
   rows.forEach((row,i)=>{const fields=row.querySelectorAll('input');fields[1].value=sums[i][0].toFixed(1);fields[2].value=sums[i][1].toFixed(1)});
   rows[0].querySelector('input').dispatchEvent(new Event('input',{bubbles:true}));
   status.textContent='2025 modeled weather loaded for '+(place['place name']||value)+', '+(place['state abbreviation']||'')+'. Enter matching 2025 monthly electricity kWh to fit the baseline.';
  }catch(error){status.textContent='Could not load weather: '+(error instanceof Error?error.message:'Unknown error')+' You can enter HDD/CDD manually.'}
  finally{button.disabled=false}
 });
});


document.addEventListener('DOMContentLoaded',()=>{
 const root=document.querySelector('[data-weather-model]');if(!root)return;
 const rows=()=>Array.from(root.querySelectorAll('[data-weather-rows] tr')).map(row=>Array.from(row.querySelectorAll('input')));
 const status=root.querySelector('[data-weather-fetch-status]');
 const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
 root.querySelector('[data-export-weather]').addEventListener('click',()=>{
  const header='month,kwh,hdd,cdd';
  const lines=rows().map((fields,i)=>[months[i],...fields.map(field=>field.value)].join(','));
  const blob=new Blob([[header,...lines].join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='synrgy-energy-weather-2025.csv';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  status.textContent='CSV exported locally. No energy data was uploaded.';
 });
 root.querySelector('[data-import-weather]').addEventListener('change',async event=>{
  const input=event.currentTarget,file=input.files?.[0];if(!file)return;
  try{
   if(file.size>20000)throw Error('CSV exceeds the 20 KB limit.');
   const content=(await file.text()).replace(/^\uFEFF/,'').trim();
   const lines=content.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
   if(lines.length!==13)throw Error('Expected a header and exactly 12 monthly rows.');
   const header=lines[0].toLowerCase().replace(/\s/g,'');
   if(header!=='month,kwh,hdd,cdd')throw Error('Required header: month,kwh,hdd,cdd.');
   const parsed=lines.slice(1).map((line,i)=>{
    const fields=line.split(',').map(s=>s.trim());
    if(fields.length!==4||fields[0].toLowerCase()!==months[i].toLowerCase())throw Error('Months must be Jan through Dec in order.');
    return fields.slice(1).map(value=>{
     if(value==='')return '';
     if(!/^\d+(?:\.\d+)?$/.test(value)||Number(value)>1000000)throw Error('Values must be nonnegative numbers no greater than 1,000,000.');
     return value;
    });
   });
   const table=rows();parsed.forEach((values,i)=>values.forEach((value,j)=>table[i][j].value=value));
   table[0][0].dispatchEvent(new Event('input',{bubbles:true}));
   status.textContent='CSV loaded locally. Review the inputs and baseline before drawing conclusions.';
  }catch(error){status.textContent='CSV not imported: '+(error instanceof Error?error.message:'Invalid file')}
  finally{input.value=''}
 });
});
