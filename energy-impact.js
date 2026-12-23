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
