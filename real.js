const paths={heart:'M12 21 3 12C-3 5 6 -1 12 6C18 -1 27 5 21 12Z',next:'m9 6 6 6-6 6',arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',why:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.1',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',close:'m5 5 14 14M19 5 5 19',layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',sprout:'M12 21v-5C12 8 3 9 2 9c0 6 4 8 10 7ZM12 15C11 6 15 3 22 3q0 10-10 10',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',bloom:'M12 8C6 -1 0 8 7 12C-1 17 7 23 12 16C17 23 25 16 17 12C24 7 17 0 12 8ZM14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',check:'m4 12 5 5L20 6'};
Object.assign(paths,{
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 flask:'M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
 people:'M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 21v-1a6 5 0 0 1 12 0v1M16 5a4 4 0 0 1 0 7m1 4q5 0 5 5',
 list:'M3 6l2 2 4-5M3 16l2 2 4-5M12 6h9m-9 10h9',
 file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 5h6'
})
function studyIcon(key){return icon(key).replace('<svg ','<svg aria-hidden="true" ')}
function icon(k,n=20,f='none'){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="'+f+'"><path d="'+paths[k]+'"/></svg>'}
function land(id){
 const k=id===4?0:id===7?1:id===8?2:(id+1)%3,[sky,far,near,dark,bloom,sun]=[['#ffdbce','#fba78e','#d95f70','#812e52','#fff1c6','#ffad39'],['#e6dcf5','#b59adc','#866597','#4a305e','#ffb9b9','#fff3c7'],['#ffe5ad','#fac67d','#ef8764','#942f56','#ffdee2','#fff9e3']][k]
 const flower=(x,y,s,r)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0Q6 50 0 115" fill="none" stroke="${dark}" stroke-width="3"/><path fill="${dark}" d="M3 65Q-40 61-38 27Q-6 33 3 65M3 44Q8 15 40 17Q27 46 3 44"/>${Array.from({length:9},(_,i)=>'<ellipse rx="8" ry="20" cy="-19" fill="'+bloom+'" transform="rotate('+40*i+')"/>').join('')}<circle r="10" fill="#f9983b"/></g>`
 return `<svg class="land" preserveAspectRatio="xMidYMid slice" viewBox="0 0 380 152" aria-hidden="true"><path fill="${sky}" d="M0 0H380V152H0Z"/><circle cx="201" cy="72" r="44" fill="${sun}"/>${k===1?'<circle cx="219" cy="54" r="39" fill="'+sky+'"/>':''}
 <path fill="${far}" d="M0 77Q49 37 149 87T380 54V152H0Z"/><path fill="${near}" d="M0 136C115 153 226 38 380 94V152H0Z"/>
 <path fill="${dark}" d="M0 96Q95 85 201 134T380 105V152H0Z"/>
 ${flower(80,79,1.02,-19)}${flower(28,110,.66,9)}${flower(315,111,.8,19)}${flower(364,91,.56,10)}
 <g fill="#fff">${[[126,42],[273,60],[106,17],[250,26]].map(([x,y],j)=>'<path transform="translate('+x+' '+y+') scale('+(j<2?1:.55)+')" d="M0-13Q1 0 10 0Q1 1 0 13Q-1 1-10 0Q-1-1 0-13"/>').join('')}</g></svg>`
}
Object.assign(paths,{search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',filter:'M4 7h7m4 0h5M4 17h3m4 0h9M15 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0'})
const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const isANZ=id=>/^ACTRN[0-9]{14}$/.test(id)
const url=id=>isANZ(id)?'https://www.anzctr.org.au/Trial/Registration/TrialReview.aspx?ACTRN='+id:'https://clinicaltrials.gov/study/'+id
const official=(id,label='View registry record',anchor='')=>`<a href="${url(id)+anchor}" rel="noopener noreferrer" target="_blank">${label}</a>`
const registryContact=id=>`<span data-registry-contact>${official(id,'Open ANZCTR contacts ↗')}</span>`
const choices=['New treatments','General research'],savedKey='eva.registry.bookmarks.1',saved=new Set(),checked=new Set()
try{for(const k of JSON.parse(localStorage.getItem(savedKey)||'[]'))if(studyId.test(k))saved.add(k)}catch{}
const quiz=[
 ['How old are you?',[], 'Studies often set age limits. Enter your age in whole years, or choose “I’m not sure”.'],
 ['How has your care team described your breast cancer?',['DCIS (stage 0)','Early invasive','Locally advanced','Metastatic (stage 4)'],'Studies may be for different stages. If you’re unsure, choose “I’m not sure”.'],
 ['What was your HER2 test result?',['HER2-positive','HER2-negative'],'Some treatments depend on your HER2 result.'],
 ['What did your hormone receptor tests (ER and PR) show?',['Positive (ER+ or PR+)','Negative (ER− and PR−)'],'Some studies test medicines that target oestrogen or progesterone receptors.'],
 ['Where are you based?',[], 'Your postcode helps us show the nearest trials first.'],
 ['How far can you travel?',['10 km','25 km','50 km','100 km','Anywhere in Australia'],'We estimate distance in a straight line. Driving may take you further.']
]
let all=[],reviews={},locationFilter='',siteFilter='',term='',category=0,limit=innerWidth<700?3:9,answers={},book=false,mode='list',stamp='',ready=false,statusText='',live=false,scrollAt=0,seen=0,token=0,focused='',timer
const date=s=>s?new Date(s+'T00:00:00Z').toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'Not stated'
function updateSaved(){
 $('.footSearch').hidden=mode==='list'&&!book
 const home=mode==='home'
 document.title=home?'Breast cancer clinical trials near you in Australia | Eva':mode==='detail'?findStudy(focused).name+' · Eva':(book?section==='profile'?'Profile':'Saved trials':'Breast cancer trials in Australia')+' · Eva'
 const hasSaved=saved.size>0
 $('.closing .quizLink:not(.myTrialsLink)').hidden=hasSaved
 $('.myTrialsLink').hidden=!hasSaved
 $('.closing h2').textContent=hasSaved?'Pick up where you left off':'Find a trial near you'
 $('.closing p').textContent=hasSaved?'Your saved trials are on this browser.':'Answer a few questions to narrow your search.'
 $('.footSaved').hidden=home||(mode==='list'&&book)
 const savedTab=$('#saved'),profileTab=$('#profileTab'),trialsTab=$('.insideNav')
 const watched=watches()
 const updates=ready&&!checking&&watched.some(w=>watchChanges(w,watchSnapshot(w.query)).length)
 savedTab.textContent=(hasSaved?'Saved ('+saved.size+')':'Saved')+(updates?' · New':'')
 for(const tab of [trialsTab,savedTab,profileTab]){
  if(!home&&tab===(book?section==='profile'?profileTab:savedTab:trialsTab))tab.setAttribute('aria-current','page')
  else tab.removeAttribute('aria-current')
 }
}
function toast(s){clearTimeout(timer);$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').textContent='',3500)}
function popup(html){
 modal.innerHTML='<button aria-label="Close" class="close" onclick="modal.close()">'+icon('close')+'</button>'+html
 // The header is inert while a native dialog is open. Use the same language
 // links so switching keeps the current question and any unsubmitted input.
 const links=[...document.querySelectorAll('.evaLang a[lang]')]
 if(links.length&&modal.querySelector('.answerChoice,#postcodeForm,#rangeList,.filterPanel')){
  const picker=document.createElement('select')
  picker.id='questionLanguage'
  picker.setAttribute('aria-label','Language')
  picker.style.cssText='display:block;width:auto;max-width:75%;min-height:44px;padding:6px 12px;margin:0 0 12px;font-size:16px'
  for(const a of links)picker.add(new Option(a.textContent,a.lang))
  picker.value=document.documentElement.lang==='en-AU'?'en':document.documentElement.lang
  picker.onchange=()=>links.find(a=>a.lang===picker.value)?.click()
  modal.querySelector('.close').after(picker)
 }
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 const heading=modal.querySelector('h2')
 if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
}
function about(){popup(`<h2>Data &amp; privacy</h2>
 <p>Saved trials stay in this browser unless you also copy them to your account. Follow-ups and remembered answers stay here. Anyone using it can see them. Avoid saving on shared devices.</p>
 <p>Eva uses ANZCTR and ClinicalTrials.gov to find Australian breast cancer studies. Where available, we also check hospital listings, Australian trial directories and study team updates. Your answers aren’t sent with these requests. <a href="/sources/">How Eva checks sources</a>.</p>
 <p>Eva checks selected requirements only. Ask the team if the breast cancer group is open at your hospital.</p>
 <details><summary>How studies are listed</summary>
 <p>New treatments covers trials of therapies or combinations. General research includes scans, support, dose changes and studies awaiting review. A green tick beside a hospital means the study was confirmed at that location. Hover over or tap it to see when it was confirmed. A grey tick means confirmation is pending. Ask the study team about current openings.</p>
 <p>Distances are straight-line estimates using <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>) and registry locations. Actual travel may be longer.</p>
 <a href="https://clinicaltrials.gov/about-site/terms-conditions" target="_blank" rel="noopener">Registry terms</a></details><p>${esc(statusText)}</p>`)}
// Studies a hospital confirmed with Eva that the recruiting registry feed leaves
// out. The registry record replaces an entry here once it lists an open site.
const siteStudies=[
 {id:'NCT06253130',"title": "EIK1003 (IMP1734) for HER2-negative metastatic breast cancer", "updated": "2026-06-15", "start": {"date": "2023-12-11", "type": "ACTUAL"}, "conditions": ["Advanced solid tumours", "Breast cancer"], "age": [18, null], "sex": "ALL", "sponsor": "Eikon Therapeutics", "phase": "Phase 1 / Phase 2", "type": "New treatments", "aliases": [], "sites": [{"name": "Canopy Clinical Research", "city": "Northern Beaches", "zip": "", "state": "NSW"}], "exclusion": "Previous treatment with a selective PARP1 inhibitor or active untreated brain metastases.", "review": {"date": "2026-06-15", "title": "EIK1003 (IMP1734) for HER2-negative metastatic breast cancer", "rule": "", "breastOnly": false, "breastCancerCategory": "New treatments", "desc": "Researchers are studying the safety and dose of EIK1003, a medicine that blocks a protein called PARP1.", "card": "Researchers are studying the safety and dose of EIK1003, a medicine that blocks a protein called PARP1.", "takeaways": {"what": "Researchers are studying the safety and dose of EIK1003, a medicine that blocks a protein called PARP1.", "who": "Adults with HER2-negative metastatic breast cancer and certain inherited or acquired changes in DNA repair genes", "ask": "Does my genetic test result match the breast cancer group, and where would I need to go for treatment?", "detail": "Researchers are studying the safety and dose of EIK1003, a medicine that blocks a protein called PARP1.", "participation": "Canopy offers initial phone screening. Check the location of study visits before travelling."}}},
 {id:'NCT06909032',title:'Accelerated Partial Breast Irradiation Using External Beam Volumetric Modulated Arc Therapy (VMAT): a Randomised Non-inferiority Trial of 30 Gy Versus 26 Gy in Five Fractions Investigating Patient-reported Outcomes',
  updated:'2025-04-03',start:{date:'2025-12-12',type:'ACTUAL'},conditions:['Breast Cancer'],age:[50,null],sex:'FEMALE',sponsor:'Integrated Community Oncology Network',phase:'Phase 3',type:'General research',
  // ANZCTR lists the same trial as recruiting at the five Icon hospitals.
  aliases:['ACTRN12625000309482'],
  anchors:['Sentinel nodes negative','breast conserving surgery','BRCA1, BRCA2'],
  sites:[{name:'Icon Cancer Centre',city:'Hobart',zip:'7000',state:'TAS'},
   {name:'Icon Cancer Centre Wahroonga',city:'Wahroonga',zip:'2076',state:'NSW'},
   {name:'Icon Cancer Centre Windsor Gardens',city:'Windsor Gardens',zip:'5087',state:'SA'},
   {name:'Icon Cancer Centre Toowoomba',city:'Toowoomba',zip:'4350',state:'QLD'},
   {name:'Icon Cancer Centre Mulgrave',city:'Mulgrave',zip:'3170',state:'VIC'},
   // Named on Icon's own trial page. ANZCTR does not list it.
   {name:'Gold Coast University Hospital',city:'Southport',zip:'4215',state:'QLD'}],
  exclusion:'Triple-negative or lobular breast cancer, cancer in both breasts, earlier radiation to the same breast, or a known BRCA1, BRCA2 or TP53 mutation.',
  review:{date:'2025-04-03',title:'PUMA · Five radiotherapy visits after breast surgery',rule:'DE-h',breastOnly:true,
   desc:'Researchers compare two doses of radiation to the part of the breast where the tumour was removed.',
   card:'Two radiation doses are compared after surgery for a small, early breast cancer.',
   takeaways:{what:'Two radiation doses are compared after surgery for a small, early breast cancer.',
    who:'Women aged 50 or over after breast-conserving surgery for a small (up to 2 cm), hormone receptor-positive, HER2-negative ductal cancer or DCIS',
    detail:'Both groups have five radiation treatments to the part of the breast where the tumour was removed. Researchers compare how each dose affects quality of life.',
    participation:'You would have a planning scan of about an hour, then five daily treatments of about 15 minutes each. You would also complete questionnaires.',
    ask:'Is my pathology report suitable for the five-treatment study?'},
   checks:[['clearNodes',0,'No evidence of cancer in the underarm lymph nodes','Inclusion','Sentinel nodes negative'],['bcs',0,'Breast-conserving surgery','Inclusion','breast conserving surgery'],['brca',1,'No known positive BRCA1 or BRCA2 result','Exclusion','BRCA1, BRCA2']]}},
 {id:'NCT07106632',title:'Optimising Adjuvant Chemotherapy Prescription in Young Patients With Hormone-dependent Breast Cancer Using Genomic Tests',
  updated:'2026-07-31',start:{date:'2026-06-26',type:'ACTUAL'},conditions:['Early Breast Cancer','Premenopausal Breast Cancer','HR+/HER2- Breast Cancer'],age:[35,45],sex:'FEMALE',sponsor:'UNICANCER',phase:'Phase 3',type:'General research',aliases:[],
  sites:[{name:'Icon Cancer Centre',city:'Hobart',zip:'7000',state:'TAS'}],
  exclusion:'Having gone through menopause.',
  review:{date:'2026-07-31',title:'OPTIMA Young · Using a tumour test to guide chemotherapy decisions',rule:'EL-h',breastOnly:true,
   desc:'Researchers test whether a tumour test can show who can safely have hormone therapy without chemotherapy.',
   card:'A tumour test helps decide whether to add chemotherapy to hormone therapy.',
   takeaways:{what:'A tumour test helps decide whether to add chemotherapy to hormone therapy.',
    who:'Premenopausal women aged 35–45 with hormone receptor-positive, HER2-negative invasive breast cancer, within 12 weeks of surgery',
    detail:'One group has standard chemotherapy and hormone therapy. In the other group, a test on tumour tissue guides whether chemotherapy is added to hormone therapy.',
    participation:'You would be placed in one of two groups by chance. Researchers use tumour tissue from your surgery.',
    ask:'Is Hobart accepting patients, and am I still within the time window after surgery?'}}}
]
// Open the right tab when someone searches for one of these studies by name.
function namedStudy(){
 const names={fertile:'NCT07527819',puma:'NCT06909032',optima:'NCT07106632'}
 return findStudy(names[term.trim().toLowerCase().split(/[^a-z]/)[0]])
}
// One trial can have two registry records. Old links and saves use the other ID.
const siteAlias=id=>siteStudies.find(s=>s.aliases.includes(id))?.id
const anzRecord=id=>siteStudies.find(s=>s.id===id)?.aliases[0]
for(const id of [...saved]){const now=siteAlias(id);if(now){saved.delete(id);saved.add(now)}}
// Locations confirmed directly with Eva. Each entry records when the
// study was confirmed at that hospital. Availability is separate.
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
let limOnly=!!opened.verified
function seal(verified){
 return `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8.8" stroke="currentColor" stroke-width="1.5" fill="${verified?'currentColor':'none'}"/><path d="m5.9 10.1 2.7 2.7 5.6-5.6" fill="none" stroke="${verified?'white':'currentColor'}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`
}
// Verification belongs to a study at one hospital, never to the study itself.
function locationTick(s,l,place='card'){
 const check=siteCheck(s,l),r=l?.review
 const closed=r&&!r.available
 const label=check?'Verified with the site':closed?r.label:'Not yet verified with the site'
 const note=check?`<span>${r.confirmed?"Accepting enquiries":recruitmentChecks.get(l.key)===check?"Recruitment confirmed":"Participation confirmed · Ask about places"}</span><span class="tipRow"><span>Confirmed on</span><time>${checkDate(check)}</time></span>`
  :closed?`<span>${esc(r.note)}</span>`
  :'<span>No one at this site has confirmed this study with Eva yet.</span>'+(isANZ(s.id)?'':`<a href="${url(anzRecord(s.id)||s.id)}" target="_blank" rel="noreferrer">View registry listing</a>`)
 const id=`tip-${place}-${s.id}-${s.sites.indexOf(l)}`
 return `<span class="listing ${check?'confirmed':''}"><button type="button" class="statusTick" aria-label="${esc(label)}" aria-describedby="${id}" aria-expanded="false" onclick="toggleTip(this)">${seal(!!check)}</button>
 <span popover="manual" class="tickTip siteTip" id="${id}"><strong>${seal(!!check)}<span>${esc(label)}</span></strong>${!l||unnamedSite(l)?'':`<span class="tipSite">${esc(siteLabel(l))}</span>`}${note}</span></span>`
}
function positionTip(tip){
 const rect=tip.previousElementSibling.getBoundingClientRect()
 const heading=tip.classList.contains('definition')&&tip.closest('h1,h2,h3')
 const top=heading&&heading.getBoundingClientRect().top>=tip.offsetHeight+10?heading.getBoundingClientRect().top:rect.top
 const roomBelow=innerHeight-rect.bottom
 const roomAbove=top
 const preferAbove=tip.classList.contains('definition')&&roomAbove>=tip.offsetHeight+10
 tip.style.left=Math.max(12,Math.min(rect.left,innerWidth-tip.offsetWidth-12))+'px'
 tip.style.top=Math.max(8,Math.min(innerHeight-tip.offsetHeight-8,preferAbove||roomBelow<tip.offsetHeight+10&&roomAbove>roomBelow?top-tip.offsetHeight:rect.bottom))+'px'
}
function revealTip(b){
 const tip=b.nextElementSibling
 if(tip.showPopover){
  if(!tip.matches(':popover-open'))tip.showPopover()
  positionTip(tip)
 }
}
function dismissTips(){
 document.querySelectorAll('.statusTick').forEach(b=>{
  b.setAttribute('aria-expanded','false')
  b.nextElementSibling.hidePopover?.()
 })
}
function toggleTip(btn){
 const open=btn.getAttribute('aria-expanded')==='true'
 dismissTips()
 btn.setAttribute('aria-expanded',String(!open))
 btn.parentElement.classList.toggle('dismissed',open)
 if(!open)revealTip(btn)
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.listing'))dismissTips()})
function previewBadge(e){
 const badge=e.target.closest('.listing')
 if(!badge?.querySelector('.statusTick')||badge.contains(e.relatedTarget))return
 dismissTips()
 badge.classList.remove('dismissed')
 revealTip(badge.querySelector('button'))
}
document.addEventListener('focusin',e=>{if(e.target.closest('.listing'))previewBadge(e);else dismissTips()})
document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')previewBadge(e)})
document.addEventListener('pointerout',e=>{
 const badge=e.target.closest('.listing')
 if(!badge||badge.contains(e.relatedTarget)||badge.matches(':focus-within')||badge.querySelector('[aria-expanded=true]'))return
 badge.querySelector('.tickTip')?.hidePopover?.()
})
for(const event of ['scroll','resize'])window.addEventListener(event,()=>{
 document.querySelectorAll('.tickTip[popover]').forEach(tip=>{
  if(tip.showPopover&&tip.matches(':popover-open'))positionTip(tip)
 })
},{passive:true})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  dismissTips()
  document.querySelectorAll('.listing').forEach(el=>el.classList.add('dismissed'))
 }
})
function trialTotal(n){
 return ready?n+(n===1?' trial':' trials'):checking?'Loading…':'Unavailable'
}
function previewCount(i,value){
 return matching(radius(),{...answers,[i]:value}).length
}
function refreshOptions(){
 if(!modal.open)return
 const zip=$('#postcode')
 if(zip){
  const total=matching(Infinity).length
  $('#skipPostCount').textContent=trialTotal(total)
  const code=zip.value
  $('#zipPreview').textContent=ready&&/^\d{4}$/.test(code)&&postalPoints[code]?
   trialTotal(matching(10,answers,code).length)+' within 10 km · '+trialTotal(total)+' at any distance':''
 }
 const age=$('#ageAnswer')
 if(age&&$('#ageCount')){
  const valid=age.value!==''&&age.validity.valid
  $('#ageCount').textContent=valid?trialTotal(previewCount(0,age.valueAsNumber)):''
 }
 modal.querySelectorAll('[data-answer]').forEach(el=>{
  el.textContent=trialTotal(previewCount(+el.dataset.question,+el.dataset.answer))
 })
 const skip=$('#allDistances')
 if(skip)skip.textContent=trialTotal(matching(Infinity).length)
}

let anzFeed=null
async function readANZ(){
 try{
  const feed=await retrieve('./anzctr.json')
  if(!Array.isArray(feed.held)||!Array.isArray(feed.studies)||!feed.studies.length||!feed.studies.every(s=>isANZ(s.id)&&s.sites?.length&&s.title&&s.updated))throw Error()
  return feed
 }catch{return null}
}
function combinedStudies(rows){
 // Keep distinct NCT arms even when titles coincide. Only compare across registries.
 const accepted=[],ids=new Set(),titles=new Set()
 const codes=s=>[s.id,...(s.aliases||[])].flatMap(v=>
  [...String(v).matchAll(/\b(?:NCT[\s-]*\d{8}|ACTRN[\s-]*\d{14})\b/gi)].map(m=>m[0].replace(/[\s-]/g,'').toUpperCase()))
 const add=(s,extra)=>{
  const keys=codes(s),title=searchKey(s.title||'').replaceAll(' ','')
  if(ids.has(s.id)||extra&&(keys.some(k=>ids.has(k))||title&&titles.has(title)))return
  ids.add(s.id)
  for(const k of keys)if(extra||k.startsWith('ACTRN'))ids.add(k)
  if(title)titles.add(title)
  accepted.push(extra?{...s,sites:s.sites.map(l=>({...l}))}:s)
 }
 for(const s of rows)add(s,false)
 for(const s of siteStudies)add({...s,sites:s.sites.map(l=>({...l}))},false)
 for(const link of anzFeed?.held||[])if(link.reason==='cross-registration'&&ids.has(link.match))ids.add(link.id)
 for(const s of anzFeed?.studies||[])add(s,true)
 return accepted
}
function prepare(rows){
 rows=combinedStudies(rows)
 const ranked=['NCT05417516','NCT07085767','NCT07527819','NCT06909032','NCT07106632']
 for(const s of rows){
 applySiteSources(s)
 const entry=reviews[s.id]||s.review
 const review=entry&&s.updated&&(entry.date===s.updated||entry.previousDate===s.updated)?entry:null
 // The registry purpose covers all arms. Classify the breast cancer group separately.
 if(review?.breastCancerCategory!==choices[0])s.type=choices[1]
 const topic=/triple.negative/i.test(s.title)?'triple-negative breast cancer':/HER2.positive/i.test(s.title)?'HER2-positive breast cancer':/metastatic|advanced/i.test(s.title)?'advanced cancer':'breast cancer'
 const kind=s.phase==='Observational'?'Observational study of ':s.type==='New treatments'?'Treatment study for ':'Research on '
 s.name=isANZ(s.id)?s.name:review?.title||kind+topic
 if(s.id==='NCT07527819'&&!/^FERTILE\b/i.test(s.name))s.name='FERTILE · '+s.name
 s.blurb=review?.desc||'The registry lists breast cancer among the conditions studied. Open the original study overview for details and ask the team which groups are open.'
 s.shortPlan=review?.card||s.blurb
 if(isANZ(s.id)){
  s.type=choices[s.treatment?0:1]
  s.blurb=s.shortPlan=s.overview
 }
 s.current=!!review
 s.checks=studyChecks(s,review)
 s.takeaways=review?.takeaways
 s.start??=review?.start
 s.rule=review?.rule||''
 s.conditionalAge=!!review?.conditionalAge
 s.focused=review?.breastOnly??s.conditions.every(c=>/breast|tnbc|dcis/i.test(c))
 s.rank=isANZ(s.id)?90:ranked.includes(s.id)?1000-ranked.indexOf(s.id):(s.focused?100:0)+s.sites.length
 const aliases=anzFeed?.held.filter(a=>a.match===s.id&&a.reason==='cross-registration').map(a=>a.id)||[]
 s.search=searchKey([s.id,...aliases,s.name,s.title,s.blurb,s.shortPlan,s.sponsor,s.takeaways?.what,s.takeaways?.who,...s.conditions].join(' '))
 for(const l of s.sites)l.searchKey=searchKey([l.city,l.name,siteLabel(l),l.zip,l.state,Object.keys(regions).find(name=>regions[name]===l.state)].join(' '))
 }
 const sequence=[0,0]
 rows=rows.filter(s=>s.sites.length)
 rows.sort((a,b)=>b.rank-a.rank||b.updated.localeCompare(a.updated))
 for(const study of rows)study.art=sequence[Number(study.type==='General research')]++
 return rows
}
function tests(s){
 if(s.tests)return s.tests
 const [min,max]=s.age,r=s.rule,stages='DELM'.split('').map((l,i)=>r.includes(l)?i:-1).filter(i=>i!==-1),out=[]
 if(min!==null||max!==null)out.push([0,'Age',min!==null&&max!==null?min+'–'+max+' years':min!==null?min+' years or older':'Up to '+max+' years',v=>(min===null||v>=min)&&(max===null||v<=max)])
 if(s.conditionalAge&&out.length)out[0][2]='18 or older, or 12–17 with Safety Review Committee approval'
 if(stages.length)out.push([1,'Disease extent',stages.map(i=>quiz[1][1][i]).join(' or '),v=>stages.includes(v)])
 if(/[+-]/.test(r))out.push([2,'HER2',r.includes('+')?'Positive':'Negative',v=>v===(r.includes('+')?0:1)])
 if(/[hn]/.test(r))out.push([3,'Hormone receptors',r.includes('h')?'Positive':'Negative',v=>v===(r.includes('h')?0:1)])
 return s.tests=out.concat(s.checks||[])
}
function differsFromAnswer([i,,,ok],a){return i in a&&a[i]!==-1&&!ok(a[i])}
function bad(s,a=answers){return tests(s).some(row=>differsFromAnswer(row,a))}
function searchTrials(value){
 term=value
 limit=9
 const id=value.trim().toUpperCase()
 const exact=studyId.test(id)&&all.find(s=>s.id===id||s.search.includes(id.toLowerCase()))
 if(exact&&choices.includes(exact.type))return switchCat(choices.indexOf(exact.type))
 if(id.length>=3&&!book){
  const matches=pool()
  const named=namedStudy()
  if(named&&matches.includes(named))category=choices.indexOf(named.type)
  else if(matches.length&&!matches.some(s=>s.type===choices[category]))category=1-category
 }
 draw()
}
function searchKey(value){
 return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').replace(/[^a-z0-9\u3400-\u9fff]+/g,' ').trim()
}
function searchSites(s,sites,query){
 const words=searchKey(query).split(' ').filter(word=>!s.search.includes(word)&&!window.evaSearchText?.(s,word))
 return words.length?sites.filter(l=>words.every(word=>l.searchKey.includes(word))):sites
}
function hiddenByAnswers(){
 if(book||!ready)return ''
 const studies=all.filter(s=>s.type===choices[category]&&bad(s)&&(!accessOnly||accessFor(s))&&searchSites(s,cardSites(s),term).some(l=>!limOnly||verifiedSite(s,l)))
 if(!studies.length)return ''
 const reason=([i,label,requirement])=>`
  <div class="hiddenReason"><div><strong>${esc(label==='Disease extent'?'Stage':label)}</strong>
  <span>Study requires · ${esc(requirement)}</span>
  <span>Your answer · ${esc(answerName(i))}</span></div>
  <button class="help" aria-label="Edit answer for ${esc(label)}" onclick="editingAnswer=null;editInline(${i})">Edit answer</button></div>`
 return `<details class="hiddenStudies"><summary>${studies.length} <span>${studies.length===1?"study hidden by your answers":"studies hidden by your answers"}</span></summary>
 <p>These studies have requirements that differ from your answers. You can still view each study and ask the study team if you can join.</p>
 <ul>${studies.map(s=>`<li><button class="studyLink" onclick="openTrial('${s.id}')">${esc(s.name)} →</button>
 ${tests(s).filter(row=>differsFromAnswer(row,answers)).map(reason).join('')}</li>`).join('')}</ul></details>`
}
function pool(maxKm=radius(),a=answers,code=originCode(),only=limOnly,query=term,remote=accessOnly){
 return all.filter(s=>book?saved.has(s.id):(!remote||accessFor(s))&&!bad(s,a)&&searchSites(s,cardSites(s,maxKm,code),query).some(l=>!only||verifiedSite(s,l)))
}
const originCode=()=>typeof answers[4]==='string'?answers[4]:''
function sitePoint(l){
 const zip=l.zip.match(/^(?:[A-Z]{2,3}\s*|0)?(\d{4})$/i)?.[1]
 // Prefer the specific campus area for known generic or conflicting registry addresses.
 const area=({
  'Sydney|Westmead Breast Cancer Institute':'2145',
  'Sydney|Royal North Shore Hospital':'2065',
  'Sydney|GenesisCare St Leonards':'2065',
  'Sydney|St Vincents Hospital':'2010',
  'Adelaide|SOCRU':'5042',
  'Melbourne|The Royal Melbourne Hospital':'3052',
  'Melbourne|Peter MacCallum Cancer Centre-East Melbourne':'3002'
 })[l.city+'|'+siteLabel(l)] || (/^Melbourne( VIC)?$/.test(l.city)&&/^Peter MacCallum Cancer Cent/i.test(siteLabel(l))?'3052':zip)
 const point=postalPoints[area]||localityPoints[l.city]||(l.city==='Newcastle'&&/Calvary Mater/i.test(l.name)?postalPoints['2298']:null)
 return point
}
function siteKm(l,code=originCode()){
 const point=sitePoint(l)
 if(!code||!point)return Infinity
 const [a,b]=postalPoints[code], [c,d]=point, rad=Math.PI/180
 const h=Math.sin((a-c)*rad/2)**2+Math.cos(a*rad)*Math.cos(c*rad)*Math.sin((b-d)*rad/2)**2
 return 12742*Math.asin(Math.sqrt(Math.min(1,h)))
}
function kmLabel(k){
 if(!isFinite(k))return 'Distance unavailable'
 if(k===0)return 'Same postcode area'
 return k<1?'Under 1 km':'≈ '+Math.round(k).toLocaleString('en-AU')+' km'
}
function distanceBadge(l){
 return originCode()?'<span class="distance">'+kmLabel(siteKm(l))+'</span>':''
}
const distances=[10,25,50,100,Infinity]
const radius=()=>originCode()?(distances[answers[5]]??Infinity):Infinity
function updateDistances(){
 const list=$('#rangeList')
 if(!list||!modal.open)return
 const totals=ready?distances.map(km=>matching(km).length):[]
 const max=totals.at(-1)||1
 list.querySelectorAll('.rangeChoice').forEach((btn,i)=>{
  const n=totals[i],extra=i?n-totals[i-1]:0
  btn.querySelector('.total').textContent=ready?n+(n===1?' trial':' trials'):'…'
  btn.querySelector('.gain').textContent=''
  btn.style.setProperty('--amount',ready?100*n/max+'%':'0%')
 })
 $('#rangeNote').textContent=ready?'':checking?'Counting trials…':'Choose a distance to continue.'
}
function travelPrompt(continueQuiz=false){
 if(!originCode())return locationPrompt(!continueQuiz)
 popup(`<div class="kicker">${continueQuiz?'Find nearby trials · 2 of 2':'Travel distance'}</div>
 <h2>How far can you travel?</h2>
 <p class="introNote">From <b>${originCode()}</b> · <button class="help" id="changeOrigin">Change postcode</button></p>
 <div id="rangeList">
 ${quiz[5][1].map((label,i)=>`<button class="option rangeChoice" aria-pressed="${answers[5]===i}" data-range="${i}"><span class="rangeName">${label}</span><span class="gain"></span><span class="total"></span>${icon(answers[5]===i?'check':'next',17)}<span class="meter" aria-hidden="true"></span></button>`).join('')}
 </div>
 <p id="rangeNote" class="subtle" role="status"></p>
 <p class="subtle distanceNote">Straight-line estimates. Road distances may be longer.</p>
 <button class="help short" id="skipRange">Skip distance <span id="allDistances" class="answerTotal"></span></button>`)
 refreshOptions()
 updateDistances()
 $('#changeOrigin').onclick=()=>locationPrompt(!continueQuiz)
 function choose(i){
  chosen.clear();answers[5]=i;persist();limit=9;draw()
  modal.close()
  $('#resultTotal')?.scrollIntoView({block:'nearest'})
 }
 modal.querySelectorAll('.rangeChoice').forEach(b=>b.onclick=()=>choose(Number(b.dataset.range)))
 $('#skipRange').onclick=()=>choose(-1)
}
function facility(l){
 const name=siteLabel(l)
 return /^peter maccallum cancer cent(?:re|er)(?:-east melbourne| \(pmcc\))?$/i.test(name)?'Peter MacCallum Cancer Centre':name
}
function compareSites(a,b){return facility(a).localeCompare(facility(b),'en-AU',{sensitivity:'base'})}
function cardSites(s,maxKm=radius(),code=originCode(),site=siteFilter){
 if(!code&&!locationFilter&&!site&&sortBy!=='site')return book?s.sites:s.sites.filter(l=>l.review.available)
 const sites=s.sites.filter(l=>book||((namedLocation(l)||isANZ(s.id)&&l.review.available&&!site)&&(!site||facility(l)===site)&&(!locationFilter||l.state===locationFilter)&&siteKm(l,code)<=maxKm))
 if(!book&&sortBy==='site')return sites.sort(compareSites)
 return code?sites.sort((a,b)=>siteKm(a,code)-siteKm(b,code)):sites
}
function locationPrompt(standalone=false,nearest=false){
 popup(`<div class="kicker">${standalone?'Search by location':'Find nearby trials · 1 of 2'}</div>
 <h2>What’s your postcode?</h2><p>See how far each trial site is from you.</p>
 <form id="postcodeForm"><label for="postcode">4-digit Australian postcode</label>
 <input type="text" id="postcode" inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{4}" placeholder="e.g. 2000" required value="${originCode()}">
 <div id="zipPreview" role="status"></div><div id="postalError" class="no" role="alert"></div>
 <button class="primary">Choose travel distance ${icon('arrow')}</button>
 </form>
 <button class="help short" id="skipPost">${standalone&&originCode()?'Clear postcode':'Skip to trials'} <span class="answerTotal" id="skipPostCount"></span></button>
 <details class="short"><summary>How distances work</summary><p>Distances are straight-line estimates. Travel can be longer. Choose all distances to include sites with unknown distances.</p></details>`)
 $('#postcode').oninput=()=>{$('#postalError').textContent='';refreshOptions()}
 refreshOptions()
 const finish=v=>{
  if(v!==-1)sortBy='near'
  chosen.clear();answers[4]=v;delete answers[5];persist();limit=9;draw()

  if(originCode())travelPrompt(!standalone);else modal.close()
 }
 $('#skipPost').onclick=()=>finish(-1)
 $('#postcodeForm').onsubmit=e=>{
  e.preventDefault()
  const code=$('#postcode').value
  if(!postalPoints[code]){$('#postalError').textContent='We couldn’t locate that postcode. Try a nearby suburb’s postcode or skip this step.';return}
  finish(code)
 }
}

function matching(maxKm,a=answers,code=originCode(),only=limOnly){return pool(maxKm,a,code,only).filter(s=>book||s.type===choices[category])}
let sortBy='verified'
function changeSort(value){
 if(value==='near'&&!originCode()){
  $('#resultSort').value=sortBy
  return locationPrompt(true,true)
 }
 sortBy=value
 draw()
}
function filtered(){
 const rows=matching(radius())
 const firstSites=new Map(),distances=new Map(),scores=new Map()
 for(const s of rows){
  if(originCode()||sortBy==='site'){
   const site=searchSites(s,cardSites(s),term).find(l=>namedLocation(l)&&(!limOnly||verifiedSite(s,l)))
   firstSites.set(s,site)
   distances.set(s,site?siteKm(site):Infinity)
  }
  if(sortBy==='match'){
   const result=checkResults(s)
   scores.set(s,result.matches.length)
  }
 }
 return rows.sort((a,b)=>{
  const distance=originCode()?distances.get(a)-distances.get(b):0
  if(sortBy==='site'&&!book){
   const left=firstSites.get(a),right=firstSites.get(b)
   if(!left||!right)return Number(!!right)-Number(!!left)
   return compareSites(left,right)||verifiedFirst(a,b)
  }
  if(sortBy==='near'&&distance)return distance
  if(sortBy==='match'&&scores.get(a)!==scores.get(b))return scores.get(b)-scores.get(a)
  return verifiedFirst(a,b)||distance||0
 })
}
function switchCat(i){editingAnswer=null;category=i;limit=9;draw()}
function clearAll(){
 if(pillIndices().length&&!confirm('Clear your location and health answers across all trials? Saved trials will stay.'))return
 modal.close();lastInline=null;chosen.clear();accessOnly=false;limOnly=false;term='';locationFilter='';siteFilter='';answers={};persist();limit=9;browse()}
function browse(){history[mode==='list'&&!book?'replaceState':'pushState'](null,'',pageOf.trials);book=false;showList()}
const dashboardTabs=["saved","profile"]
function shortlist(tab='saved'){
 if(place().page!==tab)history.pushState(null,'',pageOf[tab])
 section=tab;limit=9
 book=true;showList()
}
function siteOptions(){
 const counts=new Map()
 for(const s of all){
  if(s.type!==choices[category]||bad(s)||(accessOnly&&!accessFor(s)))continue
  const sites=searchSites(s,cardSites(s,radius(),originCode(),''),term)
  for(const name of new Set(sites.filter(l=>namedLocation(l)&&(!limOnly||verifiedSite(s,l))).map(facility))){
   counts.set(name,(counts.get(name)||0)+1)
  }
 }
 if(siteFilter&&!counts.has(siteFilter))counts.set(siteFilter,0)
 return [...counts].sort(([a],[b])=>a.localeCompare(b,'en-AU')).map(([name,n])=>[name,name+' · '+trialTotal(n)])
}
function filterPanel(){
 if(editingAnswer!==null){editingAnswer=null;draw()}
 const rows=filtered()
 const remoteRows=pool(radius(),answers,originCode(),limOnly,term,true)
 const here=remoteRows.filter(s=>s.type===choices[category]).length
 const options=(items,value)=>items.map(([v,label])=>`<option value="${esc(v)}" ${String(value)===String(v)?'selected':''}>${esc(label)}</option>`).join('')
 const field=(id,label,value,items,disabled=false)=>`<label for="${id}">${esc(label)}</label><div class="drop"><select id="${id}" ${disabled?'disabled':''}>${options(items,value)}</select></div>`
 const searchable=(id,label,value,empty)=>`<div id="${id}Label">${label}</div>
 <details name="locationList"><summary id="${id}" class="drop" aria-labelledby="${id}Label ${id}">${esc(value||empty)}</summary>
 <input type="search" placeholder="Search ${label.toLowerCase()}" aria-label="Search ${label.toLowerCase()}" ${id==='answer4'?'inputmode="numeric" maxlength="4"':''}>
 <select size="5" aria-labelledby="${id}Label"></select><small role="status"></small></details>`
 const question=i=>field('answer'+i,sharedFields[i]||quiz[i][0],answers[i]??'',
  [['','Any'],...(i===0?Array.from({length:121},(_,age)=>[age,age]):quiz[i][1].map((name,k)=>[k,name])),[-1,'I’m not sure']])
 const topics=new Set([...useful(),...Object.keys(answers).map(Number).filter(i=>i>5&&quiz[i])])
 const visits=[['','All visits'],['only',`Remote or local only (${here})`]]
 if(!here&&remoteRows.length)visits.push(['other',`Remote or local in ${choices[1-category].toLowerCase()} (${remoteRows.length})`])
 popup(`<div class="kicker">${choices[category]}</div><h2>Filter studies</h2>
 <div class="filterPanel">
 <div class="kicker">Location</div>
 ${searchable('pickSite','Hospital or trial site',siteFilter,'All sites')}
 ${field('region','State or territory',locationFilter,[['','All Australia'],...Object.entries(regions).map(([n,c])=>[c,n])])}
 ${searchable('answer4','Postcode',originCode(),'Any postcode')}
 ${field('answer5','Travel distance',answers[5]??'',originCode()?[['','Anywhere'],...quiz[5][1].slice(0,4).map((n,i)=>[i,n])]:[['','Select a postcode first']],!originCode())}
 <div class="kicker">Trial options</div>
 ${field('listingVerification','Location verification',limOnly?'only':'',[['','All locations'],['only','Verified locations only']])}
 <small>Other hospitals may also offer these trials.</small>
 ${field('accessOnly','Visit type',accessOnly?'only':'',visits)}
 <small>Some visits may still require travel.</small>
 <div class="kicker">Your health</div>
 ${[0,1,2,3].map(question).join('')}
 ${topics.size?'<div class="kicker">Tests and treatment</div>'+[...topics].sort((a,b)=>a-b).map(question).join(''):''}
 <button id="reset" class="help" onclick="clearAll()">Clear all filters and answers</button>
 <div class="filterAction"><button class="primary" onclick="modal.close()">Show ${trialTotal(rows.length)}</button></div>
 </div>`)
 function change(id,value){
  const top=modal.scrollTop
  if(id==='pickSite')siteFilter=value
  else if(id==='region')locationFilter=value
  else if(id==='listingVerification'){
   limOnly=value==='only'
   history.replaceState(null,'',pageOf.trials+(limOnly?'?only=verified':''))
  }else if(id==='accessOnly'){
   accessOnly=!!value
   if(value==='other')category=1-category
  }else{
   const i=Number(id.slice(6))
   lastInline=null
   if(value==='')delete answers[i]
   else answers[i]=i===4?value:Number(value)
   if(i===4){delete answers[5];if(value)sortBy='near'}
   persist()
  }
  if(['region','pickSite','answer4','answer5'].includes(id))chosen.clear()
  limit=9;draw()
  modal.scrollTop=top
  document.getElementById(id)?.focus()
 }
 for(const select of modal.querySelectorAll('.drop select'))select.onchange=()=>change(select.id,select.value)
 for(const menu of modal.querySelectorAll('.filterPanel details')){
  const summary=menu.querySelector('summary'),input=menu.querySelector('input'),list=menu.querySelector('select')
  const post=summary.id==='answer4'
  summary.onclick=()=>{
   if(menu.open)return
   const items=post?Object.keys(postalPoints).sort().map(code=>[code,code]):siteOptions()
   input.value=''
   input.oninput=()=>{
    const q=searchKey(input.value)
    const matches=items.filter(([name])=>searchKey(name).includes(q))
    list.innerHTML=options([['',post?'Any postcode':'All sites'],...matches],post?originCode():siteFilter)
    menu.querySelector('small').textContent=matches.length?'':'No matches. Try another search.'
   }
   input.oninput();requestAnimationFrame(()=>{if(menu.open)input.focus()})
  }
  list.onchange=()=>change(summary.id,list.value)
  input.onkeydown=e=>{
   if(e.key==='ArrowDown'){e.preventDefault();list.focus()}
   if(e.key==='Enter'&&input.value&&(!post||input.value.length===4)&&list.options.length===2){e.preventDefault();change(summary.id,list.options[1].value)}
  }
  menu.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();menu.open=false;summary.focus()}}
 }
}
function sectionBanner(){
 const profile=section==='profile'
 const title=book?(profile?'Profile':'Saved trials'):choices[category]
 const art=book?studyIllustration(profile?3:1):categoryArt()
 return `<div class="sectionHeading">
  <div class="sectionBanner vista ${book?'myTrialsHeading':'categoryHeading'}"><h1>${title}</h1><span class="vistaArt" aria-hidden="true">${art}</span></div>
  ${book?'<a class="help" href="/community/inbox">Notifications &amp; account</a>':'<button id="switchCategory" onclick="switchCat(1-category)"></button>'}
 </div>`
}
function categoryArt(){return studyIllustration(category?2:0,category===1)}
function showList(initial=false){
 document.body.classList.remove('home');homeRoot=null
 $('#toast').textContent=''
 editingAnswer=null
 mode='list';token++;focused='';updateSaved()
 main.innerHTML=`<section class="wide results">
 ${sectionBanner()}
 ${book?'':`
 <div class="searchRow"><label>${icon('search',19)}<input id="query" type="search" enterkeyhint="search" aria-label="Search by treatment, hospital, suburb or trial ID" placeholder="Search trials" value="${esc(term)}" oninput="searchTrials(this.value)" onkeydown="if(event.key==='Enter'&&!event.isComposing){event.preventDefault();revealResults()}"></label>
 <button class="primary" id="refine" onclick="filterPanel()">${icon('filter',18)} <span>Add filters</span></button></div>
 <div class="summaryRow filterActions"><button class="nearButton" id="near" onclick="editInline(originCode()?5:4)"></button>
 <button id="saveSearch" onclick="saveSearch()" disabled>Save search</button><button id="activeScope" onclick="filterPanel()"></button></div>
 <div id="appliedFilters"></div>
 <div class="summaryRow resultBar"><span id="resultTotal" tabindex="-1" role="status"></span><div class="viewTools"><label class="sortControl"><span>Sort by</span>
 <select id="resultSort" onchange="changeSort(this.value)">
 <option value="verified">Verified locations first</option><option value="match">Most checks matched</option><option value="near">Closest hospital</option><option value="site">Site A–Z</option>
 </select></label><button id="viewSwitch" onclick="toggleLayout()"></button></div></div>`}
 <div id="hits"></div>
 <div class="registryStatus" ${book?'hidden':''}><a href="/anzctr/">All ANZCTR records</a><span id="source" role="status"></span><button onclick="about()">Data &amp; privacy</button></div></section>`
 if(!initial){draw();scrollTo(0,0);const h=main.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true})}
}
let lastInline=null,editingAnswer=null,questionsHidden=true
function pillIndices(){
 return [4,5,...Object.keys(answers).map(Number).filter(i=>i!==4&&i!==5)]
  .filter(i=>i in answers&&quiz[i]&&(i!==4||originCode())&&(i!==5||originCode()&&answers[i]>=0))
}
let listLayout=false,answersExpanded=false
try{listLayout=localStorage.getItem('eva.resultLayout')==='list'}catch{}
function toggleLayout(){
 listLayout=!listLayout
 try{localStorage.setItem('eva.resultLayout',listLayout?'list':'cards')}catch{}
 draw()
 $('#viewSwitch').focus({preventScroll:true})
}
function layoutButton(){
 const shape=listLayout?'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>':'<path d="M3 5h2m4 0h12M3 12h2m4 0h12M3 19h2m4 0h12"/>'
 return `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${shape}</svg>${listLayout?'Card':'List'} view`
}
function answerPills(){
 const ids=pillIndices()
 if(!ids.length)return ''
 const active=ids.filter(i=>answers[i]!==-1),unsure=ids.filter(i=>answers[i]===-1)
 const pill=i=>{
  const field=['Age','Stage','HER2','Hormone receptors','Postcode','Travel'][i]||sharedFields[i]
  const value=answers[i]===-1?'Unsure':i===2?answerName(i).replace('HER2-','').replace(/^./,c=>c.toUpperCase()):answerName(i)
  const label=esc(field+' · '+value)
  return `<span class="answerPill"><button type="button" class="changeAnswer" data-edit="${i}" aria-label="Change ${label}" aria-pressed="${editingAnswer===i}" onclick="editInline(${i})"><span>${esc(field)}</span><b>${esc(value)}</b></button><button type="button" class="removeAnswer" data-remove="${i}" aria-label="Remove ${label}" onclick="removeInline(${i})">×</button></span>`
 }
 const extra=active.slice(4),more=extra.length+unsure.length
 const expandLabel=extra.length?'Show more answers ('+more+')':'Unsure ('+more+')'
 if(!active.length)answersExpanded=true
 return `<section class="answerReview" aria-label="Your answers">
 <div class="answerHead"><strong>${active.length?'Your filters':'Your answers'}</strong>
 ${more?`<button class="help" aria-controls="extraAnswers" aria-expanded="${answersExpanded}" onclick="answersExpanded=!answersExpanded;this.setAttribute('aria-expanded',answersExpanded);$('#extraAnswers').hidden=!answersExpanded;this.textContent=answersExpanded?'Show less':'${expandLabel}'">${answersExpanded?'Show less':expandLabel}</button>`:''}</div>
 ${active.length?`<div class="answerPills">${active.slice(0,4).map(pill).join('')}</div>`:''}
 ${more?`<div id="extraAnswers" ${answersExpanded?'':'hidden'}>
 ${extra.length?`<div class="answerPills">${extra.map(pill).join('')}</div>`:''}
 ${unsure.length?`<div class="unsureGroup"><strong>Unsure (${unsure.length})</strong> · These answers keep studies open.<div class="answerPills">${unsure.map(pill).join('')}</div></div>`:''}
 </div>`:''}</section>`
}
function editInline(i){
 editingAnswer=editingAnswer===i?null:i
 draw()
 if(editingAnswer===null){
  const trigger=$('[data-edit="'+i+'"]')||$('#near')
  trigger.focus({preventScroll:true})
 }else focusInline()
}
function removeInline(i){
 delete answers[i]
 if(i===4)delete answers[5]
 if(i===4||i===5)chosen.clear()
 lastInline=null
 editingAnswer=null
 redrawInline()
}
function toggleQuestions(){
 questionsHidden=!questionsHidden
 draw()
 if(questionsHidden)$('#resumeQuestions')?.focus({preventScroll:true})
 else focusInline()
}
function nextFilter(rows,inProgress=false){
 const keys=[2,3,'cdk','pik','advancedRx','er','enhertu','fulv','chemoBefore','cps','brca','pdl','gene','tp','herLow','priorRT','trop','kat','cdk2','lineM','progressAI','plannedICI',1,0]
 const available=new Set(rows.flatMap(s=>tests(s).map(([i])=>i)))
 const editing=editingAnswer!==null
 const next=editingAnswer??keys.map(key=>typeof key==='number'?key:questionIndex.get(key)).find(i=>available.has(i)&&!(i in answers))
 const undo=lastInline&&lastInline.category===category&&answers[lastInline.i]===lastInline.value?
  '<button class="undoFilter" aria-label="Undo last answer" onclick="undoInline()">Undo</button>':''
 if(next===undefined)return undo?`<div class="filterNext filterDone" tabindex="-1">${rows.length?'Results updated.':'Try changing a filter.'} ${undo}</div>`:''
 if(!editing&&questionsHidden)return '<button id="resumeQuestions" class="help" aria-expanded="false" onclick="toggleQuestions()"><span>Narrow results with questions</span><span aria-hidden=true>›</span></button>'
 const [question,options]=quiz[next]
 const choice=(label,v)=>{
  const n=next===5?matching(distances[v]??Infinity).length:previewCount(next,v)
  return `<button type="button" class="inlineChoice" aria-pressed="${answers[next]===v}" onclick="answerInline(${next},${v})"><span>${esc(next===2?label.replace('HER2-','').replace(/^./,c=>c.toUpperCase()):label)}</span><small>${trialTotal(n)}</small></button>`
 }
 const postcode=next===4
 const inputValue=postcode?originCode():answers[0]>=0?answers[0]:''
 const form=next===0||postcode?`<form class="inlineAge" onsubmit="event.preventDefault();applyNumber(this.elements.entry,${next})">
 <input name="entry" value="${esc(inputValue)}" inputmode="numeric" required ${postcode?'aria-label="Postcode" autocomplete="postal-code" pattern="[0-9]{4}" maxlength="4" placeholder="Postcode"':'aria-label="Age in years" type="number" min="0" max="120" step="1" placeholder="Age in years"'} oninput="numberPreview(this,${next})">
 <button class="inlineChoice">Apply ${postcode?'postcode':'age'} <small aria-live="polite" ${inputValue===''?'hidden':''}>${trialTotal(rows.length)}</small></button></form>`:''
 return `<section class="filterNext" aria-labelledby="inlineQuestion">
 <div class="filterLabel"><span>${editing?(next in answers?'Change your answer':'Filter by location'):'Optional'}</span>${editing?`<button class="undoFilter" onclick="editInline(${next})">Cancel</button>`:`${undo}<button class="undoFilter ${inProgress?'finishQuestions':''}" onclick="toggleQuestions()">${inProgress?"Show results":"Hide questions"}</button>`}</div>
 <h2 id="inlineQuestion" tabindex="-1">${medicalText(question)}</h2>
 <div class="inlineOptions${next===2||next===3?' shortOptions':''}">
 ${form||options.map(choice).join('')}
 ${next===4||next===5?'':choice('I’m not sure',-1)}</div>
 ${next===0||next===4||next===5?'':`<details class="answerHelp"><summary>Help with this question</summary>${questionGuide(next)}</details>`}
 </section>`
}
function numberPreview(input,i){
 input.setCustomValidity('')
 const count=input.form.querySelector('small')
 if(i===4&&input.validity.valid&&!postalPoints[input.value])input.setCustomValidity('Enter a recognised Australian postcode.')
 count.hidden=!input.validity.valid
 count.textContent=count.hidden?'':trialTotal(i===4?matching(radius(),answers,input.value).length:previewCount(0,input.valueAsNumber))
}
function applyNumber(input,i){
 numberPreview(input,i)
 if(input.reportValidity())answerInline(i,i===4?input.value:input.valueAsNumber)
}
function answerInline(i,value){
 if(i in answers&&editingAnswer!==i)return
 if(i===4||i===5)chosen.clear()
 const sequence=editingAnswer===null&&i!==4&&i!==5
 lastInline={i,value,category,previous:answers[i]}
 answers[i]=value
 if(i===4)sortBy='near'
 editingAnswer=i===4&&!(5 in answers)?5:null
 // Questions, filters and every card must reflect the same answer snapshot.
 redrawInline(sequence)
}
function undoInline(){
 if(!lastInline)return
 const {i,previous}=lastInline
 if(previous===undefined)delete answers[i]
 else answers[i]=previous
 if(i===4||i===5)chosen.clear()
 lastInline=null
 editingAnswer=null
 redrawInline()
}
function redrawInline(inProgress=false){
 persist()
 limit=9
 draw(inProgress)
 focusInline()
}
function focusInline(){
 const heading=$('#inlineQuestion')||(!$('.trial')&&$('.moreOptions'))||$('.filterDone')||$('#resumeQuestions')||$('#resultTotal')
 heading.focus({preventScroll:true})
 const box=heading.getBoundingClientRect()
 if(box.top<0||box.bottom>innerHeight-80)heading.scrollIntoView({block:'start'})
}
function draw(inProgress=false){
 if(mode==='list'&&modal.open&&modal.querySelector('.answerChoice'))return
 updateSaved()
 if(mode==='home')return refreshHome()
 refreshOptions()
 updateDistances()
 if(mode!=='list')return
 if(modal.open&&$('.filterPanel'))filterPanel()
 if(book){dashboard();return}

 if(!originCode()&&sortBy==='near')sortBy='verified'
 const p=pool(),rows=filtered()
 const title=$('.categoryHeading h1')
 if(title.textContent!==choices[category]){
  title.textContent=choices[category]
  $('.categoryHeading .vistaArt').innerHTML=categoryArt()
 }
 const other=choices[1-category]
 $('#switchCategory').textContent='See '+other.toLowerCase()+(ready?' ('+p.filter(s=>s.type===other).length+')':'')
  $('#resultSort').value=sortBy
 if(listLayout)limit=Math.max(9,limit)
 $('#viewSwitch').innerHTML=layoutButton()
 $('#resultTotal').textContent=ready?rows.length+(rows.length===1?' study':' studies'):'Loading…'
 const watchButton=$('#saveSearch')
 watchButton.disabled=checking||!ready
 watchButton.textContent=watches().some(w=>JSON.stringify(w.query)===JSON.stringify(currentQuery()))?'Search saved →':'Get alerts'
 $('#near').hidden=!!originCode()&&answers[5]>=0
 $('#near').innerHTML=icon('pin',16)+(originCode()?'Set travel distance':'Add postcode')
 $('#activeScope').textContent=[siteFilter,locationFilter,limOnly?'Verified locations':'',accessOnly?'Remote or local visits':''].filter(Boolean).join(' · ')
 $('#activeScope').hidden=!$('#activeScope').textContent
 const source=$('#source')
 source.parentElement.dataset.state=checking||!statusText?'loading':live?'live':'offline'
 source.replaceChildren()
 for(const part of [statusText||'Checking ClinicalTrials.gov…',anzFeed?'ANZCTR snapshot '+date(anzFeed.asOf):'ANZCTR unavailable']){
  if(source.childNodes.length)source.append(' · ')
  const label=part.match(/^(ANZCTR snapshot|ClinicalTrials.gov checked) (.+)$/)
  const node=document.createElement('span')
  node.textContent=label?label[1]:part
  source.append(node)
  if(label)source.append(' '+label[2])
 }
 const count=$('#studyCount')
 if(count)count.textContent=countText()
 updateHint()
 $('#appliedFilters').innerHTML=answerPills()+(rows.length||editingAnswer!==null?nextFilter(rows,inProgress===true):'')
 $('#hits').innerHTML=`<div class="sr" role="status">${countText()}</div>
 ${rows.length?`<h2 class="sr">Study results</h2><div class="${listLayout?'studyList':'cards'}">${renderCards(rows.slice(0,limit))}</div>`:ready?'':checking?'Loading studies…':'Unable to load studies.'}
 ${rows.length>limit?`<button class="pill more" onclick="showMore()">Show ${Math.min(9,rows.length-limit)} more · ${rows.length-limit} left ↓</button>`:ready?moreOptions(rows,p):''}
 ${hiddenByAnswers()}
`
 if(ready) countFinderResults()
}
function countFinderResults(){
 if(mode==='list' && !book && !modal.open && place().page==='trials' && ready){evaCount('f');evaJourney('list')}
}
function heart(id){return icon('heart',20,saved.has(id)?'#f48ca4':'none')}
// Count fixed milestones once per tab visit. No route, trial, identity or answer is sent.
function evaJourney(event) {
 try {
  if(location.origin!=='https://evahealth.com.au'||self!==top||navigator.webdriver||
     navigator.globalPrivacyControl||navigator.doNotTrack==='1'||window.doNotTrack==='1')return
  const key='eva.ux.1',now=Date.now()
  const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Australia/Sydney'}).format(now)
  let visit=JSON.parse(sessionStorage.getItem(key)||'null')
  if(!visit||visit.day!==day||visit.until<=now)visit={day,device:innerWidth<=760?'m':'d',flags:''}
  const codes={list:'l',view:'v',save:'s',card:'a',open:'o',options:'c',click:'k',status:'t',accepted:'f',registry:'p'}
  if(!Object.hasOwn(codes,event))return
  const seen=x=>visit.flags.includes(x)
  let batch=codes[event]
  if(event==='view'&&seen('l'))batch+='w'
  if(event==='card')batch+='s'
  if(seen('v'))batch+=({save:'r',card:'r',open:'e',click:'i',status:'h'})[event]||''
  batch=[...batch].filter(x=>!seen(x)).join('')
  visit.flags+=batch
  visit.until=now+1800000
  sessionStorage.setItem(key,JSON.stringify(visit))
  for(const code of batch)fetch('https://eva-visit-counts.khalaresearch.chatgpt.site/ux',{
   method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',
   cache:'no-store',keepalive:true,priority:'low',body:visit.device+code
  }).catch(()=>{})
 }catch{ /* Measurement must never interrupt the patient journey. */ }
}
document.addEventListener('click',event=>{
 if(!event.isTrusted)return
 if(event.target.closest?.('#info a[href^="mailto:"],#info a[href^="tel:"]'))evaJourney('click')
 else if(event.target.closest?.('dialog [data-registry-contact] a'))evaJourney('registry')
},true)

function toggle(id,undo=false){
 if(saved.has(id))saved.delete(id)
 else{
  const study=findStudy(id)
  const shown=study&&mode==='list'&&visibleSite(study)
  if(shown&&!fixedSites.has(id))chosen.set(id,shown)
  saved.add(id)
 }
 let stored=true
 try{localStorage.setItem(savedKey,JSON.stringify([...saved]))}catch{stored=false;toast('Storage unavailable. Saved for this page only.')}
 updateSaved()
 if(mode!=='list')refreshSave()
 else if(book)draw()
 else{
  const btn=document.querySelector('[data-study="'+id+'"] .saveAction')
  if(btn){btn.setAttribute('aria-pressed',String(saved.has(id)));btn.innerHTML=heart(id)+(saved.has(id)?' Saved':' Save')}
 }
 if(!stored)return
 if(!undo&&saved.has(id))evaJourney(mode==='list'&&!book?'card':'save')
 toast(saved.has(id)?'Added to the list for your oncologist':'Removed from My trials')
 if(!undo&&!modal.open){
  const on=saved.has(id),action=document.createElement('button')
  action.textContent=on?'View saved':'Undo'
  action.onclick=()=>{if(on)shortlist();else if(!saved.has(id))toggle(id,true)}
  $('#toast').append(' ',action)
  clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',7000)
 }
}
const sharedFields=['Age','Breast cancer stage','HER2 status','Hormone receptors','Postcode','Travel distance']

const answerName=i=>i===4&&answers[i]===-1?'Skipped':answers[i]===-1?'I’m not sure':i===4?answers[i]:i===0?answers[i]+' years':quiz[i][1][answers[i]]
let quizDirty=false
function countText(){
 if(!ready)return 'Loading studies…'
 const n=filtered().length
 return n+(n===1?' study':' studies')+' to explore so far.'
}
function updateHint(){
 const btn=$('#refine')
 if(!btn)return
 const n=Number(!!siteFilter)+Number(!!locationFilter)+Number(limOnly)+Number(accessOnly)+pillIndices().filter(i=>answers[i]!==-1).length
 const complete=n>0
 btn.querySelector('span').textContent=complete?'Filters ('+n+')':'Add filters'
 if(!hinted&&!modal.open&&!complete&&ready){hinted=true;btn.classList.add('prompt')}
}
modal.addEventListener('close',updateHint)
// Closing the quiz leaves the trials list, so the address follows.
modal.addEventListener('close',()=>{if(!modal.open&&place().page==='quiz')history.replaceState(null,'',pageOf.trials);countFinderResults()})
// Answers are shared immediately. Defer only the visual refresh until the dialog closes.
function finishCardChecks(id,changes){
 const study=findStudy(id)
 const keys=Object.keys(changes)
 if(mode!=='list'||modal.open)return
 if(keys.some(k=>answers[k]!==changes[k]))return draw()
 if(!study||keys.some(k=>!tests(study).some(row=>row[0]===Number(k))))return draw()
 const cards=()=>Array.from(document.querySelectorAll('#hits [data-study]'))
 const original=cards().find(el=>el.dataset.study===id)
 const anchor=el=>el?.querySelector('.scorePanel,.cardCheck,.fit,.cardBottom')
 const y=anchor(original)?.getBoundingClientRect().top
 const index=cards().indexOf(original)
 lastInline=changes
 editingAnswer=null
 draw()
 const list=cards(),same=list.find(el=>el.dataset.study===id)
 const target=same||list[Math.min(index,list.length-1)]
 const panel=anchor(target)
 if(panel&&y!=null){
  // Keep the refreshed score and next action above the Undo notice.
  const height=panel.closest('.fit')?.offsetHeight||panel.offsetHeight
  const desired=Math.max(20,Math.min(y,innerHeight-height-120))
  window.scrollBy({top:panel.getBoundingClientRect().top-desired,behavior:'instant'})
 }else if(!panel)$('#hits').scrollIntoView({block:'start'})
 const focus=target?.querySelector('.cardCheck,.cardBottom .primary')||$('#resultTotal')
 focus?.focus({preventScroll:true})
 const {matches,rows,failed}=checkResults(study)
 const message=failed.length?(same?'This study is still saved. Check the requirement with the study team.':'Your answer moved this study out of the results.'):
  keys.every(k=>changes[k]===-1)?'Marked as unsure. No studies ruled out.':
  `${matches.length} of ${rows.length} checks met. Matches updated across studies.`
 clearTimeout(timer)
 const note=$('#toast'),undo=document.createElement('button')
 undo.textContent='Undo'
 note.replaceChildren(message,' ',undo)
 undo.onclick=()=>{
  if(lastInline!==changes||keys.some(k=>answers[k]!==changes[k]))return toast('Review your current answers to make changes.')
  // Next check only adds unanswered fields, so Undo leaves earlier answers intact.
  for(const k of keys)delete answers[k]
  lastInline=null;persist()
  if(mode==='list')draw()
  else if(findStudy(focused))updateCheck(findStudy(focused))
  const restored=cards().find(el=>el.dataset.study===id)?.querySelector('.cardCheck')
  restored?.focus({preventScroll:true})
  restored?.scrollIntoView({block:'center'})
  toast('Answers restored.')
 }
 timer=setTimeout(()=>note.replaceChildren(),8000)
}
function refine(id='',i=null,fromCard=false,changes={}){
 const t=all.find(s=>s.id===id),steps=t?tests(t).map(x=>x[0]):originCode()||!(4 in answers)?[4,5,0,1,2,3]:[4,0,1,2,3]
 if(fromCard){
  if(!t||bad(t))return modal.close()
  i=steps.find(k=>!(k in answers))
  if(i===undefined)return modal.close()
 }
 if(book&&!id)browse()
 if(!t&&i!==null&&i<4&&!(4 in answers)){answers[4]=-1;steps.splice(1,1)}
 if(i===null)i=steps.find(k=>!(k in answers)&&(t||k>3||!ready||filtered().some(s=>tests(s).some(r=>r[0]===k))))
 if(i===undefined&&!t&&modal.open&&$('#ageAnswer, .answerChoice')){modal.close();return}
 if(i===undefined){review(id);return}
 if(i===4)return locationPrompt()
 if(i===5)return travelPrompt(true)
 const [q,opts]=quiz[i]
 const item=t&&tests(t).find(row=>row[0]===i)
 const answered=steps.filter(k=>k in answers).length
 const remaining=steps.filter(k=>k!==i&&!(k in answers))
 const header=t?`<div class="studyProgress">
 <div><span class="kicker">Study check</span><span id="answeredLabel">${answered} of ${steps.length} answered</span></div>
 <progress aria-label="Questions answered" value="${answered}" max="${steps.length}"></progress></div>`:
 `<div class="kicker">${i>5?'Edit answer':'Optional'}</div>`
 const choice=(label,value)=>`<button class="option answerChoice" onclick="pick(${value})"><span>${esc(label)}</span>${t?'':`<span class="answerTotal" data-question="${i}" data-answer="${value}"></span>`}${icon(answers[i]===value?'check':'next')}</button>`
 popup(`${header}<h2 ${t?'aria-describedby="answeredLabel"':''}>${medicalText(q)}</h2>
 ${!t&&i===0?'<p class="introNote">Skip anything you’re unsure about.</p>':''}
 ${item?studyGuide(i,item):`<details class="quizGuide"><summary>Help with this question</summary>${questionGuide(i)}</details>`}
 ${i===0?`<form class="short row ageForm"><input id="ageAnswer" type="number" step="1" min="0" max="120" inputmode="numeric" required placeholder="Age in years" aria-label="Age in years" value="${answers[0]>=0?answers[0]:''}"><button class="primary">${fromCard&&!remaining.length?'Show results':'Continue'} ${t?'':'<span class="answerTotal" id="ageCount" aria-live="polite"></span>'} →</button></form>`:opts.map(choice).join('')}
 ${choice('I’m not sure',-1)}
 <p class="feedback">${fromCard?'Your answer updates all studies.':t?'Only the study team can say if you can join.':'<span id="studyCount">'+countText()+'</span>'}</p>
 <div class="row"><button class="help" onclick="modal.close()">${fromCard?'Show results':t?'Back to study':Object.keys(answers).length?'Show results':'Skip to trials'}</button>${fromCard?'':`<button class="help" onclick="review('${id}')">Review answers</button>`}</div>
 ${t?`<div class="studyCriteria">${official(id,'Read the full study rules','#eligibility')}</div>`:''}`)
 if(!t){
  if(i===0)$('#ageAnswer').oninput=refreshOptions
  refreshOptions()
 }
 window.pick=v=>{
 if(fromCard){
  if(i in answers)return refine(id,null,true,changes)
  if(!Object.keys(changes).length){
   modal.addEventListener('close',()=>finishCardChecks(id,changes),{once:true})
  }
  changes[i]=answers[i]=v
  lastInline=null
  editingAnswer=null
  persist()
  return refine(id,null,true,changes)
 }
 answers[i]=v;lastInline=null;persist();limit=9
 const current=id&&findStudy(id)
 if(current)updateCheck(current)
 else{
  if(!quizDirty)modal.addEventListener('close',()=>{
   quizDirty=false
   if(mode==='list')draw()
  },{once:true})
  quizDirty=true
 }
 if(current&&(bad(current)||tests(current).every(([k])=>k in answers))){
  modal.close()
  const result=$('#check')
  result.tabIndex=-1
  result.focus({preventScroll:true})
  result.scrollIntoView({block:'start'})
  return
 }
 if((!t&&i>5)||steps.every(k=>k in answers)){modal.close();return}
 refine(id)}
 if(i===0)modal.querySelector('form').onsubmit=e=>{e.preventDefault();window.pick(+e.target.querySelector('input').value)}
}
function review(id=''){
 const ids=id?tests(findStudy(id)).map(t=>t[0]):[4,5,0,1,2,3,...Object.keys(answers).map(Number).filter(i=>i>5)]
 const row=i=>{
  const has=i in answers&&!(i===4&&!originCode())
  const label=sharedFields[i]||quiz[i][0]
  const action=!id&&i>5&&i<11?'extra('+i+')':"refine('"+id+"',"+i+")"
  return `<button class="reviewRow" onclick="${action}" title="${esc(quiz[i][0])}">
   <span>${esc(label)}</span><strong>${has?esc(answerName(i)):''}</strong><span class="reviewAction">${has?'Edit':'Add'}</span></button>`
 }
 const group=(title,keys)=>keys.length?`<section class="reviewGroup"><h3>${title}</h3>${keys.map(row).join('')}</section>`:''
 const filled=ids.filter(i=>i in answers&&(i!==4||originCode())&&answers[i]!==-1)
 const pending=ids.filter(i=>!(i in answers)||(i===4&&!originCode()))
 const unsure=ids.filter(i=>i!==4&&answers[i]===-1)
 popup(`<h2>Your answers</h2><div class="reviewBody">
 ${group('Location',filled.filter(i=>i===4||i===5))}
 ${group('About you',filled.filter(i=>i<4))}
 ${group('Tests and treatment',filled.filter(i=>i>5))}
 ${group('Unsure',unsure)}
 ${unsure.length?'<p>These answers won’t rule out studies.</p>':''}
 ${group('Still to answer',pending)}
 ${memoryBox()}
 <button class="pill" id="forget">Clear answers for all studies</button></div>`)
 $('#forget').onclick=()=>{if(!confirm('Clear all your answers? Saved trials will stay.'))return;lastInline=null;answers={};chosen.clear();persist();modal.close();if(id)openTrial(id);else showList()}
}
function back(){
 const id=mode==='detail'?focused:null
 showList()
 scrollTo(0,scrollAt)
 const title=id&&document.querySelector('[data-study="'+id+'"] .openTitle')
 if(!title)return
 title.focus({preventScroll:true})
 // History can restore scroll after popstate. Keep a visible title in place.
 requestAnimationFrame(()=>{
  if(document.activeElement!==title)return
  const rect=title.getBoundingClientRect()
  if(rect.top<0||rect.bottom>innerHeight)title.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
 })
}
function contactLinks(id,site,person,message){
 const email=person.email||''
 const phone=/\bu\.?s\.?(?:a\.?)?\s*only\b/i.test(person.phone||'')?'':String(person.phone||'')
 const dial=phone.replace(/[^+0-9]/g,'').replace(/^\+?610?(?=[23478]\d{8}$)/,'+61')
 const subject=encodeURIComponent(id+' — '+siteLabel(site))
 const mail=/^[\w.+-]+@[\w.-]+$/.test(email)?`<a href="mailto:${esc(email)}?subject=${esc(subject)}&amp;body=${esc(encodeURIComponent(message))}"><span>Draft email</span> · ${esc(email)}</a><button type="button" class="help copyAddress">Copy email address</button>`:''
 const number=/^(?:\+\d{7,15}|0[23478]\d{8}|1800\d{6}|13\d{4})$/.test(dial)?`<a href="tel:${dial}">Call ${esc(phone)}</a>`:esc(phone)
 const tel=number+(phone&&person.phoneExt?' ext. '+esc(person.phoneExt):'')
 return mail||tel?`<div class="flex">${mail} ${tel}</div>`:''
}
async function contacts(id,message=''){
 const site=selected(findStudy(id)),info=$('#info')
 const fallback='No direct contact found. Ask your treating team about a referral and quote '+id+'.'
 // The registry has no open contact for these, so give the hospital's own number.
 if(site.local?.screening){
  info.innerHTML='<div class="site"><b>Canopy Clinical Research</b><p>Ask the oncology team about screening and where visits take place.</p><a href="'+esc(site.local.url)+'" target="_blank" rel="noopener noreferrer">Contact Canopy about EIK1003 ↗</a></div>'
  return
 }
 const phone=site.local?.phone
 if(phone){
  info.innerHTML=`<div class="site"><b>${esc(siteLabel(site))}</b><p><a href="tel:${phone.replaceAll(' ','')}"><span>Call reception</span> ${esc(phone)}</a></p><p>Ask reception for the research team.</p></div>`
  evaJourney('options')
  return
 }
 const alias=anzRecord(id)
 if(alias){
  info.innerHTML=`<p>Open the ANZCTR record and look under Contacts.</p>${registryContact(alias)}`
  return
 }
 info.textContent='Checking study contacts…'
 const block=(label,people)=>(people||[]).filter(x=>!x.role||x.role==='CONTACT').map(x=>{
  const links=contactLinks(id,site,x,message)
  return links?`<div class="site"><b>${label}</b>${links}</div>`:''
 }).join('')
 try{
  const result=await fetch('https://clinicaltrials.gov/api/v2/studies/'+id,{signal:AbortSignal.timeout(5000),credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})
  if(!result.ok)throw Error()
  const p=(await result.json()).protocolSection
  if(!info.isConnected||!modal.open)return
  if(!study(p)||p.identificationModule.nctId!==id){
   all=all.filter(s=>s.id!==id)
   if(focused===id){back();popup('<h2>Availability changed</h2><p>This study no longer lists a recruiting Australian site. Check with your treating team.</p>')}
   return
  }
  const c=p.contactsLocationsModule
  const local=c.locations.find(l=>l.country==='Australia'&&l.status==='RECRUITING'&&l.facility===site.name&&l.city===site.city&&(l.zip||'')===(site.zip||''))
  const direct=block('Local study team',local?.contacts)
  const central=block('Central study team',c.centralContacts)
  info.innerHTML=(local?'':'<p>This site could not be confirmed. Ask the central team before travelling.</p>')+(direct+central||fallback)
 }catch{
  // Only use the published directory for a failed lookup, never for a closed site.
  if(!info.isConnected||!modal.open)return
  try{
   const directory=await retrieve('./contacts.json')
   if(!info.isConnected||!modal.open)return
   const entry=directory[id+encodeURIComponent(JSON.stringify([site.name,site.city,site.zip||'']))]
   const links=entry&&block(entry.local?'Local study team':'Central study team',[entry])
   info.innerHTML=links?'<p>Directory contact. We couldn’t check it live. Confirm the study ID before sharing personal details.</p>'+links:fallback
  }catch{info.textContent=fallback}
 }
 if(info.querySelector('a[href^="mailto:"],a[href^="tel:"]')){
  evaJourney('options')
  info.onclick=async e=>{
   const btn=e.target.closest('.copyAddress')
   if(btn){
    const address=btn.previousElementSibling.getAttribute('href').slice(7).split('?')[0]
    try{await navigator.clipboard.writeText(address);btn.textContent='Email address copied'}
    catch{const field=Object.assign(document.createElement('input'),{readOnly:true,value:address,ariaLabel:'Email'});btn.replaceWith(field);field.focus();field.select()}
    return
   }
   if(!e.target.closest('a'))return
   const plan=document.querySelector('#studySites .contactPlan')
   if(plan)plan.open=true
  }
 }
}
const registryCache='eva.public.au.v1'
function readSnapshot(fallback){
 try{
  const cached=JSON.parse(localStorage.getItem(registryCache))
  if(cached&&Array.isArray(cached.studies)&&cached.studies.every(s=>/^NCT\d{8}$/.test(s.id)&&typeof s.criteria==="string"&&Array.isArray(s.sites)&&!("tests" in s))&&/^\d{4}-\d\d-\d\d$/.test(cached.asOf)&&cached.asOf>=fallback.asOf)return cached
 }catch{}
 return fallback
}
function showSnapshot(fallback){
 const snap=readSnapshot(fallback)
 try{all=prepare(snap.studies);stamp=snap.asOf}
 catch(err){
  if(snap===fallback)throw err
  all=prepare(fallback.studies);stamp=fallback.asOf
 }
 ready=true
 const named=!book&&namedStudy()
 if(named)category=choices.indexOf(named.type)
 statusText='Saved data from '+date(stamp)+' · Checking for updates…'
}
let checking=false
function openLinkedTrial(id){
  // A forum referral should go back to the original page in one step.
  let source=history.state?.forumSource, regionCode=history.state?.forumRegion
  if(new URLSearchParams(location.search).get('from')==='community'){
   try{
    const entry=JSON.parse(sessionStorage.getItem('eva.study.entry'))
    sessionStorage.removeItem('eva.study.entry')
    if(entry?.[0]===id && Date.now()-entry[1]<60000){
     source=entry[2]?'conversation':'category'
     regionCode=entry[3]
    }
   }catch{}
  }
  if(source){
   history.replaceState({study:id,forumSource:source,forumRegion:regionCode},'',trialUrl(id))
   mode='detail';focused=id
  }else history.replaceState(null,'',pageOf.trials)
  openTrial(id)
 }
async function load(){
 if(checking)return
 checking=true
 const incoming=await readANZ()
 anzFeedReady=!!incoming
 anzFeed=incoming||anzFeed
 if(!ready){
  const seed=window.evaSnapshot
  try{
   if(seed){
    const data=seed
    reviews=data.reviews
    showSnapshot(data.snapshot)
    delete window.evaSnapshot
   }else{
    const [editorial,snap]=await Promise.all([retrieve('./review.json').catch(()=>({})),retrieve('./au.json')])
    reviews=editorial
    showSnapshot(snap)
   }
  }catch{statusText='Checking ClinicalTrials.gov…'}
 }
 draw()
 // The quiz can open before the studies load. Fill in its counts once they arrive.
 if(ready&&modal.open){
  const count=$('#studyCount')
  if(count)count.textContent=countText()
  refreshOptions()
 }
 const requested=place().id
 const linked=anzFeed?.held.find(a=>a.id===requested&&a.reason==='cross-registration')?.match||siteAlias(requested)||requested
 if(mode==='list'&&findStudy(linked)){category=choices.indexOf(findStudy(linked).type);openLinkedTrial(linked)}
 // Give the cached results a paint before any registry traffic or parsing.
 if(ready&&!document.hidden)await new Promise(resolve=>{
  const timeout=setTimeout(resolve,350)
  requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(timeout);resolve()}))
 })
 if(ready)performance.mark('eva-cached-results')
 const [rows,feed]=await Promise.all([refreshRegistry().catch(()=>null),loadEvidence()])
 reviewFeedReady=Array.isArray(feed)
 if(reviewFeedReady){
  siteEvidence=feed
  if(!rows)for(const study of all)applySiteSources(study)
 }
 if(modal.open&&modal.querySelector('.answerChoice'))await new Promise(resolve=>modal.addEventListener('close',resolve,{once:true}))
 if(!rows&&ready){
  all=prepare(all.filter(s=>!isANZ(s.id)))
 }
 checking=false;live=false
 if(rows){
  // Serialise before prepare adds UI data, functions and local site overrides.
  const asOf=new Date().toISOString().slice(0,10)
  const payload=JSON.stringify({asOf,studies:rows})
  try{
   all=prepare(rows);ready=live=true;stamp=asOf
   try{localStorage.setItem(registryCache,payload)}catch{}
  }catch{}
 }
 // Even the snapshot fallback rebuilds site objects. Preserve exact site identity.
 {
 for(const [id,l] of chosen){
 const current=findStudy(id)?.sites.find(x=>x.name===l.name&&x.city===l.city&&x.zip===l.zip)
 if(current){
  if(fixedSites.get(id)===l)fixedSites.set(id,current)
  chosen.set(id,current)
 }else{chosen.delete(id);fixedSites.delete(id)}
 }
 }
 statusText=live?'ClinicalTrials.gov checked '+new Date().toLocaleDateString('en-AU'):ready?'ClinicalTrials.gov snapshot · '+date(stamp):'Registry unavailable'
 if(mode==='list'&&$('#appliedFilters .filterNext .finishQuestions'))return
 if(mode==='detail'&&!all.some(s=>s.id===focused)){back();popup('<h2>Study no longer in this search</h2>')}
 else if(mode==='list'||mode==='home')draw();else if(focused){const y=scrollY;openTrial(focused,true);scrollTo(0,y)}
 if(!ready&&$('#hits'))$('#hits').innerHTML='<p>Couldn’t load studies. <button class="help" onclick="load()">Retry</button> or <a href="https://clinicaltrials.gov/search?cond=Breast%20Cancer&country=AU">search the registry</a>.</p>'
}
function unavailableStudy(id){
 history.replaceState(null,'',pageOf.trials)
 book=false;showList()
 popup(`<h2>This trial isn’t in Eva’s current list</h2><p>Check the study record for locations and recruitment updates.</p>${official(id,'View '+id+' on '+(isANZ(id)?'ANZCTR':'ClinicalTrials.gov'))}<button class="primary" onclick="modal.close()">Browse other trials</button>`)
}
window.onpopstate=()=>{
 if(modal.open)modal.close()
 if(onHomeRoute()){
  const returning=mode==='detail'&&history.state?.homeScroll!=null
  const card=returning&&history.state.fromCard&&focused
  homePage(false)
  scrollTo(0,returning?history.state.homeScroll:0)
  // Restore only a featured link that survived the refresh, never a sponsor dialog.
  if(card)homeEl('cards').querySelector(`a[data-trial="${card}"]`)?.focus({preventScroll:true})
  return
 }
 const here=place(),id=history.state?.study||here.id
 if(studyId.test(id)){
  if(findStudy(id)){book=!!history.state?.book;mode='detail';openTrial(id)}
  else if(!checking)unavailableStudy(id)
  return
 }
 book=dashboardTabs.includes(here.page)
 if(book)section=here.page
 if(here.page==='quiz')history.replaceState(null,'',pageOf.trials)
 back()
}
quiz.push(...followUps);sharedFields.push('Breast surgery','Current hormone treatment','PIK3CA change','Recurrence','Prior chemotherapy')
registerQuestions()
restoreProfile()
if(originCode())sortBy='near'
book=dashboardTabs.includes(opened.page);if(book)section=opened.page
if(opened.page==='home')homePage(false)
else{
 if(opened.page!=='trial')history.replaceState(null,'',pageOf[opened.page]+(limOnly?'?only=verified':''))
 showList(true)
}
load().then(()=>{
 const requested=place().id
 const id=anzFeed?.held.find(a=>a.id===requested&&a.reason==='cross-registration')?.match||siteAlias(requested)||requested
 if(mode!=='list'||!id)return
 if(findStudy(id))openLinkedTrial(id)
 else unavailableStudy(id)
})


// The header's quiz link opens the questions in place instead of reloading.
$('.quizCta').addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 startQuiz()
})
// Links from guides and directories enter the same homepage controls.
if(mode==='home' && ['#teletrials','#how','#questions'].includes(location.hash)){
 const action=location.hash.slice(1)
 history.replaceState(null,'','/')
 requestAnimationFrame(()=>jumpHome(action))
}
if(opened.page==='quiz')startQuiz()

// Keep session-only answers when returning from Profile via the main navigation.
$('.finderNav a[href="/trials.html"]').addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 browse()
})
