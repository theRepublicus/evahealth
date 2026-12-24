const $=id=>document.getElementById(id)
const key='eva.authority.v1'
let state={daily:{},milestones:{},metrics:{},note:''}
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
function save(){
 try{localStorage.setItem(key,JSON.stringify(state));$('saved').textContent='Saved in this browser.'}
 catch{$('saved').textContent=$('storage').textContent='Storage unavailable. Export before leaving.'}
}
const goals=[
 ['Clinical advisers',5],['Hospital verification relationships',15],['Advocacy partnerships',3],['Relevant referring domains',50],['Healthcare or university domains',15],['Clinically reviewed articles',30],['Original research releases',3],['Active clinic partners',10],['Google impressions',50000],['Google clicks',1500]]
const stages=[
 ['Days 1–30 · Establish trust',['Draft the Trust Centre and document how matching works.','Define responsibilities for the five advisory roles.','Prepare the access report dataset and flag evidence gaps.','Set a search baseline and shortlist ten partner prospects.']],
 ['Days 31–60 · Verify and publish',['Launch a hospital correction and verification process.','Release the first access report with a clear methodology.','Pilot Eva for Clinics with a printable referral sheet.','Publish the first reviewed guides in the knowledge centre.']],
 ['Days 61–90 · Expand distribution',['Launch the partnership programme and measure clinic referrals.','Complete the 30-guide review programme.','Publish the next two research releases and check citations.','Compare results with targets and choose the next 90-day priorities.']]]
const week=[
 ['Weekly review','Review what changed in the last seven days.','Identify the biggest gap in the scorecard.','Choose one measurable outcome for next week.'],
 ['Clinical trust','Check one patient page for outdated clinical claims.','Record a source or correction for the reviewer.','Prepare one advisory board invitation.'],
 ['Partnerships','Choose a hospital or advocacy prospect.','Identify one useful resource to offer them.','Draft a specific request for verification or feedback.'],
 ['Original research','Compare one listing with its registry record.','Check the evidence for local visits or satellite sites.','Update one figure or limitation in the access report.'],
 ['Clinic tools','Try a postcode search from a regional town.','Save a trial and review the appointment PDF.','Record one improvement for the clinic pilot.'],
 ['Search visibility','Compare two complete 28-day windows in Search Console.','Check one page for accurate titles, sources and internal links.','Update the scorecard with verified figures.'],
 ['Patient understanding','Choose one unfamiliar pathology term.','Check its plain-English explanation against the source.','Test the next step on a mobile screen.']]
const partners=[
 ['Breast Cancer Network Australia','www.bcna.org.au','Offer a patient trial discovery guide.'],
 ['Breast Cancer Trials','www.breastcancertrials.org.au','Review research summaries and recruitment links.'],
 ['McGrath Foundation','www.mcgrathfoundation.com.au','Pilot a breast care nurse toolkit.'],
 ['Cancer Australia','www.canceraustralia.gov.au','Review patient information pathways.'],
 ['Australian Teletrial Program','australianteletrialprogram.gov.au','Request trial-specific satellite confirmation.'],
 ['Cancer Council','www.cancer.org.au','Share patient resources for feedback.'],
 ['Peter MacCallum Cancer Centre','www.petermac.org','Verify hospital listings.'],
 ['GenesisCare','www.genesiscare.com/au','Scope a recruitment pilot.'],
 ['Icon Cancer Centre','iconcancercentre.com.au','Check regional trial access.'],
 ['Garvan Institute','www.garvan.org.au','Develop precision medicine education.']]
$('partners').innerHTML=partners.map(([n,u,t])=>'<div><a href="https://'+u+'/">'+n+' ↗</a>'+t+'</div>').join('')
const now=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Australia/Sydney'}).format(new Date())
let date=''
function tasks(items,store,update=()=>{}){
 const box=document.createElement('div')
 items.forEach((text,i)=>{
  const label=document.createElement('label'),input=document.createElement('input')
  label.className='task';input.type='checkbox';input.checked=!!store[i]
  input.onchange=()=>{store[i]=input.checked;save();update()}
  label.append(input,text);box.append(label)
 })
 return box
}
function refresh(){
 if(date===now())return
 date=now()
 const [focus,...items]=week[new Date(date).getUTCDay()]
 $('date').textContent=new Date(date).toLocaleDateString('en-AU',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})+' · Sydney'
 $('focus').textContent=focus
 const entry=state.daily[date]??={}
 function count(){
  const n=Object.values(entry).filter(Boolean).length
  $('bar').value=n;$('done').textContent=n+' of 3 complete'
 }
 $('daily').replaceChildren(tasks(items,entry,count));count()
 const day=1+Math.round((Date.parse(date)-Date.parse('2026-12-24'))/86400000)
 $('phase').textContent=(day>90?'Cycle complete. Review the targets and plan the next cycle.':'Day '+day+' of 90 · 24 Dec 2026 – 23 Mar 2027.')+' Milestones stay ticked across days.'
 $('stages').replaceChildren()
 stages.forEach(([title,list],i)=>{
  const d=document.createElement('details'),s=document.createElement('summary')
  d.open=i===Math.floor((day-1)/30)
  const records=state.milestones[i]??={}
  function update(){s.textContent=title+' · '+Object.values(records).filter(Boolean).length+'/4'}
  update();d.append(s,tasks(list,records,update));$('stages').append(d)
 })
}
refresh();setInterval(refresh,30000);document.addEventListener('visibilitychange',refresh)
$('note').value=state.note
$('note').oninput=e=>{state.note=e.target.value;save()}
function stamp(){$('stamp').textContent=state.updated?'Last manual update · '+state.updated:'No figures entered yet.'}
stamp()
goals.forEach(([name,target])=>{
 const div=document.createElement('div');div.className='metric'
 div.innerHTML='<label>'+name+'<span><input type="number" min="0" step="1" placeholder="—"> / '+target.toLocaleString('en-AU')+'</span></label><progress max="'+target+'" aria-label="'+name+'"></progress>'
 const el=div.querySelector('input'),bar=div.querySelector('progress')
 el.value=state.metrics[name]??'';bar.value=+el.value
 el.oninput=()=>{
  if(!el.validity.valid)return
  if(el.value==='')delete state.metrics[name];else state.metrics[name]=+el.value
  bar.value=+el.value;state.updated=now();stamp();save()
 }
 $('metrics').append(div)
})
$('download').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({date,goals,stages,week,...state},null,2)],{type:'application/json'}))
 a.download='Eva-progress-'+date+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
