const publishedIds=["NCT07341737","NCT05592938","NCT07062965","NCT07608848","NCT07100106","NCT05735080","NCT06242470","NCT06910657","NCT07660055","NCT07173751","NCT07339176","NCT06618287","NCT05216432","NCT06400472","NCT06465069","NCT07368998","NCT07524855","NCT07369505","NCT05866458","NCT06401304","NCT07115043","NCT05123482","NCT07492641","NCT05417516","NCT05072314","NCT04802759","NCT06533332","NCT05696626","NCT05184790","NCT07060807","NCT05563220","NCT06827236","NCT07545122","NCT06926920","NCT07527819","NCT06726148","NCT04895709","NCT07413939","NCT06305962","NCT06120283","NCT06966700","NCT06756932","NCT06982521","NCT07661641","NCT03424005","NCT04585750","NCT06445738","NCT06757634","NCT06790693","NCT04889924","NCT04947189","NCT07222267","NCT07671092","NCT07072728","NCT07861932","NCT06435429","NCT05872295","NCT05633654","NCT07358377","NCT06380751","NCT04606446","NCT07801508","NCT07085767","NCT05706129","NCT06824155","NCT06841354","NCT06926075","NCT06084481","NCT05867251","NCT06393374","NCT06172478","NCT06784193","NCT06103864","NCT07623369","NCT07174336"];
const fetchNotes=()=>retrieve('./../../study-notes.json?v=3c71f1a7189f6773')
// Only individually reviewed basket protocols can bypass the condition label.
const reviewedBaskets=new Set(['NCT06824155'])
const apiURL='https://clinicaltrials.gov/api/v2/studies?query.term=AREA%5BConditionSearch%5D%28Breast%20Cancer%29%20OR%20'+[...reviewedBaskets].join('%20OR%20')+'&query.locn=Australia&filter.overallStatus=RECRUITING&pageSize=100&countTotal=true&fields=NCTId,OrgStudyId,SecondaryId,BriefTitle,Condition,OverallStatus,LastUpdatePostDate,LocationFacility,LocationCity,LocationState,LocationZip,LocationCountry,LocationStatus,StudyType,Phase,DesignPrimaryPurpose,MinimumAge,MaximumAge,Sex,EligibilityCriteria,BriefSummary,LeadSponsorName,StartDate,StartDateType'
const regions={'New South Wales':'NSW',Queensland:'QLD',Victoria:'VIC',Tasmania:'TAS','South Australia':'SA','Western Australia':'WA','Australian Capital Territory':'ACT','Northern Territory':'NT'}
function region(l){
 if(regions[l.state])return regions[l.state]
 let p=Number(String(l.zip||'').replace(/^[A-Z]+ */,'') )
 if(p>=2600&&p<=2618||p>=2900&&p<=2920)return 'ACT'
 if(p>=800&&p<900)return 'NT'
 if(p>=2000&&p<8000)return ['NSW','VIC','QLD','SA','WA','TAS'][Math.floor(p/1000)-2]
 return ({Sydney:'NSW',Adelaide:'SA',Blacktown:'NSW',Concord:'NSW','South Brisbane':'QLD',Nedlands:'WA',Perth:'WA'})[l.city]||''
}
function study(s){
 if(s.statusModule?.overallStatus!=='RECRUITING')return
 const sites=(s.contactsLocationsModule?.locations||[]).filter(l=>l.country==='Australia'&&l.status==='RECRUITING')
 const conditions=s.conditionsModule?.conditions||[]
 const breast=/\b(breast|mammary|tnbc|dcis)\b/i
 if(!sites.length||(!conditions.some(c=>breast.test(c))&&!reviewedBaskets.has(s.identificationModule.nctId)))return
 const {nctId:id,briefTitle:title}=s.identificationModule
 if(!/^NCT\d{8}$/.test(id)||!title)return
 const d=s.designModule||{},e=s.eligibilityModule||{},years=x=>/^\d+ Years?$/i.test(x)?parseInt(x):null
 return {id,title,aliases:[s.identificationModule.orgStudyIdInfo,...(s.identificationModule.secondaryIdInfos||[])].flatMap(a=>((a?.id||'').toUpperCase().match(/\bACTRN[\s-]*[0-9]{14}\b/g)||[]).map(v=>v.replace(/[\s-]/g,''))),start:s.statusModule.startDateStruct,updated:s.statusModule.lastUpdatePostDateStruct?.date||'',conditions,summary:s.descriptionModule?.briefSummary||'',criteria:e.eligibilityCriteria||'',age:[years(e.minimumAge),years(e.maximumAge)],sex:e.sex,sponsor:s.sponsorCollaboratorsModule?.leadSponsor?.name||'',phase:(d.phases||[]).filter(x=>x!=='NA').map(x=>x.replace('EARLY_PHASE','Early phase ').replace('PHASE','Phase ')).join(' / ')||(d.studyType==='OBSERVATIONAL'?'Observational':'Interventional'),type:d.designInfo?.primaryPurpose==='TREATMENT'?'New treatments':'General research',sites:sites.map(l=>({name:l.facility||'Study site',city:l.city||'',zip:l.zip||'',state:region(l)}))}
}
function normalize(data){
 const rows=data.map(d=>study(d.protocolSection)).filter(Boolean)
 return Array.from(new Map(rows.map(r=>[r.id,r])).values())
}
async function retrieve(url){
 const res=await fetch(url,{signal:AbortSignal.timeout(16000),referrerPolicy:'no-referrer',...(url.startsWith('./')?{}:{credentials:'omit',cache:'no-store'})})
 if(!res.ok)throw Error('Registry unavailable')
 return res.json()
}
async function refreshRegistry(){
 let all=[],token='',expected
 do{
 const page=await retrieve(apiURL+(token?'&pageToken='+encodeURIComponent(token):''))
 expected??=page.totalCount
 all.push(...page.studies);token=page.nextPageToken
 if(all.length>5000)throw Error('Unexpected response')
 }while(token)
 if(expected!==all.length)throw Error('Incomplete response')
 return normalize(all)
}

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

const siteChecks={
 "NCT04889924|GenesisCare Norwest|Sydney|2153":'2026-12-26',
 "NCT04889924|GenesisCare Mater|Sydney|2060":'2026-12-26',
 "NCT04889924|GenesisCare Frenchs Forest|Sydney|2086":'2026-12-26',
 "NCT04889924|GenesisCare North Shore|Sydney|2065":'2026-12-26',
 "NCT07527819|Icon Cancer Centre|Hobart|7000":'2026-12-26',
 "NCT06909032|Icon Cancer Centre|Hobart|7000":'2026-12-26',
 "NCT06909032|Icon Cancer Centre Windsor Gardens|Windsor Gardens|5087":'2026-12-26',
 "NCT07106632|Icon Cancer Centre|Hobart|7000":'2026-12-26',
 "NCT06784193|The Kinghorn Cancer Centre|Darlinghurst|2010":'2026-12-24',
 "NCT07173751|St Vincent's Hospital - The Kinghorn Cancer Centre|Darlinghurst|2010":'2026-12-24',
 "NCT04947189|Kinghorn Cancer Centre|Darlinghurst|2010":'2026-12-24',
 "NCT06926920|St. Vincent's Hospital - Kinghorn Cancer Center|Darlinghurst|2010":'2026-12-24'
}
const checkDate=at=>new Date(at).toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric',timeZone:'Australia/Sydney'})
// Only explicit recruitment replies. A participating centre may have no current places.
const recruitmentChecks=new Map([
 ["NCT04889924|GenesisCare Norwest|Sydney|2153","2026-12-26"],
 ["NCT04889924|GenesisCare Mater|Sydney|2060","2026-12-26"],
 ["NCT04889924|GenesisCare Frenchs Forest|Sydney|2086","2026-12-26"],
 ["NCT04889924|GenesisCare North Shore|Sydney|2065","2026-12-26"],
 ["NCT06909032|Icon Cancer Centre Windsor Gardens|Windsor Gardens|5087","2026-12-26"]
])
function siteCheck(s,l){
 const r=l?.review
 if(!r||!r.available)return null
 const date=r.confirmed?r.at:siteChecks[l.key]
 const age=Date.now()-new Date(date).getTime()
 return date&&age>=0&&age<30*86400000?date:null
}

function verifiedSite(s,l){
 return !!siteCheck(s,l)
}

function studyIllustration(index,research=false){
 const k=Math.abs(index)%4
 const [sky,haze,hill,front,petal,sun]=[
 ['#ffe5ad','#fac67d','#ef8764','#942f56','#ffdee2','#fffae5'],
 ['#ffdbce','#fba78e','#d95f70','#812e52','#fff1c6','#ffad39'],
 ['#e6dcf5','#b59adc','#866597','#4a305e','#ffbfcb','#fff2bd'],
 ['#d3eced','#86c8c0','#438b91','#255669','#fff4d5','#ffcd64']
 ][research?[2,3,1,0][k]:k]
 const daisy=(x,y,size)=>`<g transform="translate(${x} ${y}) scale(${size})"><path d="M1 12Q-7 57 3 96" fill="none" stroke="${front}" stroke-width="4"/><path fill="${front}" d="M-2 57Q-39 48-37 24Q-8 29-2 57M-1 49Q5 15 32 18Q30 43-1 49"/>${Array.from({length:10},(_,j)=>`<ellipse rx="8" ry="19" cy="-17" fill="${petal}" transform="rotate(${36*j})"/>`).join('')}<circle r="10" fill="#fc993d"/></g>`
 const book=`<g transform="translate(190 76)"><path fill="${front}" d="M-69-28Q-26-32 0-17Q26-32 69-28L72 37Q24 29 0 46Q-24 29-72 37Z"/><path fill="#ffe8b8" d="M-63-34Q-28-34 0-20Q28-34 63-34L65 30Q23 27 0 40Q-23 27-65 30Z"/><path fill="#fffaf1" d="M0-21Q-24-43-56-42L-56 22Q-24 22 0 39Z"/><path fill="#fff" d="M0-21Q24-43 56-42L56 22Q24 22 0 39Z"/><path fill="none" stroke="${haze}" stroke-width="3" stroke-linecap="round" d="M-44-22Q-23-20-12-12M-44-9Q-23-7-12 1M-44 4Q-23 6-12 14M44-22Q23-20 12-12M44-9Q23-7 12 1M44 4Q23 6 12 14"/><path fill="#d14b69" d="M31-38L31-5L38-12L45-9L45-41Z"/></g>`
 const x=[201,186,173,203][k],y=[72,69,63,61][k]
 const light=`<circle cx="${x}" cy="${y}" r="44" fill="${sun}"/>${k>1?Array.from({length:11},(_,j)=>`<path stroke="${sun}" stroke-linecap="round" stroke-width="4" transform="translate(${x} ${y}) rotate(${j*18-90})" d="M0-52V-60"/>`).join(''):''}`
 return `<svg class="land" aria-hidden="true" viewBox="0 0 380 152" preserveAspectRatio="xMidYMid slice"><path fill="${sky}" d="M0 0H380V152H0Z"/>${research?'':light}
 <g transform="${k%2?'translate(380 0) scale(-1 1)':''}"><path fill="${haze}" d="M0 77Q49 37 149 87T380 54V152H0Z"/><path fill="${hill}" d="M0 136C115 153 226 38 380 94V152H0Z"/><path fill="${front}" d="M0 96Q95 85 201 134T380 105V152H0Z"/></g>
 ${research?book:''}${daisy(84,79,1.04)}${daisy(30,110,.64)}${daisy(295,115,.76)}${daisy(354,77,1)}
 <g fill="#fff">${[[120,41],[270,52],[107,16],[248,19],[174,15]].map(([a,b],j)=>`<path transform="translate(${a} ${b}) scale(${j<2?.9:.55})" d="M0-13Q1 0 10 0Q1 1 0 13Q-1 1-10 0Q-1-1 0-13"/>`).join('')}</g></svg>`
}

// Shared by the HTML builder and the registry refresh. Never infer a patient's answers.
function guideStudies(rows,topic,notes){
 const output=[]
 for(const s of rows){
  applySiteSources(s)
  s.sites=s.sites.filter(l=>l.review.available)
  if(!s.sites.length)continue
  const v=notes[s.id],known=v&&s.updated&&[v.date,v.previousDate].includes(s.updated)
  const who=known?v.who:s.title,rule=known?v.rule:''
  const triple=/triple[- ]negative|\bTNBC\b/i.test(who)
  const positive=rule.includes('+')||/HER2[- ]positive/i.test(who)
  const negative=rule.includes('-')||/HER2[- ]negative/i.test(who)||triple
  const spread=rule.includes('M')||/\bmetastatic\b|has spread|have spread/i.test(who)
  const surgery=known&&['NCT05417516','NCT05866458','NCT05633654','NCT06393374','NCT05592938'].includes(s.id)||/after (?:breast[- ]conserving |breast )?surgery|after lumpectomy|post[- ]?mastectomy/i.test(who)
  if(!({'triple-negative':triple,her2:positive||negative,metastatic:spread,'after-surgery':surgery,travel:true,referrals:true})[topic])continue
  const sites=s.sites.map(l=>({name:siteLabel(l),city:l.city,state:l.state,verified:verifiedSite(s,l)})).sort((a,b)=>b.verified-a.verified)
  output.push({id:s.id,name:known?v.title:s.title,who:known?v.who:'Check the study groups with the hospital.',ask:known?v.ask:'Is this study open to people with my diagnosis?',sites,positive,negative,research:!known||!v.treatment,known})
 }
 return output.sort((a,b)=>b.sites[0].verified-a.sites[0].verified||Number(b.known)-Number(a.known)||a.name.localeCompare(b.name,'en'))
}
function safe(t){return String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function guideCard(s,topic,index,filter=''){
 const sites=s.sites.filter(l=>topic!=='travel'||!filter||l.state===filter)
 const site=sites[0]
 const published=publishedIds.includes(s.id)
 const finder='../../trial.html?id='+s.id
 const target=published?'/studies/'+s.id.toLowerCase()+'/':finder
 const check=published&&topic==='city'?`<a class="site-check" href="${finder}" aria-label="Could I join ${s.id} at ${safe(site.name)}?">Could I join? →</a>`:''
 const line=topic==='referrals'?s.ask:s.who
 return `<article data-id="${s.id}"><div class="cover">${studyIllustration(index,s.research)}</div><div class="copy"><small>${s.known?s.research?'General research':'New treatments':'Registry listing'} · ${s.id}</small><h3><a href="${target}">${safe(s.name)}</a></h3><p><strong>${topic==='referrals'?'Ask your cancer doctor':'Who it’s for'}</strong> · ${safe(line)}</p><p class="site">${safe(site.name)}<br>${safe([site.city,site.state].filter(Boolean).join(', '))}${sites.length>1?' · +'+(sites.length-1)+' more':''}</p><a class="open" href="${target}" aria-label="View study ${s.id}">View study →</a> ${check}</div></article>`
}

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

// Locality groups, not whole states or distance radii. Only use named sites.
const areas=[
 ['Sydney','NSW','Blacktown|Campbelltown|Camperdown|Concord|Darlinghurst|Hurstville|Kingswood|Kogarah|Liverpool|Macquarie|Macquarie Park|Macquarie University|Miranda|Mount Druitt|North Ryde|North Sydney|Randwick|Ryde|Saint Leonards|St Leonards|Wahroonga|Westmead|Penrith|Parramatta|Frenchs Forest|Camperdown NSW|Norwest|Chatswood|Bankstown|Eastwood|Haymarket|Newtown|Wollstonecraft|Crows Nest|Bella Vista|Surry Hills|Mount Kuring-Gai'],
 ['Melbourne','VIC','Abbotsford|Bentleigh East|Box Hill|Clayton|East Melbourne|Fitzroy|Frankston|Heidelberg|Malvern|Melbourne N.|Mount Waverly|Mount Waverley|Northcote|Parkville|Ringwood|Ringwood East|Saint Albans|St Albans|Prahran|Richmond|Moorabbin|North Melbourne|Footscray|South Melbourne|Epping|Fitzroy North|Carlton|Coburg|Werribee'],
 ['Brisbane','QLD','Auchenflower|Chermside|Herston|South Brisbane|Woolloongabba|Spring Hill|Greenslopes|Milton|Bowen Hills|Toowong|Redcliffe|South Brisbane QLD|Brisbane City|Annerley'],
 ['Perth','WA','Bentley|Leederville|Murdoch|Nedlands|Subiaco|Wembley|West Perth|East Perth|South Perth|Joondalup|Midland|Fremantle|Shenton Park|Mount Lawley'],
 ['Adelaide','SA','Bedford Park|Elizabeth Vale|Kurralta Park|Woodville|North Adelaide|Woodville South|Eastwood|Norwood|Daw Park|Glenelg'],
 ['Hobart','TAS','South Hobart|North Hobart|Lenah Valley|Battery Point|Sandy Bay'],
 ['Canberra','ACT','Garran|Bruce|Woden|Deakin|Phillip|Belconnen|Macquarie|Hughes|Canberra Hospital'],
 ['Darwin','NT','Tiwi|Casuarina|Rapid Creek|Palmerston'],
 ['Gold Coast','QLD','Southport|Tugun|Benowa|Robina|Bilinga|Varsity Lakes|Parkwood'],
 ['Newcastle','NSW','Waratah|Gateshead|New Lambton|New Lambton Heights|Broadmeadow|Lake Macquarie|Charlestown'],
 ['Central Coast','NSW','Gosford|North Gosford|Wyong|Erina|Kanwal'],
 ['Wollongong','NSW','Shellharbour|Figtree|Coniston'],
 ['Sunshine Coast','QLD','Birtinya|Maroochydore|Nambour|Buderim|Caloundra'],
 ['Geelong','VIC','South Geelong|Waurn Ponds|East Geelong'],
 ['Townsville','QLD','Douglas|Douglass|Hyde Park|Aitkenvale'],
 ['Cairns','QLD','Cairns North'],['Toowoomba','QLD','South Toowoomba'],
 ['Ballarat','VIC','Ballarat Central|Wendouree'],['Bendigo','VIC','North Bendigo'],
 ['Launceston','TAS','South Launceston'],['Mackay','QLD','West Mackay'],
 ['Rockhampton','QLD','The Range'],['Albury','NSW','East Albury'],
 ['Bundaberg','QLD','Bundaberg West'],['Hervey Bay','QLD','Urraween'],
 ['Coffs Harbour','NSW'],['Port Macquarie','NSW'],['Orange','NSW'],['Bowral','NSW'],
 ['Tweed Heads','NSW','Cudgen|Tweed Heads South'],['Shepparton','VIC'],['Traralgon','VIC'],
 ['Mandurah','WA','Greenfields'],['Wagga Wagga','NSW'],['Wodonga','VIC']
].map(([name,state,subs=''],i)=>({name,state,slug:name.toLowerCase().replaceAll(' ','-'),art:i%4,places:[name,...subs.split('|').filter(Boolean)].map(normalise)}))
function normalise(s){return s.trim().toLowerCase().replaceAll('.','').replace(/\s+/g,' ')}
function areaFor(l){
 if(l.review&&(!l.review.available||unnamedSite(l)))return
 let state=l.state,city=l.city
 if(city==='QLD'&&l.zip==='4101'&&/South Brisbane/i.test(l.name))city='South Brisbane'
 if(city==='Newcastle'&&/Calvary Mater Hospital Newcastle/i.test(l.name))state='NSW'
 return areas.find(a=>a.state===state&&a.places.includes(normalise(city)))
}
function displayFacility(l){
 const name=siteLabel(l).replace(/\s*(?:\(\s*site\s*#?\d+\s*\)|\/ID#\s*\d+)\s*$/i,'').trim()
 const aliases=[
 [/^genesiscare north shore$/i,"GenesisCare St Leonards"],[/^genesiscare st john of god hospital$/i,"GenesisCare St John of God Hospital Murdoch"],
 [/^the southern oncology clinical research unit|^socru$/i,"Southern Oncology Clinical Research Unit (SOCRU)"],
 [/^mater hospital,? sydney$/i,'Mater Hospital Sydney'],[/^genesiscare mater( hospital)?$/i,'GenesisCare Mater Hospital'],
 [/^bayside health \(alfred\)/i,'The Alfred'],[/^western health sunshine hospital/i,'Sunshine Hospital'],
 [/^monash (health.*clayton|university.*clayton|medical centre.*clayton)/i,'Monash Health'],
 [/^monash .*moorabbin/i,'Monash Medical Centre – Moorabbin'],


 [/kinghorn cancer/i,'The Kinghorn Cancer Centre'],[/chris o.?brien lifehouse/i,'Chris O’Brien Lifehouse'],
 [/^peter maccallum cancer cent/i,'Peter MacCallum Cancer Centre'],
 [/^calvary mater/i,'Calvary Mater Newcastle'],[/^barwon health/i,'Barwon Health'],
 [/^royal brisbane and women/i,'Royal Brisbane and Women’s Hospital'],
 [/^blacktown (cancer|hospital)/i,'Blacktown Hospital'],[/^concord repatriation/i,'Concord Repatriation General Hospital'],
 [/^flinders medical/i,'Flinders Medical Centre'],[/^cancer research (south australia|sa)/i,'Cancer Research SA'],
 [/^linear clinical research/i,'Linear Clinical Research'],[/^fiona stanley hospital/i,'Fiona Stanley Hospital'],
 [/^the royal melbourne|^royal melbourne hospital/i,'Royal Melbourne Hospital'],
 [/^the alfred|^alfred health/i,'The Alfred'],[/^maroondah/i,'Maroondah Hospital'],
 [/^st\.? john of god.*subiaco/i,'St John of God Subiaco Hospital'],
 [/^breast cancer research centre/i,'Breast Cancer Research Centre WA'],
 [/^genesiscare hollywood/i,'GenesisCare Hollywood'],[/^genesiscare st john of god hospital.*murdoch/i,'GenesisCare St John of God Hospital Murdoch'],
 [/^icon cancer centre -? ?kurralta park/i,'Icon Cancer Centre Adelaide'],
 [/^(?:the )?townsville (university )?hospital/i,'Townsville University Hospital'],
 [/^(?:peninsula health[- ]*)?frankston hospital/i,'Frankston Hospital'],
 [/^peninsula (and|&) south eastern/i,'Peninsula & South Eastern Haematology and Oncology Group'],
 [/^austin health/i,'Austin Health'],[/^monash (health|medical centre clayton)$/i,'Monash Health'],
 [/^lake macquarie (private )?hospital/i,'Lake Macquarie Private Hospital']
 ]
 if(l.state==='TAS'&&/^icon cancer centre$/i.test(name))return 'Icon Cancer Centre Hobart'
 if(['VIC','NSW'].includes(l.state)&&/^st\.? vincent.?s hospital/i.test(name)&&!/kinghorn/i.test(name))return 'St Vincent’s Hospital '+(l.state==='VIC'?'Melbourne':'Sydney')
 return aliases.find(([re])=>re.test(name))?.[1]||name
}
function cityData(rows,notes){
 const groups=Object.fromEntries(areas.map(a=>[a.slug,[]]))
 for(const s of rows){
  applySiteSources(s)
  const byArea=new Map(),v=notes[s.id],known=!!(v&&s.updated&&[v.date,v.previousDate].includes(s.updated))
  for(const l of s.sites){
   const area=areaFor(l)
   if(!area)continue
   const name=displayFacility(l),sites=byArea.get(area)||[]
   if(sites.some(x=>x.name===name))continue
   const city=l.city==='QLD'?'South Brisbane':l.city==='Mount Kuring-Gai'&&/kinghorn/i.test(name)?'Sydney':l.city
   sites.push({name,city,state:area.state,verified:verifiedSite(s,l),image:hospitalImage(l),key:encodeURIComponent(JSON.stringify([l.name,l.city,l.zip]))})
   byArea.set(area,sites)
  }
  for(const [a,sites] of byArea){
   sites.sort((a,b)=>b.verified-a.verified)
   groups[a.slug].push({id:s.id,sites,name:known?v.title:s.title,who:known?v.who:'See the registry record for current requirements.',known,research:!known||!v.treatment})
  }
 }
 for(const rows of Object.values(groups))rows.sort((a,b)=>b.sites[0].verified-a.sites[0].verified||Number(b.known)-Number(a.known)||a.name.localeCompare(b.name,'en'))
 return groups
}
function facilities(rows){
 const sites=new Map()
 for(const s of rows)for(const l of s.sites){
  const x=sites.get(l.name)||{...l,count:0}
  x.count++
  if(!x.image.includes('<img'))x.image=l.image
  sites.set(l.name,x)
 }
 return [...sites.values()].sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'en'))
}
const totalText=n=>n+(n===1?' study':' studies')
function hospitalSlug(name){
 return name.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
}
function siteButtons(rows){
 return facilities(rows).map(l=>{
  const name=safe(l.name)
  const link=typeof sitePages==="undefined"||sitePages.includes(l.name)?`<a href="../../hospitals/${hospitalSlug(l.name)}/">${name} ↗</a>`:name
  return `<div class="facility">${l.image}<span>${link}<button value="${name}" aria-pressed="false">Show ${totalText(l.count)} ↓</button></span></div>`
 }).join('')
}
function cityCard(s,i,facility){
 const sites=facility?s.sites.filter(l=>l.name===facility):s.sites
 const link='../../trial.html?id='+s.id+'#'+sites[0].key
 return guideCard({...s,sites},'city',i).replaceAll('../../trial.html?id='+s.id,()=>safe(link))
}
function cityLinks(groups,prefix,exclude){
 return areas.filter(a=>a.slug!==exclude).map(a=>`<a href="${prefix}${a.slug}/">${a.name} <small>${totalText(groups[a.slug].length)}</small></a>`).join('')
}

const sitePages=["The Kinghorn Cancer Centre","Liverpool Hospital","Macquarie University Clinical Trials Unit","Westmead Hospital","GenesisCare Mater Hospital","GenesisCare St Leonards","GenesisCare Frenchs Forest","GenesisCare Norwest","Blacktown Hospital","Royal North Shore Hospital","Chris O’Brien Lifehouse","Concord Repatriation General Hospital","Macquarie University","UNSW Sydney, St Vincent's Hospital Sydney","Mater Hospital Sydney","Sydney Adventist Hospital","Crown Princess Mary Cancer Centre Westmead Hospital","St Vincent’s Hospital Sydney","Macquarie University Health","Scientia Clinical Research","St George Private Hospital","South Western Sydney Local Health District","Southside Cancer Centre","Nepean Hospital","Blacktown Mount Druitt Hospital","St George Hospital","GenesisCare Darlinghurst","GenesisCare Hurstville","Westmead Breast Cancer Institute","Prince of Wales Hospital","Macquarie University Hospital","Macarthur Cancer Therapy Centre, Campbelltown Hospital","Macquarie University-MQ Health Clinical Trials Unit","Mind Medicine Australia Clinic","Neurocentrix","Ramsay Northside Clinic","Paratus Clinical Research Melbourne","Eastern Health","Peter MacCallum Cancer Centre","Monash Health","Maroondah Hospital","Box Hill Hospital","Peninsula & South Eastern Haematology and Oncology Group","Frankston Hospital","Monash Medical Centre – Moorabbin","Royal Melbourne Hospital","Olivia Newton John Cancer Centre","The Alfred","Cabrini Hospital - Malvern","St Vincent’s Hospital Melbourne","Monash Medical Centre","Western Health-Sunshine & Footscray Hospitals","Austin Health","Sunshine Hospital","Victorian Breast & Oncology Care (VBOC)","Melbourne Theranostic Innovation Center","Icon Cancer Centre Chermside","Mater Misericordiae Ltd, South Brisbane","Princess Alexandra Hospital","The Prince Charles Hospital","Mater Hospital","Mater Cancer Care Centre","ICON Cancer Centre Wesley","Icon Cancer Centre South Brisbane","Royal Brisbane and Women’s Hospital","Empax Centre","Sir Charles Gairdner Hospital","Breast Cancer Research Centre WA","St John of God Subiaco Hospital","Fiona Stanley Hospital","Linear Clinical Research","One Clinical Research","Bentley Health Service","Royal Perth Hospital","GenesisCare Wembley","GenesisCare Fiona Stanley Hospital","GenesisCare Hollywood","GenesisCare St John of God Hospital Murdoch","Icon Cancer Centre Hollywood","Southern Oncology Clinical Research Unit (SOCRU)","Lyell McEwin Hospital","HPS Pharmacies - Adelaide","Flinders Medical Centre","Cancer Research SA","Icon Cancer Centre Adelaide","GenesisCare St Andrew’s · 337 South Terrace","GenesisCare St Andrew’s · 321 South Terrace","GenesisCare Bedford Park","The Queen Elizabeth Hospital","Icon Cancer Centre Hobart","Royal Hobart Hospital","John Flynn Private Hospital","Tasman Oncology Research","Tasman Health Care","GenesisCare Southport","GenesisCare Tugun","Gold Coast University Hospital","Icon Cancer Centre Southport","Calvary Mater Newcastle","Lake Macquarie Private Hospital","Wollongong Hospital","Sunshine Coast University Private Hospital","Barwon Health","Icon Cancer Centre Townsville","Townsville University Hospital","Cairns Hospital","Ballarat Health Services","Ballarat Base Hospital","Ballarat Oncology & Haematology Clinical Research Fund","Bendigo Cancer Centre","Bendigo Health","GenesisCare Bundaberg","GenesisCare Hervey Bay","Coffs Harbour Health Campus","Port Macquarie Base Hospital","Orange Health Services","Southern Highlands Private Hospital","Tweed Valley Hospital","Goulburn Valley Health","Latrobe Regional Health"]
function contactData(raw){
 const result={}
 for(const {protocolSection:p} of raw){
  const c=p.contactsLocationsModule||{}
  for(const l of c.locations||[]){
   if(l.country!=='Australia'||l.status!=='RECRUITING')continue
   const pick=list=>list?.find(x=>x.email||x.phone)
   const local=pick(l.contacts),team=local||pick(c.centralContacts)
   if(team){
    const key=encodeURIComponent(JSON.stringify([l.facility||'Study site',l.city||'',l.zip||'']))
    const {phone,email,phoneExt}=team
    result[p.identificationModule.nctId+key]={local:!!local,phone,email,phoneExt}
   }
  }
 }
 return result
}
function phoneLink(phone,ext){
 if(!phone)return ''
 let dial=phone.replace(/[^+0-9]/g,'').replace(/^\+?610?(?=[2378]\d{8}$)/,'+61')
 const number=/^(?:\+\d{7,15}|0[2378]\d{8}|1800\d{6})$/.test(dial)?'<a href="tel:'+dial+'">'+safe(phone)+'</a>':safe(phone)
 return number+(ext?' ext. '+safe(ext):'')
}
function hospitalCards(rows,facility,contacts){
 return rows.map((s,i)=>{
  const site=s.sites.find(l=>l.name===facility)
  const {local,phone,email,phoneExt}=contacts[s.id+site.key]||{}
  const info=[phoneLink(phone,phoneExt),email&&/^[^\s?]+@[^\s?]+$/.test(email)?'<a href="mailto:'+safe(email)+'">'+safe(email)+'</a>':''].filter(Boolean)
  const route=local?'Quote '+safe(s.id)+' when asking about openings.':'Ask for the coordinator at '+safe(facility)+' and quote '+safe(s.id)+'.'
  const block='<div class="contact">'+(info.length?'<strong>'+(local?'Local study team':'Main study team')+'</strong>'+info.join('<br>')+'<p class="route">'+route+'</p>':'<a href="/trial.html?id='+s.id+'">Check contact options</a>')+'</div>'
  return cityCard(s,i,facility).replace(/<p class="site">.*?<\/p>/s,()=>block)
 }).join('')||'<p>No trials are listed as open here right now. <a href="../../cities/">Try another location →</a></p>'
}

const {slug,facility}=JSON.parse(document.getElementById('location-data').textContent)
const stampNode=document.getElementById('updated')
async function updateHospital(){
 let data=[],token='',expected
 do{
  const page=await retrieve(apiURL+',CentralContactPhone,CentralContactEMail,CentralContactRole,LocationContactPhone,LocationContactEMail,LocationContactRole,CentralContactPhoneExt,LocationContactPhoneExt'+(token?'&pageToken='+encodeURIComponent(token):''))
  expected??=page.totalCount
  data.push(...page.studies)
  token=page.nextPageToken
  if(data.length>5000)throw Error()
 }while(token)
 if(!expected||expected!==data.length)throw Error()
 const [notes]=await Promise.all([fetchNotes(),loadEvidence()])
 const rows=cityData(normalize(data),notes)[slug].filter(s=>s.sites.some(l=>l.name===facility))
 const list=document.getElementById('list')
 const markup=hospitalCards(rows,facility,contactData(data))
 const template=document.createElement('template')
 template.innerHTML=markup
 if(!list.isEqualNode(Object.assign(list.cloneNode(false),{innerHTML:markup})))list.replaceChildren(template.content)
 document.getElementById('count').textContent=totalText(rows.length)
 stampNode.textContent='Checked '+new Date().toLocaleDateString('en-AU')
}
updateHospital().catch(()=>stampNode.textContent+=' · Live update unavailable')
