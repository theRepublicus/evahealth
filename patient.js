// Local preferences are opt-in.
const profileKey='eva.finder.preferences.v1',chosen=new Map()
let remember=false,section='saved',hinted=false
const findStudy=id=>all.find(s=>s.id===id)
function restoreProfile(){
 try{
 const a=JSON.parse(localStorage.getItem(profileKey))
 if(!a)return
 remember=true
 for(let i=0;i<quiz.length;i++){
 const v=a[i]
 if(v===-1||(i===4?typeof v==='string'&&/^\d{4}$/.test(v)&&postalPoints[v]:Number.isInteger(v)&&v>=0&&v<(i===0?121:quiz[i][1].length)))answers[i]=v
 }
 }catch{}
}
addEventListener('storage',e=>{
 if(e.key===profileKey||e.key===null){
 if(remember||e.newValue||e.key===null)answers={}
 remember=false
 if(e.newValue)restoreProfile()
 if(mode==='list'||mode==='home')draw()
 }
})
function persist(){
 if(!remember)return
 try{localStorage.setItem(profileKey,JSON.stringify(answers))}catch{remember=false;toast('Could not save answers on this device.')}
}
function memoryBox(){
 return `<div class="memory"><label><input type="checkbox" ${remember?'checked':''} onchange="setMemory(this)"> Remember my answers on this device</label>
 <small>Anyone using this browser can see your saved health answers and postcode. Untick to delete this copy.</small></div>`
}
function setMemory(input){
 remember=input.checked
 if(remember)persist()
 else try{localStorage.removeItem(profileKey)}catch{toast('Could not remove data. Clear site storage in your browser.')}
 input.checked=remember
}
const followUps=[
 ['Have you had surgery to remove breast cancer?', ['Yes','No'],'Some studies take place after surgery. We can flag those for you.'],
 ['Are you taking hormone therapy for breast cancer now?', ['Yes','No'],'Some studies involve hormone therapy. Ask your cancer doctor how participation might affect your treatment.'],
 ['Has a tumour or blood test found a PIK3CA gene change?', ['Yes','No'],'Some trials test medicines for cancers with a PIK3CA gene change.'],
 ['Has your breast cancer returned after treatment?', ['Yes','No'],'Some studies focus on cancer that has returned or grown again.'],
 ['Have you had chemotherapy for breast cancer before?', ['Yes','No'],'Some study groups have specific requirements about earlier chemotherapy.']
]
const topics=['After surgery','Hormone treatment','PIK3CA','Cancer returning','Prior chemotherapy']
function related(s,i){
 if(!s.current)return false
 return [ /after surgery|when surgery shows/i.test(s.blurb),/hormone treatment|hormone therapy/i.test(s.blurb),/PIK3CA/.test(s.blurb),['NCT06982521','NCT07173751','NCT06926920'].includes(s.id),['NCT06926920','NCT04889924'].includes(s.id)][i-6]
}
function flags(s){return topics.filter((_,j)=>answers[j+6]===0&&related(s,j+6))}
function useful(){
 const rows=filtered()
 return [6,7,8,9,10].filter(i=>rows.some(s=>related(s,i))&&rows.some(s=>!related(s,i)))
}
function extra(i){
 if(book)browse()
 const possible=useful(),k=i??possible.find(n=>!(n in answers))
 if(k==null){modal.close();return}
 const count=matching(radius(),{...answers,[k]:0}).filter(s=>related(s,k)).length
 popup(`<div class="kicker">Optional · Study topics</div><h2>${quiz[k][0]}</h2>${questionGuide(k)}
 <p>An unsure answer keeps options open. Choose it if you haven’t been tested.</p>
 ${[0,1,-1].map(v=>`<button class="option" onclick="chooseTopic(${k},${v})">${quiz[k][1][v]||'I’m not sure'}<small>${trialTotal(previewCount(k,v))}${!v?' · '+count+' highlighted':''}</small></button>`).join('')}
 <button class="help short" onclick="modal.close()">Show results</button>`)
}
function chooseTopic(i,v){answers[i]=v;persist();draw();extra()}
const detailsById={
 NCT05417516:['After breast-conserving surgery, with no cancer in the lymph nodes','Five radiation treatments, once a day over one week.','Researchers assess outcomes at three years. Ask about follow-up visits.'],
 NCT07173751:['Inoperable recurrent or metastatic triple-negative or ER-low, HER2-negative breast cancer','Two groups assigned by chance. Both receive chemotherapy.'],
 NCT04947189:['Breast cancer subtypes vary by study part. Part 2 focuses on triple-negative disease.','Ask which study part is open and about previous treatment requirements.'],
 NCT06784193:['The breast cancer group studies advanced or metastatic ER-positive, HER2-negative disease.','OP-3136 alone or with other medicines, depending on the study group.'],
 NCT06926920:['Locally advanced or metastatic triple-negative breast cancer','The timing and dose depend on the group. Ask about earlier treatment requirements.'],
 NCT06982521:['Advanced hormone receptor-positive, HER2-negative breast cancer with a PIK3CA change','Participants receive fulvestrant with either zovegalisib or capivasertib.']
}
function audience(s){
 if(s.inclusion)return s.inclusion
 const stages=tests(s).find(t=>t[0]===1)
 return s.takeaways?.who||(s.current&&detailsById[s.id]?.[0])||stages?.[2]||(s.focused?'Breast cancer · confirm the subtype with the team':'Several cancer types · confirm the breast cancer group is open')
}
const schedule={
 NCT05417516:['Five radiation treatments, once a day over one week.'],
 NCT07072728:['A follow-up visit three months after week 10 of the final cycle. Ask about earlier appointments.'],
 NCT07339176:['Injections every two weeks plus clinic checks, scans and samples.','Injections for eight or twelve weeks. Ask about follow-up.'],
 NCT07527819:[null,'Follow-up for up to 24 months after treatment.'],
 NCT07623369:[null,'Treatment and follow-up are each expected to last about 6 to 12 months.'],
 NCT05696626:['One group receives injections on days 1, 15 and 29, then monthly. Ask about visits for the tablet group.'],
 NCT06242470:['The pembrolizumab schedule is every three weeks. Confirm which group is open.'],
 NCT07062965:['Daily tablets at home in 28-day cycles. The fulvestrant group also receives injections at the clinic.']
}
function facts(s){
 const timing=s.current&&schedule[s.id]||[]
 const data=s.current&&detailsById[s.id]||[]
 return [['Who it’s for',audience(s)],['Study plan',s.takeaways?.participation||s.blurb+(data[1]&&s.id!=='NCT05417516'?' '+data[1]:'')],['Visits',timing[0]||'Ask how often you would need to attend.'],['Duration',timing[1]||data[2]||'Ask about the study length and follow-up schedule.'],['Costs','Ask about out-of-pocket costs and travel reimbursement.'],['Current treatment','Ask your cancer doctor whether your treatment would need to change.']]
}
function readable(x){return x==='HER2'?x:x==='Disease extent'?'stage':x.toLowerCase()}
function evidence(s){
 if(bad(s))return 'Check this requirement with the study team'
 const rows=tests(s),met=rows.filter(([i])=>answers[i]>=0).map(r=>r[1]),missing=rows.filter(([i])=>!(answers[i]>=0)).map(r=>r[1])
 if(!met.length&&rows.some(([i])=>answers[i]===-1)&&rows.every(([i])=>i in answers))return 'Ask the team to check '+rows.map(r=>readable(r[1])).join(', ')
 if(!met.length)return rows.length?'Check '+rows.map(r=>readable(r[1])).join(', '):'Ask the team if you can join'
 return met.join(', ')+(met.length===1?' fits':' fit')+' · '+(missing.length?'Confirm '+missing.map(readable).join(', '):'Other criteria need review')
}
function ordered(s){
 return [...s.sites].sort((a,b)=>Number(b.review.available)-Number(a.review.available)||Number(b.state===locationFilter)-Number(a.state===locationFilter)||(originCode()?siteKm(a)-siteKm(b):0))
}
function selected(s){
 const fixed=fixedSites.get(s.id)
 const pinned=fixed&&chosen.get(s.id)?.key===fixed.key&&s.sites.find(l=>l.key===fixed.key)
 if(pinned)return pinned
 const visible=mode==='list'&&visibleSite(s)
 if(visible)return visible
 const sites=ordered(s)
 const cards=cardSites(s)
 // A chosen site or a postcode comes first. Otherwise open on a verified hospital.
 return sites.find(l=>l.key===chosen.get(s.id)?.key)||!originCode()&&cards.find(l=>verifiedSite(s,l))||cards[0]||sites[0]
}
// Match the complete registry identity. Preserve the sponsor's facility name for contact lookups.
const localSites={
 "NCT06120283|Peter Maccallum Cancer Centre|Melbourne|VIC 3000": {
  "label": "Peter MacCallum Cancer Centre",
  "url": "https://www.petermac.org/patients-and-carers/clinical-trials-information-for-patients/looking-for-a-clinical-trial/solid-cancer-clinical-trials/breast-cancer-clinical-trials",
  "conflict": true, "conflictObserved": "2027-01-01"
 },
 "NCT05216432|Peter MacCallum Cancer Center|Melbourne|3000": {
  "label": "Peter MacCallum Cancer Centre",
  "url": "https://www.petermac.org/patients-and-carers/clinical-trials-information-for-patients/looking-for-a-clinical-trial/solid-cancer-clinical-trials/breast-cancer-clinical-trials",
  "conflict": true, "conflictObserved": "2027-01-02"
 },
 'NCT06253130|Canopy Clinical Research|Northern Beaches|':{screening:true,label:'Canopy Clinical Research · screening enquiries',url:'https://canopycr.com.au/studies/current-upcoming/current/advanced-ovarian-cancer-and-metastatic-breast-cancer/'},
 "NCT07671092|Research Facility|St Leonards|": {
  "label": "GenesisCare St Leonards",
  "url": "https://www.genesiscare.com/au/clinical-trials/listings/ryz211-001"
 },
 "NCT06824155|GenesisCare Murdoch|Murdoch|6150": {
  "label": "GenesisCare St John of God Hospital",
  "photo": "gc44",
  "url": "https://www.genesiscare.com/au/clinical-trials/listings/rad202"
 },
 "NCT06909032|Icon Cancer Centre Windsor Gardens|Windsor Gardens|5087": {
  label:'Icon Windsor Gardens',participation:'2026-12-26',source:'hospital',status:'open',at:Date.UTC(2026,11,26),
  url:'https://iconcancercentre.com.au/research/find-a-trial/puma/',
  phone:'08 8164 3600',placesNote:'The hospital confirmed it is enrolling patients. Ask the team about current places.'
 },
 "NCT06909032|Icon Cancer Centre|Hobart|7000": {
  label:'Icon Cancer Centre Hobart',participation:'2026-12-26',source:'hospital',status:'open',at:Date.UTC(2026,11,26),
  url:'https://iconcancercentre.com.au/research/find-a-trial/puma/',
  phone:'03 6240 2600',placesNote:'Icon lists this study as open. Ask the team about current places.'
 },
 "NCT07106632|Icon Cancer Centre|Hobart|7000": {
  label:'Icon Cancer Centre Hobart',participation:'2026-12-26',unlisted:true,
  phone:'03 6240 2600',placesNote:'Hobart confirmed it is taking part. The registry does not list it yet, so ask the team if places are open.'
 },
 "NCT07527819|Icon Cancer Centre|Hobart|7000": {
  label:'Icon Cancer Centre Hobart',participation:'2026-12-26',
  url:'https://iconcancercentre.com.au/research/find-a-trial/fertile/'
 },
 "NCT05417516|GenesisCare St Andrew's|Adelaide|5000": {
  "label": "GenesisCare St Andrew’s · 337 South Terrace",
  "photo": "gc13",
  "url": "https://www.genesiscare.com/au/clinical-trials/listings/rapid-2"
 },
 "NCT07173751|GenesisCare St Andrew's Precinct|Adelaide|50000": {
  "label": "GenesisCare St Andrew’s · 321 South Terrace",
  "photo": "gc21",
  "url": "https://www.genesiscare.com/au/clinical-trials/listings/bnt327-05-rosetta-breast-01"
 },
 "NCT06757634|GenesisCare - St Andrews|Adelaide|5000": {
  "label": "GenesisCare St Andrew’s · 321 South Terrace",
  "photo": "gc21",
  "url": "https://www.genesiscare.com/au/clinical-trials/listings/viktoria-2"
 },
 "NCT06120283|Genesiscare St Andrews|Adelaide|SA 5000": {
  "label": "GenesisCare St Andrew’s · 337 South Terrace",
  "photo": "gc13",
  "url": "https://www.genesiscare.com/au/clinical-trials/listings/bgb-43395-101"
 },
 "NCT06305962|GenesisCare Murdoch|Murdoch|6150": {
  "label": "GenesisCare St John of God Hospital",
  "photo": "gc44",
  "url": "https://www.genesiscare.com/au/clinical-trials/listings/rad204"
 },
 "NCT05417594|Research Site|Melbourne|3000": {
  "label": "Peter MacCallum Cancer Centre",
  "url": "https://www.petermac.org/patients-and-carers/clinical-trials-information-for-patients/looking-for-a-clinical-trial/clinical-trials-across-cancer-types/early-drug-development-phase-one-clinical-trials",
  "photo": 0
 },
 "NCT06103864|Research Site|Melbourne|3000": {
  "label": "Peter MacCallum Cancer Centre",
  "url": "https://www.petermac.org/patients-and-carers/clinical-trials-information-for-patients/looking-for-a-clinical-trial/solid-cancer-clinical-trials/breast-cancer-clinical-trials",
  "photo": 0
 },
 "NCT07229313|Kivu Trial Site|Geelong|": {
  "label": "Barwon Health – University Hospital Geelong",
  "url": "https://trials.cancervic.org.au/details/vctl_nct07229313",
  "photo": 16
 },
 "NCT06726148|Novartis Investigative Site|Clayton|3168": {
  "label": "Monash Health – Clayton",
  "url": "https://trials.cancervic.org.au/details/vctl_nct06726148",
  "photo": 10
 },
 "NCT06726148|Novartis Investigative Site|Melbourne|3004": {
  "label": "The Alfred Hospital",
  "url": "https://trials.cancervic.org.au/details/vctl_nct06726148",
  "photo": 11
 },
 "NCT06380751|Research Site|Melbourne|VIC 3000": {
  "label": "Peter MacCallum Cancer Centre",
  "url": "https://www.petermac.org/patients-and-carers/clinical-trials-information-for-patients/looking-for-a-clinical-trial/solid-cancer-clinical-trials/breast-cancer-clinical-trials",
  "photo": 0
 },
 "NCT07085767|Clinical Trial Site|Geelong|3220": {
  "label": "Barwon Health – University Hospital Geelong",
  "url": "https://trials.cancervic.org.au/details/vctl_nct07085767",
  "photo": 16
 },
 "NCT07085767|Clinical Trial Site|Heidelberg|03084": {
  "label": "Austin Health",
  "url": "https://trials.cancervic.org.au/details/vctl_nct07085767",
  "photo": 50,
  "conflict": true, "conflictObserved": "2027-01-01"
 },
 "NCT07085767|Clinical Trial Site|Nedlands|6009": {
  "label": "Breast Cancer Research Centre – WA",
  "url": "https://bcrc-wa.com.au/open-clinical-trials/",
  "photo": 32, "source":"hospital","status":"open","at":Date.UTC(2026,11,25)
 }
}
const reviewAPI='https://eva-visit-counts.khalaresearch.chatgpt.site'
let siteEvidence=[]
async function loadEvidence(){
 try{
  const res=await fetch(reviewAPI+'/reviews',{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(5000)})
  const feed=res.ok?await res.json():null
  if(Array.isArray(feed)){siteEvidence=feed;return feed}
 }catch{}
 // An unavailable feed cannot supply a current positive confirmation. Retain
 // known negative evidence for this session until a subsequent successful read.
 siteEvidence=siteEvidence.filter(r=>r?.status!=='open')
 return null
}
const reviewLabels={open:'Accepting enquiries',waitlist:'Waitlist only',paused:'Recruitment paused',closed:'Closed to recruitment',removed:'No longer participating'}
const authority=['coordinator','hospital','sponsor','directory','registry']
// Compare exact-site evidence. A dated local observation is not the effective
// date of the hospital decision. A reply must be later than the observation day
// in Sydney (strictly later for timestamped disagreements).
function resolveRecruitment(key,local,evidence,now=Date.now()){
 const day=86400000,sydney=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Australia/Sydney'}).format(t)
 const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d&&d<=sydney(now)
 const validAt=r=>Number.isFinite(r.at)&&r.at>0&&r.at<=now
 const rows=evidence.filter(r=>r&&r.key===key&&authority.includes(r.source)&&Object.hasOwn(reviewLabels,r.status))
 if(local?.status&&authority.includes(local.source)&&Object.hasOwn(reviewLabels,local.status))rows.push(local)
 const latest=authority.flatMap(source=>{
  const group=rows.filter(r=>r.source===source&&validAt(r))
  const at=Math.max(...group.map(r=>r.at))
  return group.filter(r=>r.at===at)
 })
 const best=latest[0],coordinator=latest.find(r=>r.source==='coordinator')
 const fresh=r=>r&&now-r.at<30*day
 // Undated negative evidence and tied, incompatible reports cannot safely reopen a site.
 const undatedNegative=rows.some(r=>r.status!=='open'&&(!Number.isFinite(r.at)||r.at<=0))
 const disagreement=coordinator&&latest.some(r=>r.status!==coordinator.status&&r.at>=coordinator.at)
 const afterObservation=!local?.conflict||(validDate(local.conflictObserved)&&coordinator&&sydney(coordinator.at)>local.conflictObserved)
 if(fresh(coordinator)&&afterObservation&&!disagreement&&!undatedNegative)
  return {label:reviewLabels[coordinator.status],note:'Coordinator confirmed · '+new Date(coordinator.at).toLocaleDateString('en-AU'),available:coordinator.status==='open',confirmed:true,at:coordinator.at}
 const unresolved=local?.conflict||undatedNegative||latest.some(r=>r.status!=='open')
 if(unresolved)return {label:'Conflicting reports',note:'The registry lists this location as recruiting. Ask Eva to check before travelling.',available:false,unresolved:true}
 if(fresh(best)&&best.source!=='registry'&&best.source!=='coordinator')
  return {label:({hospital:'Hospital',sponsor:'Sponsor or CRO',directory:'Local directory'})[best.source]+' lists as open',note:'Source checked · '+new Date(best.at).toLocaleDateString('en-AU'),available:true}
 return {label:'Listed as recruiting',note:'Registry listing · Places unconfirmed',available:true}
}
function resolveSite(l,now=Date.now()){
 const result=resolveRecruitment(l.key,l.local,siteEvidence,now)
 if(result.label==='Listed as recruiting'&&unnamedSite(l))result.note='Hospital name unconfirmed'
 return result
}
function applySiteSources(s){
 for(const l of s.sites){
  l.key=[s.id,l.name,l.city,l.zip].join('|')+(s.id.startsWith('ACTRN')?'|'+l.state:'')
  l.local=localSites[l.key]
  l.review=s.id.startsWith('ACTRN')?(l.stateConflict?{available:false,label:'Conflicting reports',note:'Recruitment state conflicts with the named hospital. Check the ANZCTR record.'}:{available:true,label:'ANZCTR location',note:'This location has not confirmed places.'}):l.local?.unlisted?{available:true,label:'Participation confirmed',note:'Places unconfirmed'}:resolveSite(l)
 }
 for(const l of s.sites)if(l.local?.screening&&l.review.available&&!l.review.confirmed){
  l.review={available:true,label:'Screening enquiries',note:'Canopy invites enquiries. Check where treatment takes place.'}
 }
 // Keep every registry row addressable. The search excludes unavailable sites.
 s.sites.sort((a,b)=>Number(b.review.available)-Number(a.review.available)||Number(unnamedSite(a))-Number(unnamedSite(b)))
}
// One status box per site. It always says whether the site has verified the study.
function siteStatus(s,l){
 const r=l.review,check=siteCheck(s,l),listing=check&&!r.confirmed&&l.local?.participation
 // The hospital group's own page for this study, when it names this hospital.
 const source=hospitalPages[s.id]?.find(p=>p[2].includes([l.name,l.city,l.zip].join('|')))?.[1]||l.local?.url
 const sourceName=/iconcancercentre/.test(source)?'Icon listing':/genesiscare/.test(source)?'GenesisCare listing':'Site source'
 const extra=unnamedSite(l)?'Hospital name unconfirmed':/^Source checked/.test(r.note)?r.note:''
 const line=check?`${seal(true)}<span><span>Verified with the site</span> · <time>${checkDate(check)}</time></span>`
  :r.available?`<span><span>Not yet verified with the site</span>${extra?' · <span>'+esc(extra)+'</span>':''}</span>`
  :`<span>${esc(r.note)}</span>`
 return `<div class="siteStatus${check?' verified':r.available?'':' unavailable'}">${listing?'':`<strong>${esc(r.label)}</strong>`}<div class="siteCheck">${line}</div>
 ${source?`<a href="${esc(source)}" target="_blank" rel="noopener noreferrer"><span>${sourceName}</span> ↗</a>`:''}</div>`
}
function unnamedSite(l){
 return !l.local&&(!l.name.trim()||/^(?:research facility|research site|study site|clinical trial site|.+ (?:investigative|recruiting|trial) site)$/i.test(l.name.trim()))
}
function siteLabel(l){
 if(unnamedSite(l))return [l.city,l.state].filter(Boolean).join(', ')||'Location to confirm'
 return l.local?.label||l.name.trim()||'Study site'
}
// Wikimedia Commons photo IDs and credits are paired in hospitals/index.html.
// Only use known facility names. A nearby suburb alone cannot identify a site.
const hospitalPhotos=[
 [/^genesiscare darlinghurst/,'gc40'],[/^genesiscare hurstville/,'gc31'],[/^genesiscare mater (hospital )?(north )?sydney/,'gc36'],
 [/^genesiscare bundaberg/,'gc47'],[/^genesiscare southport/,'gc35'],[/^genesiscare tugun/,'gc34'],
 [/^genesiscare hervey bay/,'gc23'],[/^genesiscare bedford park/,'gc8'],[/^genesiscare wembley/,'gc41'],
 [/^genesiscare fiona stanley/,'gc7'],[/^genesiscare hollywood/,'gc45'],[/^genesiscare st john of god hospital murdoch/,'gc44'],
 [/^genesiscare frenchs forest/,'gc39'],[/^genesiscare (north shore|st leonards)/,'gc38'],[/^genesiscare norwest/,'gc27'],
 [/john flynn private hospital/,'johnflynnprivate'],[/lake macquarie (private )?hospital/,'lakemacquarieprivate'],
 [/southern highlands private hospital/,'southernhighlandsprivate'],[/st george private hospital/,'stgeorgeprivate'],
 [/sunshine coast university private hospital/,'sunshinecoastuniversityprivate'],
 [/barwon health.*geelong/,16],[/alfred health melbourne/,11],[/macquarie university.*(clinical trials|mq health)/,22],
 [/kinghorn cancer/,66],[/peter maccallum/,0],[/westmead hospital|westmead breast cancer institute/,2],
 [/blacktown (hospital|cancer)/,3],[/princess alexandra hospital/,4],[/liverpool hospital/,5],
 [/flinders medical cent/,7],[/calvary mater/,8],[/john of god (hospital )?subiaco/,9],
 [/monash medical cent|monash health.*clayton/,10],[/the alfred|bayside health alfred/,11],
 [/st vincent s? ?(public )?hospital.*(sydney|darlinghurst)|st vincents hospital.*sydney/,12],
 [/sir charles gairdner/,17],[/wollongong hospital/,18],[/townsville (university )?hospital/,19],
 [/fiona stanley hospital/,20],[/concord repatriation/,21],[/macquarie university hospital/,22],
 [/nepean hospital/,23],[/royal perth hospital/,24],[/ballarat base hospital/,26],
 [/bendigo (health|hospital|cancer centre)/,27],[/box hill hospital/,28],[/cairns (base )?hospital/,30],
 [/hollywood private hospital/,32],[/gold coast university hospital/,33],[/maroondah hospital/,35],
 [/orange health service/,36],[/prince of wales hospital/,37],[/royal brisbane and women/,38],
 [/royal hobart hospital/,39],[/royal north shore hospital/,41],[/st vincent ?s? hospital.*(melbourne|fitzroy)/,43],
 [/sydney children s hospital.*randwick/,45],[/prince charles hospital/,46],[/queen elizabeth hospital/,47],
 [/austin (hospital|health)|olivia newton john cancer/,50],[/campbelltown hospital/,51],
 [/john of god (hospital )?murdoch/,53],[/st george hospital/,62],[/sydney adventist/,63],
 [/royal melbourne hospital/,64]
]
function hospitalImage(l,deferPhoto=false){
 if(unnamedSite(l))return `<span class="locationPin" aria-hidden="true">${icon('pin',22)}</span>`
 const key=(l.name+' '+l.city).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
 const photo=l.local?.photo?[null,l.local.photo]:/moorabbin|east melbourne|mount kuring gai|mount druitt/.test(key)?null:hospitalPhotos.find(([pattern])=>pattern.test(key))
 return `<span class="hospitalThumb" aria-hidden="true"><svg viewBox="0 0 64 52" fill="none"><path fill="#d1e1f6" d="M0 0h64v52H0z"/><circle cx="51" cy="11" r="6" fill="#fff3c9"/><path fill="#7589ac" d="M6 23h52v23H6z"/><path fill="#fff" d="M20 10h24v36H20z"/><path stroke="#be3563" stroke-width="3" d="M32 14v10m-5-5h10"/><path stroke="#badef5" stroke-width="4" stroke-dasharray="5 3" d="M9 30h48M9 37h48"/><path fill="#455478" d="M27 38h10v9H27z"/><path stroke="#8296ab" stroke-width="2" d="M0 47h64"/></svg>${photo?`<img loading="lazy" alt="" ${deferPhoto?'data-src':'src'}="/fast/thumb-${photo[1]}.webp" onerror="this.remove()">`:''}</span>`
}
function siteText(l){return [siteLabel(l),...(unnamedSite(l)?[]:[l.city,l.state]),originCode()&&namedLocation(l)?kmLabel(siteKm(l)):''].filter(Boolean).join(' · ')}
const motionPreference=matchMedia("(prefers-reduced-motion: reduce)")
const fixedSites=new Map()

// A city link carries a public registry site identity, never a patient location.
let cityEntry=history.state?.siteEntry&&history.state.siteEntry.id===opened.id?history.state.siteEntry:null
if(opened.id&&location.hash){
 try{
  const site=JSON.parse(decodeURIComponent(location.hash.replace(/^#(NCT\d{8}~)?/,'')))
  if(Array.isArray(site)&&site.length===3&&site.every(x=>typeof x==='string'))cityEntry={id:opened.id,site}
 }catch{}
 history.replaceState({siteEntry:cityEntry},'',trialUrl(opened.id))
}
function isFixed(s){
 return chosen.has(s.id)&&fixedSites.get(s.id)?.key===selected(s)?.key
}
function handoutLocation(s,l){
 if(!l)return 'Site to confirm'
 const status=!l.review.available?l.review.label:unnamedSite(l)?'Hospital unconfirmed':!l.state?'Location unconfirmed':'Places unconfirmed'
 const place=unnamedSite(l)?siteLabel(l):[siteLabel(l),l.city,l.state].filter(Boolean).join(', ')
 // Tell the doctor when the hospital confirmed the study.
 const check=siteCheck(s,l)
 if(check)return place+' · Verified with the site · '+checkDate(check)+' · Confirm current places'
 return status+' · '+place
}
function rotateOptions(s){
 const nearby=mode==="detail"?ordered(s):cardSites(s).filter(l=>!limOnly||book||verifiedSite(s,l))
 const choices=nearby.filter(namedLocation)
 return choices.includes(selected(s))?choices:[]
}
function refreshSite(s){
 const panel=$('#studySites')
 if(!panel)return
 panel.innerHTML=sitePanel(s)
 if(mode==='detail')rememberStudy(s.id)

 updateContact(s)
}
function chooseSite(id,n){
 const s=findStudy(id),site=s.sites[n]
 if(!site)return
 chosen.set(id,site)
 fixedSites.set(id,site)
 history.replaceState({...history.state,siteEntry:{id,site:[site.name,site.city,site.zip]}},'',location.href)
 refreshSite(s)
 const action=$('#teamContact')||$('#contact')
 action.focus({preventScroll:true})
 if($('#studySites').getBoundingClientRect().top<0)$('#studySites').scrollIntoView({block:'center'})
}
function toggleSites(button){
 const list=$('#sites'),open=list.hidden
 list.hidden=!open
 $('.siteCurrent').hidden=open
 button.setAttribute('aria-expanded',String(open))
 button.textContent=open?'Close':`Change site (${list.querySelectorAll('.siteSelect').length})`
}
function checkResults(s){
 const rows=tests(s)
 // The registry minimum includes a conditional adolescent cohort.
 const conditional=rows.filter(([i])=>i===0&&s.conditionalAge&&answers[i]>=12&&answers[i]<18)
 const scored=rows.filter(row=>answers[row[0]]>=0&&!conditional.includes(row))
 const matches=scored.filter(([i,,,ok])=>ok(answers[i]))
 const failed=scored.filter(([i,,,ok])=>!ok(answers[i]))
 return {rows,scored,matches,failed,conditional}
}
function scorePanel({rows,matches}){
 const remaining=rows.length-matches.length
 const review=remaining?`<span>To confirm</span> ${remaining}`:'<span>Study team review needed</span>'
 return `<div class="scorePanel"><strong><span>Checks matched</span> ${matches.length}/${rows.length}</strong> · ${review}</div>`
}
function saveAction(s,detail=false){
 const on=saved.has(s.id)
 return `<button ${detail?'id="heart"':''} class="pill saveAction" aria-pressed="${on}" onclick="toggle('${s.id}')">${heart(s.id)}${on?' Saved':' Save'}</button>`
}
function studyHeading(s,heading){
 return `<div class="studyHeading">${studyIllustration(s.art||0,s.type==='General research')}${heading}</div>`
}
function verifiedSite(s,l){
 return !!siteCheck(s,l)
}
function verifiedFirst(a,b){
 const has=s=>searchSites(s,cardSites(s),book?'':term).some(l=>verifiedSite(s,l))
 return Number(has(b))-Number(has(a))
}
function visibleSite(s){
 const row=document.querySelector(`[data-rotation="${s.id}"] .siteSlide.active`)
 return row&&s.sites[Number(row.dataset.site)]
}
function cardSiteName(l){
 return siteLabel(l)
  .replace(/^(?:St Vincent's Hospital - )?The Kinghorn Cancer Centre$/i,'Kinghorn Cancer Centre')
  .replace(/^Barwon Health – University Hospital Geelong$/i,'University Hospital Geelong')
}
function cardCity(l){
 const city=l.city?.trim()
 // This registry entry repeats the state in the city field.
 if(city==='QLD'&&l.zip==='4101'&&siteLabel(l)==='Icon Cancer Centre South Brisbane')return 'South Brisbane'
 return city!==l.state?city:''
}
function namedLocation(l){
 return !unnamedSite(l)&&l.review.available&&cardCity(l)&&l.state
}
function hospitalLine(s,l){
 const place=cardCity(l)+', '+l.state
 return `<span class="siteLine"><strong>${esc(cardSiteName(l))}</strong>${locationTick(s,l)}<span class="sitePlace">${esc(place)}</span></span>`
}
// Reserve single-site and explicitly selected hospitals before distributing the others.
function renderCards(rows){
 const recent=book?recentStudies():[]
 const used=new Map()
 const count=l=>used.get(cardSiteName(l).toLowerCase())||0
 const reserve=l=>used.set(cardSiteName(l).toLowerCase(),count(l)+1)
 const cards=rows.map(s=>{
  const sites=searchSites(s,cardSites(s),book?'':term).filter(l=>namedLocation(l)&&(book||!limOnly||verifiedSite(s,l)))
  const sorted=!book&&(sortBy==='near'||sortBy==='site')
  const lastSite=recent.find(x=>x.id===s.id)?.site
  const preferred=sites.find(l=>l.key===lastSite)||sites.find(l=>l===chosen.get(s.id))
  if(originCode()&&sortBy!=='site')sites.sort((a,b)=>siteKm(a)-siteKm(b))
  // Verified first should open on the hospital that was verified.
  const proven=sites.find(l=>verifiedSite(s,l))
  const first=(book&&preferred)||(sorted||originCode()?sites[0]:preferred||proven||(sites.length===1?sites[0]:null))
  if(first)reserve(first)
  return {s,sites,first}
 })
 return cards.map(({s,sites,first},index)=>{
  if(!first&&sites.length){
   first=sites.slice().sort((a,b)=>Number(verifiedSite(s,b))-Number(verifiedSite(s,a))||count(a)-count(b)||cardSiteName(a).length-cardSiteName(b).length)[0]
   reserve(first)
  }
  return card(s,sites,first,index)
 }).join('')
}
function locationStrip(s,sites,first,index){
 if(!first&&isANZ(s.id))return '<p class="anzArea">'+esc([...new Set(s.sites.map(l=>l.state).filter(Boolean))].join(', ')||'Australia')+' · Confirm location '+locationTick(s)+'</p>'
 if(!first)return ''
 if(listLayout&&!book){
  const label=l=>hospitalLine(s,l)+distanceBadge(l)
  return `<div class="rowSite" data-rotation="${s.id}"><span class="siteSlide active" data-site="${s.sites.indexOf(first)}">${label(first)}</span>
  ${sites.length>1?`<details><summary>+${sites.length-1} more</summary>${sites.filter(l=>l!==first).map(l=>`<p>${label(l)}</p>`).join('')}</details>`:''}</div>`
 }
 const rest=sites.filter(l=>l!==first)
 // Offset later slides too, so shared sites do not rotate in lockstep.
 if(rest.length>1&&!originCode()&&sortBy!=='site'){
  const offset=index%rest.length
  rest.push(...rest.splice(0,offset))
 }
 const slides=[first,...rest].map((l,i)=>`<div class="local siteSlide${i?'':' active'}" data-site="${s.sites.indexOf(l)}">
 ${hospitalImage(l,i>0)}${hospitalLine(s,l)}</div>`).join('')
 return `<div class="locationStrip" data-rotation="${s.id}"><div class="siteStack">${slides}</div>
 ${rest.length?`<button class="nextLocation" type="button" aria-label="Show next trial location" onclick="advanceSite(this.closest('.locationStrip'))">${icon('next',18)}</button>`:''}</div>`
}
function advanceSite(strip){
 const slides=strip.querySelectorAll('.siteSlide')
 const current=strip.querySelector('.active')
 const next=current.nextElementSibling||slides[0]
 current.classList.remove('active')
 const photo=next.querySelector('img[data-src]')
 if(photo){photo.src=photo.dataset.src;delete photo.dataset.src}
 next.classList.add('active')
 const study=findStudy(strip.dataset.rotation)
 dismissTips()
 const site=study.sites[Number(next.dataset.site)]
 const distance=strip.closest('.trial').querySelector('.distance')
 if(distance)distance.outerHTML=distanceBadge(site)
 const action=strip.closest('.savedStudy')?.querySelector('.siteAction')
 if(action)action.innerHTML=savedContact(study,site)
}
setInterval(()=>{
 if(document.hidden||modal.open||motionPreference.matches||mode!=='list'||book||originCode()||sortBy==='near'||sortBy==='site')return
 document.querySelectorAll('.locationStrip:has(.nextLocation)').forEach(strip=>{
  if(strip.closest('.trial').matches(':hover,:has(:focus-visible)')||strip.querySelector('.siteSlide:focus-within,[aria-expanded=true]'))return
  const rect=strip.getBoundingClientRect()
  if(rect.bottom>0&&rect.top<innerHeight)advanceSite(strip)
 })
},5500)
function listingTitle(s){
 return `<div class="titleBlock"><h3 class="trialTitle"><button class="openTitle" aria-label="View study · ${esc(s.name)}" onclick="openTrial('${s.id}')"></button>${medicalText(s.name,true)}</h3></div>`
}
function matchLine(s){
 const {matches,failed}=checkResults(s)
 if(failed.length||!matches.length)return ''
 // Translate each field and value independently. Joining them in one text
 // node makes a dynamic match impossible to look up in the language pack.
 const why=matches.slice().sort(([a],[b])=>Number(a===0)-Number(b===0)).map(([i,label])=>`<li><span>${esc(i===1?'Stage':label)}</span> · <span>${esc(answerName(i))}</span></li>`).join('')
 return `<details class="matchLine"><summary>✓ Matches your answers</summary><ul>${why}</ul></details>`
}
function involvement(s,visits=null){
 const info=facts(s)
 const plan=s.takeaways?.participation
 return `<details class="involvement${visits?' closer':''}"><summary>What’s involved${visits?' · '+visitLabel(visits):''}</summary>
 ${visits?visitSummary(s)+'<p>'+localQuestion(s)+'</p>':''}
 ${plan?`<p>${esc(plan)}</p>`:''}
 ${info.slice(2,4).map(([k,v])=>`<p><b>${k}</b> · ${esc(v)}</p>`).join('')}</details>`
}
function studyRow(s,sites,first,index){
 return `<article class="trial scanRow" data-study="${s.id}">
 <div class="rowMain">${listingTitle(s)}
 ${locationStrip(s,sites,first,index)}
 ${matchLine(s)}<div class="rowMeta">${visitBadge(s)}<details class="rowSummary"><summary>Study summary</summary>
 ${cardBrief(s)}</details></div></div>
 <div class="rowActions"><button class="primary" onclick="openTrial('${s.id}')">View study →</button>${saveAction(s)}</div>
 </article>`
}
function savedChecks(s){
 const {rows,matches,failed,conditional}=checkResults(s)
 const pending=[...failed,...conditional,...rows.filter(([i])=>answers[i]===-1||!(i in answers)).sort(([a],[b])=>Number(a===0)-Number(b===0))]
 const labels=items=>items.slice(0,2).map(([i,label])=>`<span>${esc(i===1?'Stage':label)}</span>`).join(' · ')+(items.length>2?` +${items.length-2} <span>more</span>`:'')
 if(!rows.length)return '<span>The study team checks the full rules before you can join.</span>'
 return `<div>${matches.length?`<div class="agree"><strong>✓ Matches your answers</strong> ${labels(matches)}</div>`:''}
 ${pending.length?`<div><strong>Still to confirm</strong> ${labels(pending)}</div>`:'<span>Study team review needed</span>'}</div>
 ${rows.some(([i])=>!(i in answers))?`<button class="help" onclick="openTrial('${s.id}');refine('${s.id}')">Check answers →</button>`:''}`
}
function savedContact(s,l){
 if(!l&&!isANZ(s.id))return ''
 const direct=!isANZ(s.id)&&!!l?.review?.available
 const label=isANZ(s.id)?'Find study contacts':direct?'Contact study team':'Request status'
 return `<button class="pill" onclick="enquiry('${s.id}',${direct})">${label}</button>`
}
function savedStudy(s,sites,first,index){
 const follow=(window.followList?.()||[]).filter(r=>r.key.split('|')[0]===s.id)
 const visits=accessFor(s)
 return `<article class="trial savedStudy" data-study="${s.id}">
 <div class="shortInfo">
 <div class="shortTitle">${studyHeading(s,listingTitle(s))}<button class="unSave" aria-label="Remove from saved trials" onclick="toggle('${s.id}')">${heart(s.id)}</button></div>
 <div class="cardPlace">${locationStrip(s,sites,first,index)}${first&&originCode()?distanceBadge(first):''}</div>
 ${cardBrief(s)}</div>
 <div class="shortCheck">${savedChecks(s)}
 ${follow.map(r=>{
  const l=s.sites.find(x=>x.key===r.key)
  return l?`<button class="followLink" data-key="${esc(l.key)}" onclick="openFollow(this.dataset.key)">${planLabel(r.due,r.status)} · ${esc(siteLabel(l))} →</button>`:''
 }).join('')}</div>
 <div class="shortMore">${involvement(s,visits)}</div>
 <div class="shortActions"><button class="primary" onclick="openTrial('${s.id}')">View study →</button><span class="siteAction">${savedContact(s,first)}</span></div>
 </article>`
}
function card(s,sites,first,index){
 if(listLayout&&!book)return studyRow(s,sites,first,index)
 if(book&&section==='saved')return savedStudy(s,sites,first,index)
 const actions=`<div class="cardBottom"><button class="primary" onclick="openTrial('${s.id}')">View study →</button>${saveAction(s)}</div>`
 return `<article class="trial" data-study="${s.id}"><div class="copy">
 ${studyHeading(s,listingTitle(s))}
 <div class="cardPlace">${locationStrip(s,sites,first,index)}${first&&originCode()?distanceBadge(first):''}</div>
 <div class="cardBody">${cardBrief(s)}${matchLine(s)}</div>
 <div class="cardExtras">${visitBadge(s)}</div>
 ${actions}
 </div></article>`
}

function saveStudyLabel(id){return heart(id)+(saved.has(id)?'<span>Saved</span>':'<span>Save study</span>')}
function siteOption(s,x,current){
 const place=unnamedSite(x)?'Hospital name unconfirmed':[x.city,x.state].filter(Boolean).join(', ')
 const distance=originCode()&&namedLocation(x)?kmLabel(siteKm(x)):''
 return `<button class="siteSelect" aria-pressed="${current}" onclick="chooseSite('${s.id}',${s.sites.indexOf(x)})">${hospitalImage(x)}<span><b>${esc(siteLabel(x))}</b>
 <small>${[place,distance].filter(Boolean).map(esc).join(' · ')}${current?' · <span>Selected</span>':''}</small>
 ${verifiedSite(s,x)?`<small class="siteSeal">${seal(true)} <span>Verified with the site</span></small>`:x.review.available?'':`<small class="siteClosed">${esc(x.review.label)}</small>`}</span></button>`
}
function sitePanel(s){
 const l=selected(s),sites=ordered(s),nearby=rotateOptions(s),verified=verifiedSite(s,l)
 const direct=!verified&&!isANZ(s.id)&&l.review.available
 const save=`<button id="saveStudy" aria-pressed="${saved.has(s.id)}" onclick="toggle('${s.id}')">${saveStudyLabel(s.id)}</button>`
 const note=l.local?.placesNote?esc(l.local.placesNote):verified?'Ask the team if this site has places available.':isANZ(s.id)?'Ask the team which locations have places.':l.review.confirmed?'Ask Eva for a status update before making travel plans.':''
 return `<div class="locationHead"><h2>Study site</h2>
 ${sites.length>1?`<button type="button" class="changeSite" aria-expanded="false" aria-controls="sites" onclick="toggleSites(this)">Change site (${sites.length})</button>`:''}</div>
 ${history.state?.forumRegion && !nearby.some(x=>x.state===history.state.forumRegion)?'<p role="status">No matching site is currently listed in your selected state. Showing another location.</p>':''}
 ${sites.length>1?`<div id="sites" hidden>${nearby.length<sites.length?'<p>Includes sites outside your filters.</p>':''}
 ${sites.map(x=>siteOption(s,x,x===l)).join('')}
 <div class="visitPanel">${siteMap(s)}</div></div>`:''}
 <div class="siteCurrent"><div aria-live="polite" aria-atomic="true"><div class="siteIdentity">${hospitalImage(l)}<div><b id="contactSiteName" title="${esc(siteLabel(l))}">${esc(cardSiteName(l))}</b><div>${unnamedSite(l)?'':esc([l.city,l.state].filter(Boolean).join(', '))} ${namedLocation(l)?distanceBadge(l):''}</div></div></div>
 ${siteStatus(s,l)}</div>
 ${note?`<div class="openingNote">${note}</div>`:''}
 <div class="applyDock">${direct?`<button id="teamContact" aria-labelledby="teamContact contactSiteName" onclick="enquiry('${s.id}',true)">Contact study team →</button>${save}`:''}
 <button id="contact" aria-labelledby="contact contactSiteName" class="${direct?'quiet':''}" onclick="enquiry('${s.id}')">${verified?'Contact study team →':'Ask Eva to check for me'}</button>
 ${direct?'':save}
 <small id="contactHint"></small></div>
 ${window.contactPlan?.(s,l)||""}</div>`
}
// Local handoff only. Never include patient answers or treat drafts as verified.
function siteReview(id){
 const s=findStudy(id),site=selected(s)
 const location=[siteLabel(site),site.city,site.state,site.zip?.match(/[0-9]{4}$/)?.[0]].filter(Boolean).join(', ')
 const fields=['Breast cancer group','Places available','Key requirements or exclusions','Hospital visits','Local or video visits','Travel support','Public referral contact']
 popup(`<form id="siteReview"><div class="kicker">${id}</div><h2>Site update</h2><strong>${esc(location)}</strong>
 <p>For study teams. Use public study information only. Leave unknown details blank. This draft stays here until you copy it.</p>
 <label>Recruitment<select required><option value="">Choose status</option><option>Open</option><option>Waitlist</option><option>Paused</option><option>Closed</option><option>Unconfirmed</option></select></label>
 ${fields.map(label=>`<label>${label}<input maxlength="240" autocomplete="off"></label>`).join('')}
 <button class="primary">Copy site update</button><p role="status"></p></form>`)
 const form=$('#siteReview')
 form.onsubmit=async e=>{
  e.preventDefault()
  const values=Array.from(form.querySelectorAll('select,input'),el=>el.value.trim())
  const draft=[id,location,'Prepared '+new Date().toLocaleDateString('en-AU'),...['Recruitment',...fields].map((label,i)=>values[i]?label+' · '+values[i]:'').filter(Boolean)].join('\n')
  const status=form.querySelector('[role=status]')
  try{await navigator.clipboard.writeText(draft);status.textContent='Copied for review. Nothing has been published.'}
  catch{status.textContent='Select and copy this update.';const box=document.createElement('textarea');box.value=draft;status.append(box);box.select()}
 }
}
function requestStatus(s,place){
 evaJourney('status')
 const study=s.id
 popup(`<div class="enquiry"><div class="kicker">Study ${study}</div>
 <h2>Request status</h2>
 <strong>${esc(place)}</strong>
 <p>Eva will check this location and email you if we get an update.</p>
 <form id="statusRequest" method="post">
 <label for="statusEmail"><strong>Your email address</strong></label>
 <input id="statusEmail" type="email" autocomplete="email" inputmode="email" autocapitalize="none" maxlength="254" required style="width:100%;box-sizing:border-box;margin:8px 0;padding:14px;border:1px solid #997989;border-radius:14px;font:inherit;font-size:16px">
 <p style="font-size:14px;line-height:1.5">By submitting, you agree to share your email, the study and the site with Eva for this check. We won’t include your eligibility answers or sign you up.</p>
 <div role="alert" style="color:#971742"></div>
 <button type="submit" class="primary" style="width:100%">Submit request →</button>
 </form>
 ${selected(s).review.available?`<button class="help" onclick="enquiry('${study}',true)">Contact the study team instead →</button>`:''}</div>`)
 const form=$('#statusRequest'),button=form.querySelector('button'),error=form.querySelector('[role=alert]')
 form.onsubmit=async event=>{
  event.preventDefault()
  if(button.disabled)return
  const email=form.querySelector('input').value.trim()
  error.textContent=''
  button.disabled=true
  button.textContent='Submitting…'
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),15000)
  try{
   const response=await fetch('https://eva-visit-counts.khalaresearch.chatgpt.site/status',{
    method:'POST',referrerPolicy:'no-referrer',credentials:'omit',redirect:'error',cache:'no-store',
    signal:abort.signal,body:JSON.stringify({study,site:place,email})
   })
   if(response.status!==204)throw response.status
   evaJourney('accepted')
   form.reset()
   if(modal.open&&form.isConnected)popup(`<div class="enquiry"><h2>Request received</h2>
    <strong>${esc(place)}</strong><p>Eva will email you when the site responds.</p>
    <button class="primary" onclick="modal.close()">Back to study</button></div>`)
  }catch(status){
   error.textContent=status===400?'Check your email address and try again.':status===422?'This location has changed. Check the study site again.':status===429?'Please try again later.':'We couldn’t confirm your request. Please try again.'
   button.disabled=false
   button.textContent='Try again →'
  }finally{clearTimeout(timer)}
 }
}
function enquiry(id,direct=false){
 if(isANZ(id))return popup(`<h2>Contact the study team</h2><p>Open the ANZCTR record and look under Contacts. Ask whether your location is taking participants and quote ${id}.</p>${registryContact(id)}<details><summary>What to ask</summary><p>Hello, I am asking about study ${id}. Is the study accepting enquiries in ${esc(siteLabel(selected(findStudy(id))))}? Do I need a referral?</p></details>`)
 const s=findStudy(id)
 if(!s)return
 const site=selected(s)
 const place=unnamedSite(site)?siteLabel(site):[siteLabel(site),siteLabel(site).includes(site.city)?'':site.city,site.state].filter(Boolean).join(', ')
 if(!verifiedSite(s,site)&&(!direct||!site.review.available))return requestStatus(s,place)
 evaJourney('open')
 const message=`Hello, I’m interested in study ${id} at ${place}. Is the breast cancer group open here? ${s.takeaways?.ask||'Could you tell me how often I would need to visit?'}${accessFor(s)?" "+localQuestion(s):""} How can I apply and do I need a referral?`
 popup(`<div class="enquiry"><div class="kicker">Study ${id}</div><h2>Contact the study team</h2>
 <strong>${esc(place)}</strong>
 <p>${site.local?.phone?'Ask if this site is taking participants.':'Ask if this site is taking participants. Email drafts exclude your questionnaire answers.'}</p>
 <div id="info" role="status" style="overflow-wrap:anywhere"></div>${site.local?.phone?'':'<small>Review before sending</small>'}
 <button class="help" id="copyStudy">Copy study ID</button>
 <details><summary>What to ask</summary><p>${esc(message)}</p><button class="pill" id="copyMessage">Copy enquiry</button></details></div>`)
 $('#copyStudy').onclick=async e=>{
  const button=e.currentTarget
  try{await navigator.clipboard.writeText(id);button.textContent='Study ID copied'}
  catch{button.textContent=id}
 }
 $('#copyMessage').onclick=async e=>{
 const button=e.currentTarget
 try{await navigator.clipboard.writeText(message);button.textContent='Copied ✓'}
 catch{const range=document.createRange();range.selectNodeContents(button.previousElementSibling);getSelection().removeAllRanges();getSelection().addRange(range);button.textContent='Text selected · Copy to use'}
 }
 contacts(id,`Hello, I’m interested in study ${id} at ${place}. Is this site accepting participants? Could you tell me who to contact and whether I need a referral?`)
}
const monthNames='January February March April May June July August September October November December'.split(' ')
function recruitmentTiming(s,compact=false){
 if(isANZ(s.id))return 'ANZCTR · '+date(anzFeed.asOf)+' · Confirm places'
 const status=live?'Listed as recruiting in Australia.':'Listed as recruiting on '+date(stamp)+'.'
 const start=s.start
 if(!start||!/^\d{4}(-(?:0[1-9]|1[0-2])(-\d{2})?)?$/.test(start.date))return compact?'Start date unavailable':status+' '
 const [year,month]=start.date.split('-')
 const when=month?monthNames[+month-1]+' '+year:year
 if(compact&&start.type==='ACTUAL')return 'Started · '+when
 if(compact&&start.type==='ESTIMATED')return 'Estimated study start · '+when
 if(start.type==='ACTUAL')return status+' First person joined in '+when+'.'
 if(start.type==='ESTIMATED')return status+' Estimated study start · '+when+'.'
 return compact?'Start date unavailable':status+' '
}
const briefIcon='<svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.5 4c1.2 5.9 2.4 7.1 8 8.5-5.6 1.2-6.8 2.5-8 8.5-1.3-6-2.4-7.3-8.5-8.5C7.1 11.1 8.2 9.9 9.5 4ZM18 0c.6 3.4 1.5 4.2 5 5-3.5.7-4.4 1.6-5 5-.7-3.4-1.5-4.3-5-5 3.5-.8 4.3-1.6 5-5ZM19 15c.6 2.7 1.3 3.4 4 4-2.7.6-3.4 1.3-4 4-.6-2.7-1.3-3.4-4-4 2.7-.6 3.4-1.3 4-4Z"/></svg>'
const briefTitle='Eva Summary'
// Use the reviewed short description on dense cards. Keep full detail in the study.
function cardPlan(s){
 const summary=s.takeaways?.what||s.shortPlan
 return summary?.length>110&&s.shortPlan?.length<summary.length?s.shortPlan:summary
}
function cardBrief(s,detail=false){
 const plan=cardPlan(s)
 return `<div class="cardBrief">
 <div><b>What it is</b> · ${medicalText(plan,!detail)}</div>
 ${detail?`<div><b>Who it’s for</b> · ${medicalText(audience(s))}</div>`:''}

 </div>`
}
// The public category feed is identical for every study. Match IDs locally.
function studyDiscussion(s){
 if(!/^(NCT\d{8}|ACTRN\d{14})$/.test(s.id))return ''
 return `<section class="sheet" style="margin-top:14px" aria-label="Community discussion">
 <h2>Community discussion</h2><div id="studyThreads" data-id="${s.id}"></div>
 <a style="display:inline-flex;align-items:center;min-height:44px;font-weight:600;color:#80224a" href="/community/new?study=${s.id}" rel="noreferrer">Ask about this trial →</a>
 </section>`
}
async function loadStudyThreads(){
 const box=document.getElementById('studyThreads')
 if(!box)return
 const id=box.dataset.id
 const matches=[],visited=new Set()
 let cursor=0
 try{
  do{
   visited.add(cursor)
   const res=await fetch('https://eva-community.jack-3ac.workers.dev/community/api/feed?space=trials&sort=latest&role=&from='+encodeURIComponent(cursor),{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8500)})
   if(!box.isConnected)return
   if(!res.ok)throw Error()
   const page=await res.json()
   for(const post of page.items){
    if(post.gone||post.space!=='trials'||!/^[a-f0-9-]{36}$/.test(post.id))continue
    if((post.title+' '+(post.body||'')).match(/\b(NCT\d{8}|ACTRN\d{14})\b/i)?.[1].toUpperCase()===id)matches.push(post)
   }
   if(!page.next||visited.has(page.next))break
   cursor=page.next
  }while(box.isConnected)
  if(!box.isConnected)return
  const item=x=>`<a style="display:block;padding:12px 0;color:#652347;border-bottom:1px solid #ebdbe2;overflow-wrap:anywhere" rel="noreferrer" href="/community/?t=${x.id}">${esc(x.title.replace(' ['+id+']',''))} · ${Number(x.replies)||0} ${x.replies===1?'reply':'replies'}</a>`
  box.innerHTML=matches.slice(0,2).map(item).join('')+(matches.length>2?'<details><summary>More about this trial</summary>'+matches.slice(2).map(item).join('')+'</details>':'')
 }catch{
  if(box.isConnected)box.innerHTML='<a href="/community/s/trials">Browse trial discussions</a>'
 }
}
// Each study loads its own guide, so the finder stays small.
const studyGuides={}
async function loadGuide(s){
 if(studyGuides[s.id])return
 let guide=null
 try{
  const res=await fetch('/study-guides/'+s.id.toLowerCase()+'.json',{signal:AbortSignal.timeout(8000)})
  if(res.ok)guide=studyGuides[s.id]=await res.json()
 }catch(e){}
 if(mode!=='detail'||focused!==s.id||!$('#guideOverview'))return
 // Without a guide, show the short registry summary.
 $('#guideOverview').innerHTML=guideOverview(s,guide)
 $('#guideCriteria').innerHTML=guideCriteria(s,guide)
}
const guideLoading='<p role="status">Loading the study summary</p>'
// Explain each medical term once in a list, not every time it appears.
function guideList(items){
 const known=new Set
 return items.length?'<ul>'+items.map(item=>'<li>'+medicalText(item,false,known)+'</li>').join('')+'</ul>':'<p>Check the current registry record with the study team.</p>'
}
function guideFacts(s,g){
 const phase=/phase/i.test(s.phase)&&s.phase
 const aim=/1.*2/.test(phase)?'Tests doses and early results':/1/.test(phase)?'Tests safety and doses':/2/.test(phase)?'Checks if the treatment works':/3/.test(phase)?'Compares with current treatment':''
 const rows=[['Study phase',phase,aim],
  ['Treatment group',g.chance===null?'Ask how groups are decided':g.chance?'Decided by chance':phase&&'Not decided by chance',g.placebo?'Some people receive a placebo':g.chance?'No placebo':''],
  ['People planned',g.people&&g.people.toLocaleString('en-AU')],['Length',g.length]]
 return '<dl class="guideFacts">'+rows.filter(r=>r[1]).map(([k,v,note])=>`<div><dt>${k}</dt><dd><span>${esc(v)}</span>${note?`<small>${note}</small>`:''}</dd></div>`).join('')+'</dl>'
}
function officialListings(s){
 const link=(href,label)=>`<li><a href="${esc(href)}" target="_blank" rel="noopener noreferrer"><span>${label}</span> ↗</a></li>`
 return '<h3>Official listings</h3><ul class="officialListings">'+link(url(s.id),isANZ(s.id)?'ANZCTR record':'ClinicalTrials.gov record')+(hospitalPages[s.id]||[]).map(([group,href])=>link(href,group+' listing')).join('')+'</ul>'
}
function guideOverview(s,g){
 if(!g)return '<p>'+medicalText(s.overview||s.takeaways?.detail||s.takeaways?.what||s.title)+'</p>'+officialListings(s)
 return `<p>${medicalText(g.overview)}</p>
 ${g.date===s.updated?'':'<p class="criteriaNote">The registry changed this record after we wrote this summary. Check the official listing for new details.</p>'}
 ${guideFacts(s,g)}
 <h3>What happens if you join</h3>${guideList(g.steps)}
 ${officialListings(s)}`
}
function guideCriteria(s,g){
 const include=g?.include||[isANZ(s.id)?s.inclusion:s.takeaways?.who,tests(s).find(t=>t[0]===0)?.[2]].filter(Boolean)
 const exclude=g?.exclude||(s.exclusion?[s.exclusion]:[])
 return `<h3>May be able to join</h3>${guideList(include)}<h3>May not be able to join</h3>${guideList(exclude)}`
}
function patientOverview(s){
 const a=isANZ(s.id),g=studyGuides[s.id]
 return `<div class="patientOverview"><section class="sheet"><h2>Study overview</h2>
 <div id="guideOverview">${g?guideOverview(s,g):guideLoading}</div>
 <details><summary>Study record</summary><div class="recordMeta">${esc(s.sponsor)} · ${esc(s.phase)}<br>
 ${a?'ANZCTR · <span>Registered</span> '+date(s.registered||s.updated)+(s.registryUpdated?' · <span>Updated</span> '+date(s.registryUpdated):'')+' · <span>Exported</span> '+date(anzFeed.asOf):'ClinicalTrials.gov · Updated '+date(s.updated)}
 <br>${s.id}
 ${a?'<br><a href="/sources/">How Eva summarises ANZCTR records</a>':''}</div></details></section>
 <section class="sheet" id="takePart" tabindex="-1"><h2>Who can take part</h2>
 <div id="guideCriteria">${g?guideCriteria(s,g):guideLoading}</div>
 <p class="criteriaNote">These are selected criteria. The study team checks the full list and any exceptions.</p>
 <a class="allCriteria" href="${url(s.id)}" target="_blank" rel="noreferrer">See all criteria on the official registry ↗</a>
 <div id="check" tabindex="-1" aria-live="polite"></div></section></div>`
}
const patientTerms=[
 [/sacituzumab govitecan|sacituzumab tirumotecan/i,'Targeted cancer medicine','This medicine attaches to a protein called TROP2 on cells and delivers a cancer drug. It can affect healthy cells too.'],
 [/pembrolizumab/i,'Pembrolizumab','A medicine that helps the immune system recognise and attack cancer cells.'],
 [/hormone receptor-positive/i,'Hormone receptor-positive','The cancer cells have proteins that can use oestrogen or progesterone signals to grow. Hormone treatments may help block these signals.'],
 [/antibody[–-]drug conjugates?/i,'Antibody–drug conjugate','A medicine in two parts. One part finds a target on cells and carries a cancer drug to them.'],
 [/MRI/i,'MRI','A scan that uses magnets and radio waves to make detailed pictures inside the body.'],
 [/HER2-ultralow/i,'HER2-ultralow','A test found a very small amount of HER2 protein on the cancer cells. Your doctor can explain the result.'],
 [/oestrogen receptors?|progesterone receptors?|receptors?/i,'Receptor','A protein that picks up signals. Some breast cancer cells use signals from hormones to grow.'],
 [/PD-L1/i,'PD-L1','A protein that can help cancer cells avoid the immune system. The level on a tumour sample can affect which treatments a study offers.'],
 [/infusions?/i,'Infusion','A medicine given slowly, often through a small tube in a vein.'],
 [/cycles?/i,'Treatment cycle','A block of time in a treatment plan. It may include days on treatment and days off.'],
 [/placebo/i,'Placebo','A look-alike treatment without the active study medicine. Other treatments may still be given.'],
 [/HER2-positive/i,'HER2-positive','The cancer cells have high levels of HER2 protein or extra copies of the HER2 gene. Some medicines target HER2.'],
 [/HER2-negative/i,'HER2-negative','The lab test did not show high enough levels of HER2 for a positive result. Your team can explain the exact score.'],
 [/HER2-low/i,'HER2-low','A small amount of HER2 protein was found on the cancer cells. Your team can check whether your result fits the study.'],
 [/HER2/i,'HER2','A protein involved in cell growth. A lab test on the cancer helps determine which treatments may be suitable.'],
 [/ER-positive|ER-negative|hormone-sensitive|low-ER|hormone receptors?|ER|PR/i,'Hormone receptors','These proteins can let hormones help cancer cells grow. ER refers to oestrogen receptors and PR to progesterone receptors.'],
 [/triple-negative/i,'Triple-negative','The cancer tests negative for oestrogen receptors, progesterone receptors and HER2.'],
 [/PIK3CA/i,'PIK3CA','A gene that helps control cell growth. A tumour or blood test may show a change that a study drug targets.'],
 [/DCIS/,'DCIS','Abnormal cells inside a milk duct that have not spread into surrounding breast tissue.'],
 [/metastatic/i,'Metastatic','Cancer that has spread to distant parts of the body. This is also called stage 4.'],
 [/locally advanced/i,'Locally advanced','Cancer that has grown into nearby tissues or lymph nodes without spreading to distant organs.'],
 [/advanced/i,'Advanced cancer','This can mean cancer that has grown into nearby tissues or spread to distant parts of the body. Each study specifies which stages it includes.'],
 [/lymph nodes?/i,'Lymph nodes','Small parts of the immune system. Doctors often check nodes under the arm for breast cancer cells.'],
 [/CDK4\/6/i,'CDK4/6 inhibitors','Medicines that block proteins cancer cells use to divide, such as ribociclib and palbociclib.'],
 [/immunotherapy/i,'Immunotherapy','Treatment that helps the immune system recognise or attack cancer cells.'],
 [/radiation therapy|radiation|radiotherapy/i,'Radiation therapy','Treatment using high-energy radiation to damage cancer cells. Imaging scans can also use radiation for a different purpose.'],
 [/chemotherapy|chemo/i,'Chemotherapy','Medicines that kill or slow the growth of fast-growing cells, including cancer cells.'],
 [/docetaxel/i,'Docetaxel','A chemotherapy medicine usually given through a drip into a vein.'],
 [/biops(?:y|ies)/i,'Biopsy','A procedure to take a small sample of tissue or cells for testing.'],
 [/pathology report/i,'Pathology report','Lab results from tissue or cells removed during a biopsy or surgery. Your care team can give you a copy.'],
 [/pathology/i,'Pathology','Lab tests on cells or tissue to find out more about a disease.'],
 [/biomarkers?/i,'Biomarker','A feature of a tumour or your body that can help doctors choose tests or treatments.'],
 [/mastectomy/i,'Mastectomy','Surgery to remove the breast.'],
 [/lumpectomy|breast-conserving surgery/i,'Breast-conserving surgery','Surgery to remove the cancer and some surrounding tissue while keeping most of the breast.'],
 [/hormone therapy|endocrine therapy/i,'Hormone therapy','Treatment that blocks hormones or lowers their levels to slow some breast cancers.'],
 [/targeted therapy/i,'Targeted therapy','Treatment that targets specific features of cancer cells.'],
 [/randomised|randomized/i,'Randomised','A computer assigns participants to study groups by chance.'],
 [/recurrence/i,'Recurrence','Cancer that has come back after treatment.'],
 [/BRCA1|BRCA2|BRCA/i,'BRCA genes','Genes that help repair DNA. Certain changes in these genes can affect cancer risk and treatment choices.'],
 [/TP53/i,'TP53','A gene that helps stop damaged cells from growing. Some trials look for a particular change in this gene.'],
 [/ECOG/i,'ECOG score','A rating of how easily you manage daily activities. Your care team can tell you your score.'],
 [/RECIST/i,'RECIST','Rules doctors use to measure tumours on scans and track how they change.'],
 [/androgen receptors?/i,'Androgen receptors','Proteins in cells that respond to hormones such as testosterone. A lab can test for them.'],
 [/neoadjuvant/i,'Neoadjuvant','Treatment given before the main treatment, often before surgery.'],
 [/adjuvant/i,'Adjuvant','Extra treatment after the main treatment to reduce the chance of cancer coming back.'],
 [/oncologists?/i,'Oncologist','A doctor who specialises in treating cancer.'],
 [/invasive/i,'Invasive','Cancer that has grown beyond the tissue where it started. This alone does not mean it has spread to distant organs.'],
 [/PET scan/i,'PET scan','A scan that uses a small amount of a radioactive substance to show activity inside the body.'],
 [/tumou?rs?/i,'Tumour','A growth of cells that can be cancerous or non-cancerous.']
]
const termPattern=new RegExp('\\b(?:'+patientTerms.map(([re])=>'('+re.source+')').join('|')+')\\b','gi')
let definitionId=0
function medicalText(value,listing=false,known=null){
 const text=String(value??'')
 let result='',end=0
 for(const match of text.matchAll(termPattern)){
  const index=match.slice(1).findIndex(group=>group!==undefined)
  const [,title,meaning]=patientTerms[index],id='definition-'+(++definitionId)
  if(known?.has(title))continue
  known?.add(title)
  const word=listing
   ? `<span class="medicalWord" aria-describedby="${id}">${esc(match[0])}</span>`
   : `<button type="button" class="medicalWord" aria-describedby="${id}" aria-expanded="false">${esc(match[0])}</button>`
  result+=esc(text.slice(end,match.index))+`<span class="wordPair">${word}<span role="tooltip" popover="manual" class="definition" id="${id}"><strong>${esc(title)}</strong>${esc(meaning)}</span></span>`
  end=match.index+match[0].length
 }
 return result+esc(text.slice(end))
}
let activeWord=null,pinnedWord=null,wordTimer
function hideWord(){
 clearTimeout(wordTimer)
 if(!activeWord)return
 const tip=activeWord.nextElementSibling
 tip.hidePopover?.()
 tip.classList.remove('visible')
 if(activeWord.hasAttribute('aria-expanded'))activeWord.setAttribute('aria-expanded','false')
 activeWord=pinnedWord=null
}
function showWord(word){
 if(activeWord===word)return
 hideWord()
 closeReports()
 dismissTips()
 activeWord=word
 const tip=word.nextElementSibling
 if(tip.showPopover)tip.showPopover()
 else tip.classList.add('visible')
 positionTip(tip)
 if(word.hasAttribute('aria-expanded'))word.setAttribute('aria-expanded','true')
}
document.addEventListener('pointerover',e=>{
 if(e.target.closest('.wordPair')?.contains(activeWord))clearTimeout(wordTimer)
 const word=e.target.closest('.medicalWord')
 if(word&&e.pointerType==='mouse')showWord(word)
})
document.addEventListener('pointerout',e=>{
 const pair=e.target.closest('.wordPair')
 if(pair&&pair.contains(activeWord)&&!pair.contains(e.relatedTarget)&&!pinnedWord&&!activeWord.matches(':focus-visible'))wordTimer=setTimeout(hideWord,200)
})
document.addEventListener('focusin',e=>{
 if(e.target.matches('.medicalWord'))showWord(e.target)
 else hideWord()
})
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.wordPair'))hideWord()})
document.addEventListener('click',e=>{
 const word=e.target.closest('.medicalWord')
 if(!word)return
 const listing=word.closest('.trial[data-study]')
 if(listing){
  hideWord()
  return openTrial(listing.dataset.study)
 }
 if(pinnedWord===word)return hideWord()
 showWord(word)
 pinnedWord=word
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&activeWord){e.preventDefault();hideWord()}
})
for(const event of ['scroll','resize'])window.addEventListener(event,()=>{
 if(!activeWord)return
 const r=activeWord.getBoundingClientRect()
 if(!activeWord.isConnected||r.bottom<=0||r.top>=innerHeight)hideWord()
 else positionTip(activeWord.nextElementSibling)
},{capture:true,passive:true})
const progressKey='eva.trialSteps.1'
function refreshSave(){
 const main=$('#saveStudy')
 if(main){main.setAttribute('aria-pressed',String(saved.has(focused)));main.innerHTML=saveStudyLabel(focused)}
 const btn=$('.navline .saveAction')
 if(!btn)return
 btn.setAttribute('aria-pressed',String(saved.has(focused)))
 btn.innerHTML=heart(focused)+(saved.has(focused)?' Saved':' Save')
}
let snapshotText
async function fullRecord(s){
 if(s.criteria!==undefined)return s
 snapshotText??=retrieve('./au.json').catch(e=>{snapshotText=null;throw e})
 const record=(await snapshotText).studies.find(row=>row.id===s.id&&row.updated===s.updated)
 if(!record)throw Error('Snapshot changed')
 s.criteria=record.criteria;s.summary=record.summary
 return s
}
function jumpToStudyPart(id){
 const panel=document.getElementById(id)
 panel.focus({preventScroll:true})
 panel.scrollIntoView({block:'start'})
}
// A refresh redraws the open study with newer data. It is not a new visit.
function openTrial(id,refresh=false){
 document.body.classList.remove('home');homeRoot=null
 $('#toast').textContent=''
 const s=findStudy(id)
 if(!s)return back()
 const preferred=history.state?.forumRegion
 if(preferred && !isFixed(s)){
  const site=ordered(s).find(l=>namedLocation(l)&&l.state===preferred)
  if(site){chosen.set(id,site);fixedSites.set(id,site)}
 }
 if(cityEntry?.id===id){
  const [name,city,zip]=cityEntry.site
  const site=s.sites.find(l=>l.name===name&&l.city===city&&l.zip===zip)
  if(site){chosen.set(id,site);fixedSites.set(id,site);cityEntry=null}
  else if(!checking){cityEntry=null;toast('This site is no longer listed. Check the other sites.')}
 }
 if(mode==='list'){const shown=visibleSite(s);if(shown&&!isFixed(s))chosen.set(id,shown);scrollAt=scrollY;history.pushState({study:id,book},'',trialUrl(id))}
 else if(id!==focused)history.replaceState({study:id,fromHome:history.state?.fromHome},'',trialUrl(id))
 mode='detail';focused=id;updateSaved()
 const pinned=fixedSites.get(id)
 if(pinned)history.replaceState({...history.state,siteEntry:{id,site:[pinned.name,pinned.city,pinned.zip]}},'',location.href)
 main.innerHTML=`<section class="wide navigator">
 <div class="navline"><button class="help" onclick="history.back()">← ${history.state?.forumSource==='conversation'?'Back to conversation':history.state?.forumSource==='category'?'Back to category':book?'My trials':history.state?.fromHome?'Home':'Results'}</button>${saveAction(s,true)}</div>
 <div class="studyTitle vista"><h1>${medicalText(s.name)}</h1><span class="vistaArt" aria-hidden="true">${studyIllustration(s.art||0,s.type==='General research')}</span></div>
 <div class="studyJumps">
 <button onclick="jumpToStudyPart('takePart')">${icon('people',17)}<span>Who can join</span></button>
 <button onclick="jumpToStudyPart('studySites')">${icon('pin',17)}<span>Site &amp; contact</span></button>
 </div>
 <div class="layout">
 <div class="intro">
 <div id="answerContext"></div>${patientOverview(s)}${studyDiscussion(s)}</div>
 <aside class="station"><div class="sheet" id="studySites" tabindex="-1">${sitePanel(s)}</div>
 ${visitPanel(s)}</aside>
 </div></section>`
 updateCheck(s);loadGuide(s);loadStudyThreads();scrollTo(0,0)
 rememberStudy(id);if(!refresh){evaCount('t');evaJourney('view')}
 const heading=main.querySelector("h1");heading.tabIndex=-1
 // Leave an open menu alone. Redrawing only clears focus inside the study.
 if(!refresh||document.activeElement===document.body)heading.focus({preventScroll:true})
}
function updateContact(s){
 const failed=bad(s)
 const contact=$('#contact')
 const site=selected(s)
 const direct=verifiedSite(s,site)
 const label=isANZ(s.id)?'Find study contacts':direct?'Contact study team':'Ask Eva to check for me'
 contact.textContent=label+(direct||isANZ(s.id)?' →':'')
 contact.onclick=()=>enquiry(s.id)
 $("#contactHint").textContent=direct&&failed?"Ask about the requirement above.":""
}
function showCriteria(s,{rows,matches,failed,conditional}){
 const panel=$('#eligibilitySummary')
 if(!panel)return
 const items=rows.map(row=>{
  const [i,label,requirement]=row
  const conflict=failed.includes(row), met=matches.includes(row)
  const state=conflict?'Check with the study team':met?'Matches':conditional.includes(row)||answers[i]===-1?'Ask the team':'Unanswered'
  const value=i in answers?esc(answerName(i)):'No answer yet'
  return `<li><div><strong>${esc(label)}</strong><span class="criteriaState ${conflict?'warn':met?'ok':''}">${state}</span></div>
   <span>Study · ${esc(requirement)}</span>${i in answers?`<span>You · ${value}</span>`:''}</li>`
 }).join('')
 panel.innerHTML=`
 ${window.criteriaPrompt?.(s,failed[0]||conditional[0]||rows.find(([i])=>answers[i]===-1))||''}
 ${rows.length?`<ul>${items}</ul><button type="button" class="help" onclick="review('${s.id}')">Review or add answers →</button>`:''}
 ${s.conditionalAge?'<p>Your team will also check previous treatment, disease progression, organ function and the requirements for each study group.</p>':''}
 <p>The study team checks the full rules before you can join.</p>`
}
// Show the evidence for a direct arrival without treating a forum topic as a clinical answer.
function answerContext({matches,failed,conditional}){
 const concerns=[...failed,...conditional]
 const fields=concerns.length?concerns:matches.slice().sort(([a],[b])=>Number(a===0)-Number(b===0))
 if(!fields.length)return ''
 const label=concerns.length?'Check with the study team':'From your answers'
 const names=fields.slice(0,2).map(([i,name,requirement])=>
  `<span><b>${esc(i===1?'Stage':name)}</b> · <span>${esc(answerName(i))}</span><br><span>Study</span> · <span>${esc(requirement)}</span></span>`)
 return `<button type="button" class="answerLink ${concerns.length?'needsCheck':''}" onclick="jumpToStudyPart('check')">
 <strong>${label}</strong>${names.join('')}<u>Review study checks</u></button>`
}
function updateCheck(s){
 const result=checkResults(s)
 const {rows,failed,matches}=result
 const missing=rows.filter(([i])=>!(i in answers))
 updateContact(s)
 const context=$('#answerContext')
 if(context)context.innerHTML=answerContext(result)
 const started=missing.length<rows.length
 // Before any answers, the comparison is an optional step. It never repeats the criteria above.
 $('#check').innerHTML=rows.length?`${started?'<h3>Compared with your answers</h3>':''}
 ${failed.length?'<p class="outside">Some requirements differ from your answers. Ask the study team if you can join.</p>':matches.length?scorePanel(result):''}
 ${started?'<section id="eligibilitySummary"></section>':''}
 ${missing.length&&!failed.length?`<button class="checkNext" onclick="refine('${s.id}')">${started?'Answer the rest':'Compare with my situation'} <span>${missing.length} ${missing.length===1?'question':'questions'} →</span></button>`:''}`:''
 showCriteria(s,result)
}
function revealResults(previous=[]){
 const cards=Array.from(document.querySelectorAll('#hits [data-study]'))
 const first=cards.find(el=>!previous.includes(el.dataset.study))||cards[0]
 const target=first||$('.moreOptions')
 if(!target)return
 target.scrollIntoView({block:'start'})
 ;(target.querySelector('.openTitle')||target).focus({preventScroll:true})
}
function showMore(){
 const shown=filtered().slice(0,limit).map(s=>s.id)
 limit+=9
 draw()
 revealResults(shown)
}
function broaden(kind,value){
 const previous=filtered().map(s=>s.id)
 if(kind==='otherAll'){category=1-category;kind='all'}
 editingAnswer=null;lastInline=null
 if(kind==='distance'||kind==='all'){
  if(originCode())answers[5]=kind==='all'?4:value
  chosen.clear();persist()
 }
 if(kind==='words'){term='';$('#query').value=''}
 if(kind==='all'){
  locationFilter='';siteFilter='';accessOnly=false;limOnly=false;term='';$('#query').value=''
  if(place().verified)history.replaceState(null,'',pageOf.trials)
 }
 if(kind==='category')category=1-category
 limit=kind==='category'?9:Math.max(9,previous.length+9)
 draw()
 revealResults(previous)
}
function moreOptions(rows,scope){
 const other=scope.filter(s=>s.type===choices[1-category]).length
 const anywhere=all.filter(s=>s.type===choices[category]&&!bad(s)&&s.sites.length).length
 const options=[]
 if(!rows.length){
  if(accessOnly)options.push(`<button onclick="accessOnly=false;draw()">Include visits of any kind</button>`)
  if(all.some(s=>accessFor(s)&&!bad(s)))options.push(`<button onclick="showRemote()">Remote or local visits · All Australia and study types →</button>`)
 }
 let reached=rows.length
 if(Number.isFinite(radius())){
  for(const [index,distance] of distances.entries()){
   if(distance<=radius())continue
   const count=matching(distance).length
   if(count<=reached)continue
   reached=count
   options.push(`<button onclick="broaden('distance',${index})">${isFinite(distance)?'Within '+distance+' km':'All distances'} <b>+${count-rows.length}</b></button>`)
   if(count===anywhere)break
  }
 }
 if(term.trim()){
  const cleared=pool(radius(),answers,originCode(),limOnly,'').filter(s=>s.type===choices[category]).length
  if(cleared>rows.length)options.push(`<button onclick="broaden('words')">Clear search <b>+${cleared-rows.length}</b></button>`)
  reached=Math.max(reached,cleared)
 }
 if(anywhere>reached)options.push(`<button onclick="broaden('all')">All Australia · Clear site filters${term.trim()?' and search':''} <b>+${anywhere-rows.length}</b></button>`)
 if(other)options.push(`<button onclick="broaden('category')">View ${choices[1-category].toLowerCase()} (${other}) →</button>`)
 if(!options.length&&all.some(s=>s.type===choices[1-category]&&!bad(s)))options.push(`<button onclick="broaden('otherAll')">View ${choices[1-category].toLowerCase()} across Australia →</button>`)
 return `<section class="moreOptions" tabindex="-1"><h2>${rows.length?'More options':'Try a broader search'}</h2>
 <p>${!rows.length&&accessOnly?'No confirmed remote or local visits match these filters. Other trials may still offer them.':options.length?'Keep your health answers and change your search.':'You can review your answers or check back for new studies.'}</p>
 <div>${options.join('')}<button class="help" onclick="filterPanel()">Review filters</button></div></section>`
}

// Use the same live answers and opt-in storage as filters and study checks.
function profilePage(){
 const keys=Object.keys(answers).map(Number).filter(i=>quiz[i])
 const group=(title,ids)=>ids.length?`<section class="answerGroup"><h2>${title}</h2>${ids.map(i=>
  `<button type="button" data-question="${i}" onclick="editResponse(${i})"><span>${esc(i<6?sharedFields[i]:quiz[i][0])}</span><strong>${esc(answerName(i))}</strong><span>Edit</span></button>`
 ).join('')}</section>`:''
 $('#hits').innerHTML=`<div class="profileBody">
 ${window.profilePlan?.()||""}
 ${keys.length?`<div class="profileHeading"><h2>Your answers</h2><button class="help" onclick="clearResponses()">Clear answers</button></div>
 ${group('About you',keys.filter(i=>i<4))}
 ${group('Location',keys.filter(i=>i===4||i===5))}
 ${group('Tests and treatment',keys.filter(i=>i>5))}
 <button class="primary" onclick="browse()">Show results →</button>`:'<section class="sheet"><h2>No answers yet</h2><p>Your answers from the quiz, filters and study checks will appear here.</p><button class="primary" onclick="startQuiz()">Guided Quiz →</button></section>'}
 ${memoryBox()}</div>`
}
function updateProfileAnswers(){
 chosen.clear();lastInline=null;limit=9
 persist();modal.close();draw()
}
function clearResponses(){
 popup('<h2>Clear all your answers?</h2><p>Saved trials will stay.</p><button class="primary" id="clearResponses">Clear answers</button> <button class="help" onclick="modal.close()">Cancel</button>')
 $('#clearResponses').onclick=()=>{answers={};updateProfileAnswers();$('#profileTab').focus()}
}
function editResponse(i){
 const current=answers[i],post=i===4
 const options=quiz[i][1].map((v,n)=>[n,v])
 options.push([-1,post?'Skipped':'I’m not sure'])
 const numeric=i===0||post
 popup(`<h2 id="profileQuestion">${esc(quiz[i][0])}</h2>
 <form class="responseEdit">
 ${numeric?`<input id="responseValue" aria-labelledby="profileQuestion" inputmode="numeric" autocomplete="off" required ${post?'type="text" pattern="[0-9]{4}" maxlength="4" placeholder="Postcode"':'type="number" min="0" max="120" placeholder="Age in years"'} value="${current===-1?'':esc(current)}">
 <button class="primary">Save changes</button><button class="help" type="button" data-unsure>${post?'Skip':'I’m not sure'}</button>`:
 `<select aria-labelledby="profileQuestion" id="responseValue">${options.map(([v,label])=>`<option value="${v}" ${current===v?'selected':''}>${esc(label)}</option>`).join('')}</select><button class="primary">Save changes</button>`}
 <button class="help" type="button" data-remove-response>Remove answer</button>
 <p role="alert"></p></form>`)
 const form=$('.responseEdit'),input=$('#responseValue')
 function apply(value){
  if(post&&value!==current)delete answers[5]
  if(value===undefined)delete answers[i]
  else answers[i]=value
  updateProfileAnswers()
  document.querySelector('[data-question="'+i+'"]')?.focus({preventScroll:true})
 }
 form.onsubmit=e=>{
  e.preventDefault()
  if(post&&!postalPoints[input.value]){form.querySelector('[role=alert]').textContent='Enter a valid Australian postcode.';input.focus();return}
  apply(post?input.value:Number(input.value))
 }
 if(numeric)form.querySelector('[data-unsure]').onclick=()=>apply(-1)
 form.querySelector('[data-remove-response]').onclick=()=>apply()
}
// Session-only shortcuts. Store no answers, forum data or contact details.
const recentKey='eva.recent.studies.1'
function recentStudies(){
 try{
  const list=JSON.parse(sessionStorage.getItem(recentKey)||'[]')
  return list.filter(x=>typeof x.id==='string'&&studyId.test(x.id)&&x.until>Date.now()).slice(0,3)
 }catch{return []}
}
function rememberStudy(id){
 try{
  const list=recentStudies().filter(x=>x.id!==id)
  const site=selected(findStudy(id))
  list.unshift({id,site:site&&namedLocation(site)?site.key:null,until:Date.now()+1800000})
  sessionStorage.setItem(recentKey,JSON.stringify(list.slice(0,3)))
 }catch{}
}
function clearRecent(){
 try{sessionStorage.removeItem(recentKey)}catch{}
 const panel=$('#recentStudies')
 if(panel){panel.remove();const h=$('.myTrialsHeading h1');if(h){h.tabIndex=-1;h.focus()}}
}
function resumeRecent(id){
 const study=findStudy(id)
 if(!study)return
 const key=recentStudies().find(x=>x.id===id)?.site
 const site=study.sites.find(l=>l.key===key&&namedLocation(l))
 if(site){chosen.set(id,site);fixedSites.set(id,site)}
 openTrial(id)
}
function recentPanel(){
 const recent=recentStudies().map(x=>findStudy(x.id)).filter(s=>s&&s.sites.length)
 if(!recent.length)return ''
 return `<details id="recentStudies"><summary><span>Recently viewed in this tab</span> (${recent.length})</summary>
 ${recent.map(s=>`<button class="recentLink" onclick="resumeRecent('${s.id}')"><span>${esc(s.name)}</span>${saved.has(s.id)?'<b>Saved</b>':''} →</button>`).join('')}
 <button class="help" onclick="clearRecent()">Clear recent views</button></details>`
}
function savedTools(rows){
 return `<div class="savedTools">
 ${rows.length?`<button class="primary appointment" onclick="brief(this.dataset.ids.split(','),true)" data-ids="${rows.map(s=>s.id).join(',')}">${studyIcon('file')} PDF for my oncologist</button>`:''}

 <details class="deviceInfo"><summary>Saved in this browser</summary>
 <p>Anyone using this browser can see your saved trials and follow-ups.</p>
 <button class="help" onclick="clearBrowserData()">Clear saved data</button></details>
 </div>`
}
function clearBrowserData(){
 if(!confirm('Remove saved searches, trials, follow-ups and answers from this browser?'))return
 try{for(const key of [watchKey,profileKey,savedKey,'eva.trialAccount.v1',progressKey,'eva.followups.v1'])localStorage.removeItem(key)}
 catch{toast('Clear site data in your browser to finish.');return}
 clearRecent();remember=false;saved.clear();answers={};chosen.clear();fixedSites.clear();lastInline=null;shortlist()
}
addEventListener('storage',e=>{
 if(![savedKey,progressKey,'eva.followups.v1',null].includes(e.key))return
 try{
 const ids=JSON.parse(localStorage.getItem(savedKey)||'[]')
 saved.clear();for(const id of ids)if(studyId.test(id))saved.add(id)
 }catch{}
 if(mode==='list'||mode==='home')draw()
 else {updateSaved();refreshSave()}
})


function dashboard(){
 if(section==='profile')return profilePage()
 const rows=all.filter(s=>saved.has(s.id)).sort(verifiedFirst)
 $('#hits').innerHTML=`
 ${watchSummary()}
 ${savedTools(rows)}
 ${recentPanel()}
 ${rows.length?`<h2 class="sr">Saved studies</h2><div class="savedRows">${renderCards(rows.slice(0,limit))}</div>${rows.length>limit?'<button class="pill more" onclick="limit+=9;draw()">Show more studies</button>':''}`:saved.size?'':`<div class="sheet startSaved">${icon('heart',30)}<p>Choose Save on a study to find it here on this browser.</p><button class="primary" onclick="browse()"><span>Find trials</span> →</button></div>`}
 ${[...saved].filter(id=>!findStudy(id)).map(id=>`<section class="sheet pastTrial"><strong>${esc(reviews[id]?.title||id)}</strong><p>${official(id,id)} · Outside current results. Check availability with the team.</p><button class="help" onclick="toggle('${id}')">Remove</button></section>`).join('')}
 ${watchPanel()}`
}
function brief(ids,appointment=false){
 const multiple=ids.length>1
 const studies=ids.map(findStudy).filter(Boolean)
 const sites=new Map(studies.map(s=>[s.id,selected(s)]))
 const fields=Object.keys(answers).filter(i=>studies.some(s=>tests(s).some(r=>r[0]===+i)))
 popup(`<h2>For my cancer doctor</h2>
 ${appointment?`<p>Choose up to four studies for one A4 page in English.</p>
 <label class="shareAnswer"><input type="checkbox" id="shareChecks" checked> Include how my answers match each study</label>
 <small>Match results can reveal health information. Only tick the answers below if you want to include their exact values.</small>`:`<p>Hospital details are included. Nothing is sent automatically.</p>`}
 ${studies.map((s,i)=>`<label class="pdfTrial">${multiple?`<input type="checkbox" name="trial" value="${s.id}" ${!appointment||i<4?'checked':''}>`:''}<span><b>${esc(s.name)}</b><br>${esc(handoutLocation(s,sites.get(s.id)))}</span></label>`).join('')}
 ${fields.length?`<details class="pdfAnswers"><summary>Include my answers (optional)</summary>${fields.map(i=>`<label class="shareAnswer"><input type="checkbox" name="answer" value="${i}"> ${esc(sharedFields[i]||quiz[i][0])} · ${esc(answerName(+i))}</label>`).join('')}</details>`:''}
 <button class="primary" id="createPDF">Download PDF ↓</button><div id="pdfNote" role="status"></div>`)
 const selection=()=>multiple?studies.filter(s=>modal.querySelector('input[value="'+s.id+'"]').checked):studies
 function syncSelection(){
  const picked=selection()
  const tooMany=appointment&&picked.length>4
  $('#createPDF').disabled=!picked.length||tooMany
  $('#pdfNote').textContent=tooMany?'Choose up to four studies.':picked.length?'':'Choose at least one trial.'
  for(const input of modal.querySelectorAll('[name=answer]')){
   input.parentElement.hidden=(appointment&&!$('#shareChecks').checked)||!picked.some(s=>tests(s).some(r=>r[0]===+input.value))
   if(input.parentElement.hidden)input.checked=false
  }
  if($('.pdfAnswers'))$('.pdfAnswers').hidden=!modal.querySelector('.shareAnswer:not([hidden])')
 }
 for(const input of modal.querySelectorAll('[name=trial]'))input.onchange=syncSelection
 if(appointment){
  $('#shareChecks').onchange=syncSelection
  syncSelection()
 }
 $('#createPDF').onclick=async e=>{
 const picked=selection()
 if(!picked.length||appointment&&picked.length>4)return
 const inputs=[...modal.querySelectorAll('input')]
 inputs.forEach(input=>input.disabled=true)
 const button=e.currentTarget,note=$('#pdfNote')
 button.disabled=true;note.textContent='Preparing your PDF…'
 const exact=new Set([...modal.querySelectorAll('[name=answer]:checked')].map(x=>Number(x.value)))
 const share=appointment&&$('#shareChecks').checked
 const initial=JSON.stringify(answers)
 try{
 if(!window.downloadReal)await new Promise((resolve,reject)=>{const el=document.createElement('script');el.src='./pdf-tools.js?v=location2';el.onload=resolve;el.onerror=reject;document.body.append(el)})
 if(appointment){
  if(!window.appointmentPDF)await new Promise((resolve,reject)=>{const el=document.createElement('script');el.src='./appointment.js?v=2';el.onload=resolve;el.onerror=reject;document.body.append(el)})
  if(!button.isConnected||!modal.open)return
  if(JSON.stringify(answers)!==initial){modal.close();brief(ids,true);return}
  await appointmentPDF(picked,sites,exact,share)
 }else{
  await Promise.all(picked.map(fullRecord))
  await downloadReal(picked,[...exact].map(i=>(sharedFields[i]||quiz[i][0])+' · '+answerName(i)),sites)
 }
 note.textContent='PDF ready. Check your downloads.'
 }catch(err){note.textContent=err.message==='page-full'?'Too much detail for one page. Choose fewer studies or answers.':'PDF unavailable. Try again when connected.'}
 inputs.forEach(input=>input.disabled=false)
 button.disabled=false
 }
}
