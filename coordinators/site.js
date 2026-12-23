'use strict'
const el=id=>document.getElementById(id)
const names={"/hospitals/western-health-sunshine-footscray-hospitals/": "Western Health-Sunshine & Footscray Hospitals", "/hospitals/wollongong-hospital/": "Wollongong Hospital", "/hospitals/westmead-hospital/": "Westmead Hospital", "/hospitals/victorian-breast-oncology-care-vboc/": "Victorian Breast & Oncology Care (VBOC)", "/hospitals/westmead-breast-cancer-institute/": "Westmead Breast Cancer Institute", "/hospitals/unsw-sydney-st-vincents-hospital-sydney/": "UNSW Sydney, St Vincent's Hospital Sydney", "/hospitals/tweed-valley-hospital/": "Tweed Valley Hospital", "/hospitals/townsville-university-hospital/": "Townsville University Hospital", "/hospitals/the-prince-charles-hospital/": "The Prince Charles Hospital", "/hospitals/the-alfred/": "The Alfred", "/hospitals/the-kinghorn-cancer-centre/": "The Kinghorn Cancer Centre", "/hospitals/the-queen-elizabeth-hospital/": "The Queen Elizabeth Hospital", "/hospitals/tasman-oncology-research/": "Tasman Oncology Research", "/hospitals/sydney-adventist-hospital/": "Sydney Adventist Hospital", "/hospitals/tasman-health-care/": "Tasman Health Care", "/hospitals/sunshine-hospital/": "Sunshine Hospital", "/hospitals/st-vincents-hospital-sydney/": "St Vincent’s Hospital Sydney", "/hospitals/sunshine-coast-university-private-hospital/": "Sunshine Coast University Private Hospital", "/hospitals/st-vincents-hospital-melbourne/": "St Vincent’s Hospital Melbourne", "/hospitals/st-john-of-god-subiaco-hospital/": "St John of God Subiaco Hospital", "/hospitals/st-george-private-hospital/": "St George Private Hospital", "/hospitals/st-george-hospital/": "St George Hospital", "/hospitals/southside-cancer-centre/": "Southside Cancer Centre", "/hospitals/south-western-sydney-local-health-district/": "South Western Sydney Local Health District", "/hospitals/southern-oncology-clinical-research-unit-socru/": "Southern Oncology Clinical Research Unit (SOCRU)", "/hospitals/southern-highlands-private-hospital/": "Southern Highlands Private Hospital", "/hospitals/royal-perth-hospital/": "Royal Perth Hospital", "/hospitals/sir-charles-gairdner-hospital/": "Sir Charles Gairdner Hospital", "/hospitals/scientia-clinical-research/": "Scientia Clinical Research", "/hospitals/royal-hobart-hospital/": "Royal Hobart Hospital", "/hospitals/royal-north-shore-hospital/": "Royal North Shore Hospital", "/hospitals/royal-melbourne-hospital/": "Royal Melbourne Hospital", "/hospitals/port-macquarie-base-hospital/": "Port Macquarie Base Hospital", "/hospitals/royal-brisbane-and-womens-hospital/": "Royal Brisbane and Women’s Hospital", "/hospitals/princess-alexandra-hospital/": "Princess Alexandra Hospital", "/hospitals/ramsay-northside-clinic/": "Ramsay Northside Clinic", "/hospitals/prince-of-wales-hospital/": "Prince of Wales Hospital", "/hospitals/peninsula-south-eastern-haematology-and-oncology-group/": "Peninsula & South Eastern Haematology and Oncology Group", "/hospitals/peter-maccallum-cancer-centre/": "Peter MacCallum Cancer Centre", "/hospitals/paratus-clinical-research-melbourne/": "Paratus Clinical Research Melbourne", "/hospitals/one-clinical-research/": "One Clinical Research", "/hospitals/neurocentrix/": "Neurocentrix", "/hospitals/orange-health-services/": "Orange Health Services", "/hospitals/monash-medical-centre/": "Monash Medical Centre", "/hospitals/olivia-newton-john-cancer-centre/": "Olivia Newton John Cancer Centre", "/hospitals/nepean-hospital/": "Nepean Hospital", "/hospitals/mater-hospital/": "Mater Hospital", "/hospitals/monash-medical-centre-moorabbin/": "Monash Medical Centre – Moorabbin", "/hospitals/melbourne-theranostic-innovation-center/": "Melbourne Theranostic Innovation Center", "/hospitals/mater-misericordiae-ltd-south-brisbane/": "Mater Misericordiae Ltd, South Brisbane", "/hospitals/mater-hospital-sydney/": "Mater Hospital Sydney", "/hospitals/mind-medicine-australia-clinic/": "Mind Medicine Australia Clinic", "/hospitals/monash-health/": "Monash Health", "/hospitals/mater-cancer-care-centre/": "Mater Cancer Care Centre", "/hospitals/maroondah-hospital/": "Maroondah Hospital", "/hospitals/macquarie-university/": "Macquarie University", "/hospitals/macquarie-university-mq-health-clinical-trials-unit/": "Macquarie University-MQ Health Clinical Trials Unit", "/hospitals/macquarie-university-hospital/": "Macquarie University Hospital", "/hospitals/macquarie-university-health/": "Macquarie University Health", "/hospitals/macquarie-university-clinical-trials-unit/": "Macquarie University Clinical Trials Unit", "/hospitals/macarthur-cancer-therapy-centre-campbelltown-hospital/": "Macarthur Cancer Therapy Centre, Campbelltown Hospital", "/hospitals/liverpool-hospital/": "Liverpool Hospital", "/hospitals/lyell-mcewin-hospital/": "Lyell McEwin Hospital", "/hospitals/lake-macquarie-private-hospital/": "Lake Macquarie Private Hospital", "/hospitals/latrobe-regional-health/": "Latrobe Regional Health", "/hospitals/linear-clinical-research/": "Linear Clinical Research", "/hospitals/john-flynn-private-hospital/": "John Flynn Private Hospital", "/hospitals/icon-cancer-centre-wesley/": "ICON Cancer Centre Wesley", "/hospitals/icon-cancer-centre-townsville/": "Icon Cancer Centre Townsville", "/hospitals/icon-cancer-centre-kurralta-park/": "Icon Cancer Centre Kurralta Park", "/hospitals/icon-cancer-centre-south-brisbane/": "Icon Cancer Centre South Brisbane", "/hospitals/icon-cancer-centre-southport/": "Icon Cancer Centre Southport", "/hospitals/icon-cancer-centre-chermside/": "Icon Cancer Centre Chermside", "/hospitals/icon-cancer-centre-hollywood/": "Icon Cancer Centre Hollywood", "/hospitals/icon-cancer-centre-hobart/": "Icon Cancer Centre Hobart", "/hospitals/icon-cancer-centre-adelaide/": "Icon Cancer Centre Adelaide", "/hospitals/hps-pharmacies-adelaide/": "HPS Pharmacies - Adelaide", "/hospitals/goulburn-valley-health/": "Goulburn Valley Health", "/hospitals/gold-coast-university-hospital/": "Gold Coast University Hospital", "/hospitals/genesiscare-tugun/": "GenesisCare Tugun", "/hospitals/genesiscare-wembley/": "GenesisCare Wembley", "/hospitals/genesiscare-st-leonards/": "GenesisCare St Leonards", "/hospitals/genesiscare-st-andrews-337-south-terrace/": "GenesisCare St Andrew’s · 337 South Terrace", "/hospitals/genesiscare-st-john-of-god-hospital/": "GenesisCare St John of God Hospital", "/hospitals/genesiscare-st-john-of-god-hospital-murdoch/": "GenesisCare St John of God Hospital Murdoch", "/hospitals/genesiscare-frenchs-forest/": "GenesisCare Frenchs Forest", "/hospitals/genesiscare-st-andrews-321-south-terrace/": "GenesisCare St Andrew’s · 321 South Terrace", "/hospitals/genesiscare-southport/": "GenesisCare Southport", "/hospitals/genesiscare-north-shore/": "GenesisCare North Shore", "/hospitals/genesiscare-norwest/": "GenesisCare Norwest", "/hospitals/genesiscare-mater-hospital/": "GenesisCare Mater Hospital", "/hospitals/genesiscare-hurstville/": "GenesisCare Hurstville", "/hospitals/genesiscare-hollywood/": "GenesisCare Hollywood", "/hospitals/genesiscare-hervey-bay/": "GenesisCare Hervey Bay", "/hospitals/genesiscare-fiona-stanley-hospital/": "GenesisCare Fiona Stanley Hospital", "/hospitals/genesiscare-darlinghurst/": "GenesisCare Darlinghurst", "/hospitals/genesiscare-bedford-park/": "GenesisCare Bedford Park", "/hospitals/genesiscare-bundaberg/": "GenesisCare Bundaberg", "/hospitals/frankston-hospital/": "Frankston Hospital", "/hospitals/flinders-medical-centre/": "Flinders Medical Centre", "/hospitals/fiona-stanley-hospital/": "Fiona Stanley Hospital", "/hospitals/empax-centre/": "Empax Centre", "/hospitals/eastern-health/": "Eastern Health", "/hospitals/crown-princess-mary-cancer-centre-westmead-hospital/": "Crown Princess Mary Cancer Centre Westmead Hospital", "/hospitals/coffs-harbour-health-campus/": "Coffs Harbour Health Campus", "/hospitals/cancer-research-sa/": "Cancer Research SA", "/hospitals/concord-repatriation-general-hospital/": "Concord Repatriation General Hospital", "/hospitals/chris-obrien-lifehouse/": "Chris O’Brien Lifehouse", "/hospitals/calvary-mater-newcastle/": "Calvary Mater Newcastle", "/hospitals/cairns-hospital/": "Cairns Hospital", "/hospitals/breast-cancer-research-centre-wa/": "Breast Cancer Research Centre WA", "/hospitals/cabrini-hospital-malvern/": "Cabrini Hospital - Malvern", "/hospitals/box-hill-hospital/": "Box Hill Hospital", "/hospitals/blacktown-mount-druitt-hospital/": "Blacktown Mount Druitt Hospital", "/hospitals/blacktown-hospital/": "Blacktown Hospital", "/hospitals/bentley-health-service/": "Bentley Health Service", "/hospitals/bendigo-health/": "Bendigo Health", "/hospitals/bendigo-cancer-centre/": "Bendigo Cancer Centre", "/hospitals/barwon-health/": "Barwon Health", "/hospitals/ballarat-oncology-haematology-clinical-research-fund/": "Ballarat Oncology & Haematology Clinical Research Fund", "/hospitals/ballarat-health-services/": "Ballarat Health Services", "/hospitals/ballarat-base-hospital/": "Ballarat Base Hospital", "/hospitals/austin-health/": "Austin Health"}
const king='/hospitals/the-kinghorn-cancer-centre/'
const confirmed=new Set(['NCT07173751','NCT04947189','NCT06926920','NCT06784193'])
const labels={review:'To review',listed:'Listing confirmed',open:'Open to enquiries',paused:'Enquiries paused',closed:'Closed to enquiries'}
const words={
 review:'Contact the study team to check whether this hospital is taking enquiries.',
 listed:'The site has confirmed this listing. Ask the team about current openings.',
 open:'This hospital is taking enquiries. The study team can check whether you may be able to join.',
 paused:'This hospital has paused enquiries. You can check other hospitals offering this trial.',
 closed:'This hospital is no longer taking enquiries for this trial. Other hospitals may still be open.'
}
const sites=new Map(),drafts=new Map()
let active,editing
const node=(tag,name,text)=>{const item=document.createElement(tag);item.className=name;item.textContent=text;return item}
function initial(site,s){return site.key===king&&confirmed.has(s.id)?'listed':'review'}
function key(site,s){return site.key+s.id}
function statusOf(site,s){return drafts.get(key(site,s))||initial(site,s)}
function row(site,s,short=false){
 const b=node('button','entry','')
 const title=node('span','studyName',s.name)
 if(!short)title.append(node('small','',s.id))
 const state=statusOf(site,s)
 b.append(title,node('span','badge '+state,short&&state==='listed'?'Confirmed':labels[state]))
 b.addEventListener('click',()=>edit(site,s))
 return b
}
function summary(){
 const site=sites.get(king)
 const rows=site.rows
 const stats=el('stats')
 stats.replaceChildren()
 for(const [n,label] of [[rows.length,'Studies'],[rows.filter(s=>statusOf(site,s)==='review').length,'To review'],[rows.filter(s=>drafts.has(key(site,s))).length,'Changes']]){
  const col=node('div','stat','')
  col.append(node('strong','',n),node('span','',label))
  stats.append(col)
 }
 el('short').replaceChildren(...rows.slice(0,3).map(s=>row(site,s,true)))
}
function render(){
 summary()
 el('siteLink').href=active.key
 el('copyLink').disabled=false
 el('copied').textContent=''
 const filter=el('filter').value
 const shown=active.rows.filter(s=>filter==='all'||(filter==='changed'?drafts.has(key(active,s)):statusOf(active,s)===filter))
 el('rows').replaceChildren(...shown.map(s=>row(active,s)))
 if(!shown.length)el('rows').append(node('p','',filter==='changed'?'Select All studies and open a listing to try a change.':'No studies match this filter. Choose All studies to see every listing.'))
 const n=drafts.size
 el('counter').textContent=shown.length+' of '+active.rows.length+' at this site'+(n?' · '+n+' change'+(n===1?'':'s')+' across all sites':'')
 el('download').disabled=!n
 el('reset').hidden=!n
}
function edit(site,s){
 editing={site,s}
 el('title').textContent=s.name
 el('editor').querySelector('.brief').open=false
 el('studyLink').href='/studies/'+s.id.toLowerCase()+'/'
 el('who').textContent=s.who
 el('ask').textContent=s.ask
 el('meta').textContent=site.name+' · '+s.id
 const select=el('status')
 select.replaceChildren(...[initial(site,s),'open','paused','closed'].map(v=>new Option(labels[v],v)))
 select.value=statusOf(site,s)
 select.onchange=()=>el('preview').textContent=words[select.value]
 select.onchange()
 el('editor').returnValue=''
 el('editor').showModal()
}
el('editor').addEventListener('close',()=>{
 if(el('editor').returnValue!=='apply')return
 const {site,s}=editing
 const v=el('status').value
 if(v===initial(site,s))drafts.delete(key(site,s))
 else drafts.set(key(site,s),v)
 const focus=document.activeElement
 const short=el('short').contains(focus)
 render()
 const scope=short?el('short'):el('rows')
 const next=Array.from(scope.children).find(b=>b.querySelector('.studyName')?.textContent.startsWith(s.name))
 ;(next||el('filter')).focus({preventScroll:true})
})
el('scenario').onchange=()=>el('meaning').textContent=words[el('scenario').value]
el('scenario').onchange()
el('site').onchange=()=>{active=sites.get(el('site').value);el('filter').value='all';render()}
el('filter').onchange=render
el('reset').onclick=()=>{
 if(confirm('Discard your preview changes for all hospitals?')){drafts.clear();el('filter').value='all';render();el('filter').focus()}
}
el('download').onclick=()=>{
 const data=[['Preview only','Hospital','Registry ID','Study','Original label','Proposed status']]
 for(const site of sites.values())for(const s of site.rows){
  if(drafts.has(key(site,s)))data.push(['Unpublished',site.name,s.id,s.name,labels[initial(site,s)],labels[statusOf(site,s)]])
 }
 const quote=value=>'"'+value.replace(/^(?=\s*[=+@-])/,"'").replaceAll('"','""')+'"'
 const csv=data.map(row=>row.map(quote).join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}))
 a.download='trialwise-preview.csv'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
async function load(){
 const response=await fetch('/studies.json')
 if(!response.ok)throw Error()
 const {studies,asOf}=await response.json()
 for(const s of studies)for(const l of s.locations){
  const path=l.hospital
  if(!path)continue
  if(!sites.has(path))sites.set(path,{key:path,name:names[path]||l.name,rows:[]})
  const site=sites.get(path)
  if(!site.rows.some(item=>item.id===s.id))site.rows.push(s)
 }
 const all=Array.from(sites.values()).sort((a,b)=>a.name.localeCompare(b.name,'en-AU'))
 el('studyTotal').textContent=studies.length
 el('siteTotal').textContent=all.length
 el('site').replaceChildren(...all.map(site=>new Option(site.name,site.key)))
 active=sites.get(king)
 el('site').value=king
 setupReach(all)
 active.rows.sort((a,b)=>Number(confirmed.has(a.id))-Number(confirmed.has(b.id)))
 el('exampleStudy').textContent=active.rows.find(s=>confirmed.has(s.id))?.name||active.rows[0].name
 el('source').textContent='Eva Health directory · '+all.length+' hospitals and research sites · '+new Date(asOf+'T00:00:00Z').toLocaleDateString('en-AU',{dateStyle:'long',timeZone:'UTC'})+'. Only the four confirmed Kinghorn listings are marked as reviewed in this example.'
 render()
}
load().catch(()=>{
 for(const id of ['short','rows']){
  const button=node('button','under','Listings unavailable. Try again')
  button.onclick=()=>location.reload()
  el(id).replaceChildren(button)
 }
})
el('viewAll').onclick=()=>{
 if(!sites.has(king))return
 el('site').value=king
 setupReach(all)
 el('site').onchange()
}
el('copyLink').onclick=async()=>{
 const link=el('siteLink').href
 try{
  await navigator.clipboard.writeText(link)
  if(el('siteLink').href===link)el('copied').textContent='Public link copied'
 }catch{
  const input=document.createElement('input')
  input.readOnly=true
  input.setAttribute('aria-label','Public hospital link')
  input.value=link
  el('copied').replaceChildren(input)
  input.select()
 }
}
el('privacyLink').onclick=()=>{el('privacy').open=true}
el('referrals').onclick=()=>el('site').focus({preventScroll:true})

function setupReach(all){
 const hospital=el('reachSite'),trial=el('reachTrial')
 hospital.replaceChildren(...all.map(site=>new Option(site.name,site.key)))
 hospital.value=king
 function showStudy(){
  const site=sites.get(hospital.value)
  const study=site.rows.find(s=>s.id===trial.value)
  const location=study.locations.find(l=>l.hospital===site.key)
  el('reachPlace').textContent=[site.name,location.state].filter(Boolean).join(' · ')
  el('reachTitle').textContent=study.name
  el('reachWho').textContent=study.who
  el('reachAsk').textContent=study.ask
  el('reachLink').href='/studies/'+study.id.toLowerCase()+'/'
  el('reachLink').hidden=false
 }
 function showSite(){
  trial.replaceChildren(...sites.get(hospital.value).rows.map(s=>new Option(s.name+' · '+s.id,s.id)))
  showStudy()
 }
 hospital.onchange=showSite
 trial.onchange=showStudy
 hospital.disabled=trial.disabled=false
 showSite()
 el('manageSite').onclick=()=>{
  el('site').value=hospital.value
  el('site').onchange()
 }
}
