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
const url=id=>'https://clinicaltrials.gov/study/'+id
const official=(id,label='View registry record',anchor='')=>`<a href="${url(id)+anchor}" rel="noopener noreferrer" target="_blank">${label}</a>`
const choices=['New treatments','General research'],savedKey='eva.registry.bookmarks.1',saved=new Set(),checked=new Set()
try{for(const k of JSON.parse(localStorage.getItem(savedKey)||'[]'))if(/^NCT\d{8}$/.test(k))saved.add(k)}catch{}
const quiz=[
 ['How old are you?',[], 'Studies often set age limits. Enter your age in whole years, or choose “I’m not sure”.'],
 ['How has your care team described your breast cancer?',['DCIS (stage 0)','Early invasive','Locally advanced','Metastatic (stage 4)'],'Some studies require cancer that has spread, while others are for early disease. Use your current diagnosis. If these words don’t fit, choose “I’m not sure”.'],
 ['What is your HER2 status?',['HER2-positive','HER2-negative'],'Some treatments depend on your HER2 result.'],
 ['What is your hormone receptor status?',['Positive (ER+ or PR+)','Negative (ER− and PR−)'],'Some studies test medicines that target oestrogen or progesterone receptors.'],
 ['Where are you based?',[], 'Your postcode helps us show the nearest trials first.'],
 ['How far are you willing to travel?',['10 km','25 km','50 km','100 km','Anywhere in Australia'],'Distances are straight-line estimates from your postcode. Actual travel may be longer.']
]
let all=[],reviews={},locationFilter='',term='',category=0,limit=innerWidth<700?3:9,answers={},book=false,mode='list',stamp='',ready=false,statusText='',live=false,scrollAt=0,seen=0,token=0,focused='',timer
const date=s=>s?new Date(s+'T00:00:00Z').toLocaleDateString('en-AU',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'Not stated'
function updateSaved(){
 $('#saved').setAttribute('aria-current',book&&mode==='list'?'page':'false')
 $('.insideNav').setAttribute('aria-current',!book&&mode==='list'?'page':'false')
 $('#saved').innerHTML=icon('heart',17,saved.size?'#fda6ba':'none')+' My trials'+(demoRows().some(r=>r.patientUnread||r.changed)?' •':saved.size?' ('+saved.size+')':'')}
function toast(s){clearTimeout(timer);$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').textContent='',3500)}
function popup(html){modal.innerHTML='<button aria-label="Close" class="close" onclick="modal.close()">'+icon('close')+'</button>'+html;if(!modal.open)modal.showModal();modal.scrollTop=0;const heading=modal.querySelector('h2');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}}
function about(){popup(`<h2>About this finder</h2><p>Eva checks <a href="${apiURL}" target="_blank" rel="noreferrer">ClinicalTrials.gov</a> when you open this page. The same Australia-wide search runs for everyone. The registry is maintained by the US National Library of Medicine. Study sponsors provide the records.</p><p>We include studies that list a breast-related condition, overall recruiting status and a recruiting Australian location. Studies covering several cancers may have different openings at each hospital. Confirm the breast cancer group directly with the team.</p>
 <p>A green verification tick means the trial ID was also listed on <a href="${limDirectory}" target="_blank" rel="noreferrer">Professor Lim’s trials page</a> on 21 Dec 2026. An unverified study has no matching ID on that page. The ticks describe listing sources only. The team must confirm openings and eligibility.</p><p>Eva summarises studies in plain language and keeps the original wording in each overview. Eva groups studies by purpose and checks published age ranges. Individual studies can also check stage, tumour tests, past treatments and selected exclusions. An unanswered question stays open. Changes to those records disable these extra filters pending review. Clinical staff have not validated this tool. It cannot determine eligibility.</p>
 <p>New treatments covers studies testing a new cancer therapy or combination for breast cancer. General research includes scans, supportive care, comparisons of existing treatments, dose or schedule changes and listings awaiting review. Verified studies appear first by default. Distances are straight-line estimates using postcode and suburb coordinates derived from <a href="https://download.geonames.org/export/zip/" target="_blank" rel="noreferrer">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>) and ClinicalTrials.gov. Otherwise we order by breast cancer relevance and site coverage.</p>
 <p>Quiz answers stay in memory unless you opt in to remembering them on this browser or register demo interest. Registration copies relevant answers, demo contact details and messages into browser storage, visible to both roles until deleted. Saved study IDs, demo nickname and preferences stay in this browser. You can remove your local profile in My trials. Contact lookup requests the selected record from ClinicalTrials.gov. No quiz answers go with that request. Don’t save on shared devices.</p><p>${esc(statusText)}</p><a href="https://clinicaltrials.gov/about-site/terms-conditions" target="_blank" rel="noopener">Registry terms of use</a>`)}
// NCT identifiers listed by Professor Lim on 21 Dec 2026. This identifies a listing only.
const limDirectory='https://therepublicus.github.io/drlim-homepage-v1/clinical-trials.html'
const limIds=new Set(['NCT07173751','NCT04947189','NCT06926920','NCT06784193'])
let limOnly=location.hash==='#verified'
function seal(verified){
 return `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8.8" stroke="currentColor" stroke-width="1.5" fill="${verified?'currentColor':'none'}"/><path d="m5.9 10.1 2.7 2.7 5.6-5.6" fill="none" stroke="${verified?'white':'currentColor'}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`
}
function listingBadge(id,onCard=false){
 const study=findStudy(id)
 const yes=onCard?cardSites(study).some(l=>verifiedSite(study,l)):verifiedSite(study,selected(study))
 const label=yes?(onCard&&study.sites.length>1?'Verified at Kinghorn':'Verified'):'Unverified'
 const note=yes?'Kinghorn Cancer Centre lists this trial on Professor Lim’s trials page. Confirm current openings and eligibility with the team.':'This hospital’s participation needs confirmation. Contact the study team to check whether this site is recruiting.'
 return `<span class="listing ${yes?'confirmed':''}"><button class="statusTick" aria-label="${label}" aria-describedby="tip-${id}" aria-expanded="false" onclick="toggleTip(this)">${seal(yes)}${label}</button>
 <span popover="manual" class="tickTip" id="tip-${id}"><strong>${label}</strong>${note}<a href="${yes?limDirectory+'#'+id:'https://clinicaltrials.gov/study/'+id}" target="_blank" rel="noreferrer">${yes?'View Kinghorn listing':'View registry listing'}</a></span></span>`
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
 if(!badge||badge.contains(e.relatedTarget))return
 dismissTips()
 badge.classList.remove('dismissed')
 revealTip(badge.querySelector('button'))
}
document.addEventListener('focusin',e=>{if(e.target.closest('.listing'))previewBadge(e);else dismissTips()})
document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')previewBadge(e)})
document.addEventListener('pointerout',e=>{
 const badge=e.target.closest('.listing')
 if(!badge||badge.contains(e.relatedTarget)||badge.matches(':focus-within')||badge.querySelector('[aria-expanded=true]'))return
 badge.querySelector('.tickTip').hidePopover?.()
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

function prepare(rows){
 const ranked=['NCT05417516','NCT07085767','NCT07527819']
 for(const s of rows){
 applySiteSources(s)
 const entry=reviews[s.id]
 const review=entry&&s.updated&&(entry.date===s.updated||entry.previousDate===s.updated)?entry:null
 // The registry purpose covers all arms. Classify the breast cancer group separately.
 if(review?.breastCancerCategory!==choices[0])s.type=choices[1]
 const topic=/triple.negative/i.test(s.title)?'triple-negative breast cancer':/HER2.positive/i.test(s.title)?'HER2-positive breast cancer':/metastatic|advanced/i.test(s.title)?'advanced cancer':'breast cancer'
 const kind=s.phase==='Observational'?'Observational study of ':s.type==='New treatments'?'Treatment study for ':'Research on '
 s.name=review?.title||kind+topic
 s.blurb=review?.desc||'The registry lists breast cancer among the conditions studied. Open the original study overview for details and ask the team which groups are open.'
 s.shortPlan=review?.card||s.blurb
 s.current=!!review
 s.checks=studyChecks(s,review)
 s.takeaways=review?.takeaways
 s.start??=review?.start
 s.rule=review?.rule||''
 s.conditionalAge=!!review?.conditionalAge
 s.focused=review?.breastOnly??s.conditions.every(c=>/breast|tnbc|dcis/i.test(c))
 s.rank=ranked.includes(s.id)?1000-ranked.indexOf(s.id):(s.focused?100:0)+s.sites.length
 s.search=[s.id,s.name,s.title,s.blurb,s.shortPlan,s.sponsor,...s.conditions,...s.sites.flatMap(l=>[l.city,l.name,siteLabel(l),l.zip,l.state])].join(' ').toLowerCase()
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
function bad(s,a=answers){return tests(s).some(([i,,,ok])=>i in a&&a[i]!==-1&&!ok(a[i]))}
function pool(maxKm=radius(),a=answers,code=originCode(),only=limOnly,query=term){return all.filter(s=>book?saved.has(s.id):(!only||cardSites(s,maxKm,code).some(l=>verifiedSite(s,l)))&&!bad(s,a)&&cardSites(s,maxKm,code).length>0&&s.search.includes(query.trim().toLowerCase()))}
const originCode=()=>typeof answers[4]==='string'?answers[4]:''
function siteKm(l,code=originCode()){
 if(!code)return Infinity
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
 if(!point)return Infinity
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
  btn.querySelector('.gain').textContent=extra>0?'+'+extra:''
  btn.style.setProperty('--amount',ready?100*n/max+'%':'0%')
 })
 $('#rangeNote').textContent=!ready?(checking?'Loading trial counts…':'Counts unavailable. You can still choose a distance.'):'+ shows extra trials compared with the shorter distance.'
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
 <button class="help short" id="skipRange">I’m not sure · All distances <span id="allDistances" class="answerTotal"></span></button>`)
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
function cardSites(s,maxKm=radius(),code=originCode()){
 if(!code&&!locationFilter)return s.sites
 const sites=s.sites.filter(l=>book||((!locationFilter||l.state===locationFilter)&&siteKm(l,code)<=maxKm))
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
 <details class="short"><summary>How distances work</summary><p>We estimate straight-line distances between postcode areas or suburbs. Hospital names can help resolve ambiguous registry addresses. Travel distances can be longer, especially in rural areas. Only a distance limit hides sites, including those with unknown distances.</p></details>`)
 $('#postcode').oninput=()=>{$('#postalError').textContent='';refreshOptions()}
 refreshOptions()
 const finish=v=>{
  if(nearest&&v!==-1)sortBy='near'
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
 const distances=new Map(),scores=new Map()
 for(const s of rows){
  if(originCode()){
   const site=cardSites(s).find(l=>!limOnly||verifiedSite(s,l))
   distances.set(s,site?siteKm(site):Infinity)
  }
  if(sortBy==='match'){
   const result=checkResults(s)
   scores.set(s,result.rows.length>1&&result.matches.length?Math.round(100*result.matches.length/result.rows.length):-1)
  }
 }
 return rows.sort((a,b)=>{
  const distance=originCode()?distances.get(a)-distances.get(b):0
  if(sortBy==='near'&&distance)return distance
  if(sortBy==='match'&&scores.get(a)!==scores.get(b))return scores.get(b)-scores.get(a)
  return verifiedFirst(a,b)||distance||0
 })
}
function switchCat(i){editingAnswer=null;category=i;limit=9;draw()}
function clearAll(){
 if(pillIndices().length&&!confirm('Clear your location and health answers across all trials? Saved trials and registrations will stay.'))return
 modal.close();lastInline=null;chosen.clear();limOnly=false;term='';locationFilter='';answers={};persist();limit=9;browse()}
function browse(){history.replaceState(null,'',location.pathname+'#results');book=false;showList()}
const dashboardTabs=['saved','recommended','enquiries','messages']
function shortlist(tab='saved'){
 section=tab;limit=9
 if(mode==='home')history.pushState(null,'','#'+tab)
 else history.replaceState(null,'','#'+tab)
 book=true;showList()
}
function filterPanel(){
 if(editingAnswer!==null){editingAnswer=null;draw()}
 const rows=filtered(),count=matching(radius(),answers,originCode(),true).length
 const more=useful().some(i=>!(i in answers))
 const health=[0,1,2,3].find(i=>!(i in answers)&&rows.some(s=>tests(s).some(t=>t[0]===i)))
 popup(`<div class="kicker">${choices[category]}</div><h2>Filter studies</h2>
 <div class="filterPanel">
 <button class="edit" onclick="locationPrompt(true)">Postcode <span>${originCode()||'Add postcode'} →</span></button>
 <button class="edit" onclick="travelPrompt()">Travel distance <span>${isFinite(radius())?radius()+' km':'Anywhere'} →</span></button>
 <label>State or territory<select id="region" onchange="locationFilter=this.value;chosen.clear();limit=9;draw();$('#region').focus()"><option value="">All Australia</option>${Object.entries(regions).map(([n,c])=>`<option value="${c}" ${c===locationFilter?'selected':''}>${n}</option>`).join('')}</select></label>
 <label><input id="limOnly" type="checkbox" ${limOnly?'checked':''} onchange="limOnly=this.checked;history.replaceState(null,'',limOnly?'#verified':location.pathname);limit=9;draw();$('#limOnly').focus()">Kinghorn listings only (${count})</label>
 <small>Also listed by Kinghorn. Other hospitals may offer the same study.</small>
 <button class="edit" onclick="${health!=null?'refine(&quot;&quot;,'+health+')':'review()'}">${health!=null?'Refine with health questions':'Review my answers'}<span>→</span></button>
 ${more?'<button class="edit" onclick="extra()">Highlight by treatment history<span>→</span></button>':''}
 <button class="primary" onclick="modal.close()">Show ${trialTotal(rows.length)}</button>
 <button id="reset" class="help" onclick="clearAll()">Reset search and answers</button>
 </div>`)
}
function showList(initial=false){
 document.body.classList.remove('home');homeRoot=null
 $('#toast').textContent=''
 editingAnswer=null
 mode='list';token++;focused='';updateSaved()
 main.innerHTML=`<section class="wide results">
 ${book?'<div class="myTrialsHeading vista"><h1>My trials</h1><span class="vistaArt" aria-hidden="true">'+studyIllustration(1)+'</span></div>':`
 <div class="categoryHeading vista"><h1></h1><span class="vistaArt" aria-hidden="true"></span><button id="switchCategory" onclick="switchCat(1-category)"></button></div>
 <div class="searchRow"><label>${icon('search',19)}<input id="query" type="search" aria-label="Search studies by treatment, hospital, suburb or ID" placeholder="Search studies" value="${esc(term)}" oninput="term=this.value;limit=9;draw()"></label>
 <button class="primary" id="refine" onclick="filterPanel()">${icon('filter',18)} <span>Add filters</span></button></div>
 <div class="summaryRow"><span id="resultTotal" tabindex="-1" role="status"></span><button class="nearButton" id="near" onclick="editInline(originCode()?5:4)"></button>
 <button id="activeScope" onclick="filterPanel()"></button><div class="viewTools"><label class="sortControl">Sort by
 <select id="resultSort" onchange="changeSort(this.value)">
 <option value="verified">Verified first</option><option value="match">Highest % match</option><option value="near">Closest hospital</option>
 </select></label><button id="viewSwitch" onclick="toggleLayout()"></button></div></div>`}
 <div id="myInterests"></div><div id="hits"></div>
 <div class="registryStatus" ${book?'hidden':''}><span id="source" role="status"></span><button onclick="about()">How this works</button></div></section>`
 if(!initial){draw();scrollTo(0,0)}
}
let lastInline=null,editingAnswer=null,questionsHidden=false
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
 if(!active.length)answersExpanded=true
 return `<section class="answerReview" aria-label="Your answers">
 <div class="answerHead"><strong>Your answers (${ids.length})</strong>
 ${more?`<button class="help" aria-controls="extraAnswers" aria-expanded="${answersExpanded}" onclick="answersExpanded=!answersExpanded;this.setAttribute('aria-expanded',answersExpanded);$('#extraAnswers').hidden=!answersExpanded;this.textContent=answersExpanded?'Show less':'Show ${more} more'">${answersExpanded?'Show less':'Show '+more+' more'}</button>`:''}</div>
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
function nextFilter(rows){
 const keys=[2,3,'cdk','pik','advancedRx','er','enhertu','fulv','chemoBefore','cps','brca','pdl','gene','tp','herLow','priorRT','trop','kat','cdk2','lineM','progressAI','plannedICI',1,0]
 const available=new Set(rows.flatMap(s=>tests(s).map(([i])=>i)))
 const editing=editingAnswer!==null
 const next=editingAnswer??keys.map(key=>typeof key==='number'?key:questionIndex.get(key)).find(i=>available.has(i)&&!(i in answers))
 const undo=lastInline&&lastInline.category===category&&answers[lastInline.i]===lastInline.value?
  '<button class="undoFilter" aria-label="Undo last answer" onclick="undoInline()">Undo</button>':''
 if(next===undefined)return undo?`<div class="filterNext filterDone" tabindex="-1">${rows.length?'Results updated.':'No trials match these answers.'} ${undo}</div>`:''
 if(!editing&&questionsHidden)return '<button id="resumeQuestions" class="help" onclick="toggleQuestions()">Show optional questions</button>'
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
 <div class="filterLabel"><span>${editing?(next in answers?'Change your answer':'Filter by location'):'Optional'}</span>${editing?`<button class="undoFilter" onclick="editInline(${next})">Cancel</button>`:`${undo}<button class="undoFilter" onclick="toggleQuestions()">Hide questions</button>`}</div>
 <h2 id="inlineQuestion" tabindex="-1">${medicalText(question)}</h2>
 <div class="inlineOptions${next===2||next===3?' shortOptions':''}">
 ${form||options.map(choice).join('')}
 ${next===4||next===5?'':choice('I’m not sure',-1)}</div>
 ${questionGuide(next)}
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
 lastInline={i,value,category,previous:answers[i]}
 answers[i]=value
 editingAnswer=i===4&&!(5 in answers)?5:null
 redrawInline()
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
function redrawInline(){
 persist()
 limit=9
 draw()
 focusInline()
}
function focusInline(){
 const heading=$('#inlineQuestion')||$('.filterDone')||$('#resumeQuestions')||$('#resultTotal')
 heading.focus({preventScroll:true})
 const box=heading.getBoundingClientRect()
 if(box.top<0||box.bottom>innerHeight-80)heading.scrollIntoView({block:'start'})
}
function draw(){
 updateSaved()
 if(mode==='home')return refreshHome()
 refreshOptions()
 updateDistances()
 if(mode!=='list')return
 if(modal.open&&$('.filterPanel'))filterPanel()
 if(book){dashboard();return}
 $('#myInterests').innerHTML=demoRows().some(r=>r.patientUnread||r.changed)?'<button class="myInterest" onclick="shortlist(&quot;messages&quot;)">My trials · New update →</button>':''

 const p=pool(),rows=filtered()
 const title=$('.categoryHeading h1')
 if(title.textContent!==choices[category]){
  title.textContent=choices[category]
  $('.categoryHeading .vistaArt').innerHTML=studyIllustration(category?2:0,category===1)
 }
 const other=choices[1-category]
 $('#switchCategory').textContent='View '+other.toLowerCase()+(ready?' ('+p.filter(s=>s.type===other).length+')':'')
 if(!originCode()&&sortBy==='near')sortBy='verified'
 $('#resultSort').value=sortBy
 $('#viewSwitch').innerHTML=layoutButton()
 $('#resultTotal').textContent=ready?rows.length+(rows.length===1?' study':' studies'):'Loading…'
 $('#near').hidden=!!originCode()&&answers[5]>=0
 $('#near').innerHTML=icon('pin',16)+(originCode()?'Set travel distance':'Add postcode')
 $('#activeScope').textContent=[locationFilter,limOnly?'Kinghorn':''].filter(Boolean).join(' · ')
 $('#activeScope').hidden=!$('#activeScope').textContent
 const source=$('#source')
 source.parentElement.dataset.state=checking||!statusText?'loading':live?'live':'offline'
 source.textContent=live?statusText.split(' · ').pop():statusText||'Checking ClinicalTrials.gov…'
 const count=$('#studyCount')
 if(count)count.textContent=countText()
 updateHint()
 $('#hits').innerHTML=`<div class="sr" role="status">${countText()}</div>
 ${!checking&&!live&&ready?`<div class="cacheNote">Data from ${date(stamp)} · Check openings. <button class="help" onclick="load()">Refresh</button></div>`:''}
 ${answerPills()}
 ${nextFilter(rows)}
 ${rows.length?`<div class="${listLayout?'studyList':'cards'}">${rows.slice(0,limit).map(card).join('')}</div>`:ready?'':checking?'Loading studies…':'Unable to load studies.'}
 ${rows.length>limit?`<button class="pill more" onclick="showMore()">Show ${Math.min(9,rows.length-limit)} more · ${rows.length-limit} left ↓</button>`:ready?moreOptions(rows,p):''}
`
}
function heart(id){return icon('heart',20,saved.has(id)?'#f48ca4':'none')}
function toggle(id){
 if(saved.has(id))saved.delete(id);else saved.add(id)
 let stored=true
 try{localStorage.setItem(savedKey,JSON.stringify([...saved]))}catch{stored=false;toast('Storage unavailable. Saved for this page only.')}
 updateSaved()
 if(mode!=='list')refreshSteps(0)
 else if(book)draw()
 else{
  const btn=document.querySelector('[data-rotation="'+id+'"]')?.closest('.trial').querySelector('.saveAction')
  if(btn){btn.setAttribute('aria-pressed',String(saved.has(id)));btn.innerHTML=heart(id)+(saved.has(id)?' Saved':' Save')}
 }
 if(stored)toast(saved.has(id)?'Saved to My trials':'Removed from My trials')
}
const demoStatuses=['Interest registered','Under review','Contacted','Screening','Enrolled','Not eligible','Withdrawn']
const sharedFields=['Age','Breast cancer stage','HER2 status','Hormone receptors','Postcode','Travel distance']
const registrationFor=id=>EvaDemo.getAll().find(r=>r?.nct===id&&!r.example)
function registrationTitle(r){return findStudy(r.nct)?.name||reviews[r.nct]?.title||EvaDemo.directory[r.nct].name}
function demoRows(){
 return EvaDemo.getAll().filter(r=>r?.nct&&!r.example&&limIds.has(r.nct)).sort((a,b)=>b.time-a.time)
}
function canRegister(s){
 return !!s&&!bad(s)&&(verifiedSite(s,selected(s))||cardSites(s).some(l=>verifiedSite(s,l)))
}
function refreshInterest(){
 updateSaved()
 if(mode==='list')draw()
 else if(findStudy(focused)){
 updateCheck(findStudy(focused))
 }
}
function sharedCheck(s){
 const fields=[4,5,...tests(s).map(t=>t[0])].filter(i=>i in answers&&!(i===4&&answers[i]===-1)).map(i=>[sharedFields[i],answerName(i)])
 const {conditional}=checkResults(s)
 const checks=tests(s).map(([i,,requirement,ok])=>[sharedFields[i],requirement,!(i in answers)?'missing':answers[i]===-1||conditional.some(row=>row[0]===i)?'unsure':ok(answers[i])?'match':'conflict'])
 return {fields,checks}
}
function changedCheck(s,r){
 return s&&r&&!r.example&&(!r.checks||JSON.stringify(sharedCheck(s).fields)!==JSON.stringify(r.fields))
}
function reviewUpdate(id){
 const s=findStudy(id),r=registrationFor(id)
 if(!s||!r)return
 const {fields,checks}=sharedCheck(s)
 popup(`<h2>Share updated answers?</h2><strong>${esc(s.name)}</strong>
 <p>This replaces the answers on your demo registration. Only the demo co-ordinator in this browser can see them.</p>
 ${fields.map(([k,v])=>`<div class="shareLine"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')||'<p>No answers selected. Your previous answers will be cleared.</p>'}
 <button class="primary" id="shareUpdate">Share updated answers</button> <button class="help" onclick="modal.close()">Cancel</button>`)
 $('#shareUpdate').onclick=()=>{
  if(!registrationFor(id)||!EvaDemo.change(r.id,row=>Object.assign(row,{fields,checks,answersUpdated:Date.now()})))return popup('<p>Could not update this registration. Check browser storage.</p>')
  refreshInterest();showInterest(registrationFor(id))
 }
}
function openInterest(id){
 if(!limIds.has(id))return
 const existing=registrationFor(id)
 if(existing)return showInterest(existing)
 const s=all.find(t=>t.id===id)
 if(!canRegister(s))return popup('<h2>Review this study</h2><p>This study is no longer in the list or conflicts with your answers.</p>'+official(id))
 const {fields,checks}=sharedCheck(s)
 const previous=demoRows()[0]
 popup(`<div class="kicker">Kinghorn · Darlinghurst</div><h2>Register interest · Demo</h2>
 <strong>${esc(s.name)}</strong>
 <p class="demoInfo">Use fictional details only. Nothing goes to the hospital. ${official(id,'Contact the real study team','#contacts-and-locations')}</p>
 <form id="interestForm">
 <label>Demo name<input required maxlength="70" name="person" autocomplete="off" value="${esc(previous?.name||'Alex Demo')}"></label>
 <label>Demo email<input required type="email" maxlength="120" name="email" autocomplete="off" value="${esc(previous?.email||'alex@example.com')}"></label>
 ${fields.length?`<details class="sharedPreview"><summary>Review answers to share (${fields.length})</summary>
 ${fields.map(([label,value])=>`<div class="shareLine"><span>${label}</span><b>${esc(value)}</b></div>`).join('')}
 </details>`:'<p class="subtle">No answers to share yet. You can still register.</p>'}<label>Message (optional)<textarea name="note" maxlength="1000" rows="2" placeholder="I’d like to discuss the study visits."></textarea></label>
 <label class="agree"><input type="checkbox" required name="consent"><span>Share my fictional details and answers with the demo co-ordinator on this browser.</span></label>
 <p id="submitError" class="no" role="alert"></p>
 <button class="primary" type="submit">Save demo registration</button></form>`)
 $('#interestForm').onsubmit=e=>{
  e.preventDefault()
  const data=new FormData(e.target),person=data.get('person').trim(),email=data.get('email').trim()
  if(!person){$('#submitError').textContent='Add a demo name.';return}
  if(registrationFor(id))return showInterest(registrationFor(id))
  if(!canRegister(all.find(t=>t.id===id))){$('#submitError').textContent='Study availability has changed. Check the official listing.';return}
  const message=data.get('note').trim()||'I would like to register my interest in this study.'
  if(!EvaDemo.register(id,person,email,fields,message,checks)){$('#submitError').textContent='Unable to save the registration. Check browser storage.';return}
  refreshInterest();showInterest(registrationFor(id),true)
 }
}
function showInterest(r,created=false){
 if(!r)return modal.close()
 if(r.patientUnread||r.changed)EvaDemo.change(r.id,x=>{x.patientUnread=false;x.changed=false})
 popup(`<div class="kicker">Demo · ${r.nct}</div><h2>${created?'Demo registration saved':'My demo registration'}</h2>
 <strong>${esc(registrationTitle(r))}</strong><p class="feedback">Status · ${demoStatuses[r.stage]}</p>
 <p class="demoInfo">Saved in this browser only. To ask about joining, ${official(r.nct,'contact the study team','#contacts-and-locations')}.</p>
 <button class="teamJump" onclick="modal.close();shortlist('enquiries')">My registrations →</button>
 ${changedCheck(findStudy(r.nct),r)?`<button class="help" onclick="reviewUpdate('${r.nct}')">Review and share updated answers →</button>`:''}
 <details class="short"><summary>Shared answers (${r.fields.length})</summary>${r.fields.map(([k,v])=>`<div class="shareLine"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</details>
 <h3>Demo messages</h3><div id="interestChat">${r.chat.map(m=>`<div class="demoInfo"><b>${m.out?'Demo co-ordinator':'You'}</b><br>${esc(m.body)}</div>`).join('')}</div>
 <form id="sendReply" data-row="${r.id}"><textarea aria-label="Demo reply" maxlength="1000" rows="2" required placeholder="Write a demo reply"></textarea>
 <button class="primary">Send reply</button></form>
 <button class="help short" id="deleteInterest">Delete demo registration</button>`)
 $('#sendReply').onsubmit=e=>{
  e.preventDefault();const message=e.target.querySelector('textarea').value.trim()
  if(message&&EvaDemo.send(r.id,message,false))showInterest(EvaDemo.getAll()[r.id])
 }
 if(r.example)$('#deleteInterest').hidden=true
 $('#deleteInterest').onclick=()=>{
  if(confirm('Delete this demo registration, answers and conversation from both dashboards?')){
   EvaDemo.removeRegistration(r.id);modal.close();refreshInterest()
  }
 }
}
EvaDemo.listen(()=>{
 refreshInterest()
 const form=$('#sendReply')
 if(modal.open&&form){
  const message=form.querySelector('textarea').value
  showInterest(EvaDemo.getAll()[form.dataset.row])
  if(modal.open)$('#sendReply textarea').value=message
 }
})
modal.addEventListener('close',()=>{if($('#sendReply'))refreshInterest()})

const answerName=i=>i===4&&answers[i]===-1?'Skipped':answers[i]===-1?'I’m not sure':i===4?answers[i]:i===0?answers[i]+' years':quiz[i][1][answers[i]]
function countText(){
 if(!ready)return 'Loading studies…'
 const n=filtered().length
 return n+(n===1?' study':' studies')+' to explore so far.'
}
function updateHint(){
 const btn=$('#refine')
 if(!btn)return
 const n=Number(!!locationFilter)+Number(limOnly)+pillIndices().filter(i=>answers[i]!==-1).length
 const complete=n>0
 btn.querySelector('span').textContent=complete?'Filters ('+n+')':'Add filters'
 if(!hinted&&!modal.open&&!complete&&ready){hinted=true;btn.classList.add('prompt')}
}
modal.addEventListener('close',updateHint)
function applyCardCheck(id,i,value){
 const study=findStudy(id)
 modal.close()
 if(mode!=='list'||!study||!tests(study).some(row=>row[0]===i))return toast('Study updated. Please check the latest requirements.')
 const cards=()=>Array.from(document.querySelectorAll('#hits [data-study]'))
 const original=cards().find(el=>el.dataset.study===id)
 const anchor=el=>el?.querySelector('.scorePanel,.cardCheck,.fit,.cardBottom')
 const y=anchor(original)?.getBoundingClientRect().top
 const index=cards().indexOf(original)
 const change={i,value,category,previous:answers[i]}
 lastInline=change
 editingAnswer=null
 answers[i]=value
 persist()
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
 const message=failed.length?(same?'Saved study conflicts with this answer.':'This study no longer matches your answers.'):
  value===-1?'Marked as unsure. No studies ruled out.':
  `${matches.length} of ${rows.length} checks met. Matches updated across studies.`
 clearTimeout(timer)
 const note=$('#toast'),undo=document.createElement('button')
 undo.textContent='Undo'
 note.replaceChildren(message,' ',undo)
 undo.onclick=()=>{
  if(lastInline!==change||answers[i]!==value)return toast('Review your current answers to make changes.')
  if(change.previous===undefined)delete answers[i]
  else answers[i]=change.previous
  lastInline=null;persist()
  if(mode==='list')draw()
  else if(findStudy(focused))updateCheck(findStudy(focused))
  const restored=cards().find(el=>el.dataset.study===id)?.querySelector('.cardCheck')
  restored?.focus({preventScroll:true})
  restored?.scrollIntoView({block:'center'})
  toast('Answer restored.')
 }
 timer=setTimeout(()=>note.replaceChildren(),8000)
}
function refine(id='',i=null,fromCard=false){
 const t=all.find(s=>s.id===id),steps=t?tests(t).map(x=>x[0]):originCode()||!(4 in answers)?[4,5,0,1,2,3]:[4,0,1,2,3]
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
 const header=t?`<div class="studyProgress">
 <div><span class="kicker">Study check</span><span id="answeredLabel">${answered} of ${steps.length} answered</span></div>
 <progress aria-label="Questions answered" value="${answered}" max="${steps.length}"></progress></div>`:
 `<div class="kicker">${i>5?'Edit answer':'Optional health question'}</div>`
 const choice=(label,value)=>`<button class="option answerChoice" onclick="pick(${value})"><span>${esc(label)}</span>${t?'':`<span class="answerTotal" data-question="${i}" data-answer="${value}"></span>`}${icon(answers[i]===value?'check':'next')}</button>`
 popup(`${header}<h2 ${t?'aria-describedby="answeredLabel"':''}>${medicalText(q)}</h2>
 ${!t&&i===0?'<p class="introNote">Optional health questions help narrow your trial list. You can see results at any time.</p>':''}
 ${item?studyGuide(i,item):questionGuide(i)}
 ${i===0?`<form class="short row ageForm"><input id="ageAnswer" type="number" step="1" min="0" max="120" inputmode="numeric" required placeholder="Age in years" aria-label="Age in years" value="${answers[0]>=0?answers[0]:''}"><button class="primary">${fromCard?'Update matches':'Continue'} ${t?'':'<span class="answerTotal" id="ageCount" aria-live="polite"></span>'} →</button></form>`:opts.map(choice).join('')}
 ${choice('I’m not sure',-1)}
 <p class="feedback">${fromCard?'Your answer updates all studies that use this check.':t?'Only the study team can confirm eligibility.':'<span id="studyCount">'+countText()+'</span>'}</p>
 <div class="row"><button class="help" onclick="modal.close()">${fromCard?'Back to results':t?'Back to study':Object.keys(answers).length?'Show results':'Skip to trials'}</button>${fromCard?'':`<button class="help" onclick="review('${id}')">Review answers</button>`}</div>
 ${t?`<div class="studyCriteria">${official(id,'Read the study criteria','#eligibility')}</div>`:''}`)
 if(!t){
  if(i===0)$('#ageAnswer').oninput=refreshOptions
  refreshOptions()
 }
 window.pick=v=>{
 if(fromCard)return applyCardCheck(id,i,v)
 answers[i]=v;lastInline=null;persist();limit=9
 const current=id&&findStudy(id)
 if(current)updateCheck(current);else draw()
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
 $('#forget').onclick=()=>{if(!confirm('Clear all your answers? Saved trials and registrations will stay.'))return;lastInline=null;answers={};chosen.clear();persist();modal.close();if(id)openTrial(id);else showList()}
}
function back(){showList();scrollTo(0,scrollAt)}
async function contacts(id,message=''){
 const site=selected(findStudy(id)),info=$('#info');info.textContent='Checking the official record…'
 try{
 const p=(await retrieve('https://clinicaltrials.gov/api/v2/studies/'+id)).protocolSection
 if(!info.isConnected||!modal.open)return
 if(!study(p)){all=all.filter(s=>s.id!==id);if(focused===id){back();popup('<h2>Availability changed</h2><p>This study no longer lists a recruiting Australian site in this search.</p>'+official(id))}return}
 const c=p.contactsLocationsModule,group=(label,people)=>(people||[]).filter(x=>x.role==='CONTACT'&&(x.email||x.phone)).map(x=>{
 const mail=/^[\w.+-]+@[\w.-]+$/.test(x.email||'')?`<a href="mailto:${esc(x.email)}?subject=${id}%20-%20${esc(encodeURIComponent(siteLabel(site)))}${message?'&amp;body='+esc(encodeURIComponent(message)):''}">${esc(x.email)}</a>`:''
 const tel=x.phone?`<a href="tel:${x.phone.replace(/[^+0-9]/g,'')}">${esc(x.phone)}</a> ${x.phoneExt?' ext. '+esc(x.phoneExt):''}`:''
 return `<div class="site"><b>${esc(label)}</b> · ${esc(x.name)}<div class="flex">${mail} ${tel}</div></div>`
 }).join('')
 const local=c.locations.find(l=>l.country==='Australia'&&l.status==='RECRUITING'&&l.facility===site.name&&l.city===site.city)
 info.innerHTML=local?(group(siteLabel(site),local.contacts)||'<p>No direct site contact listed. Quote the location and study ID when you enquire.</p>')+group('Central study team',c.centralContacts):'This site could not be confirmed. Check the official contacts before travelling.'
  }catch{info.textContent='Contact lookup unavailable. Use the official contacts link below.'}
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
 statusText='Saved data from '+date(stamp)+' · Checking for updates…'
}
let checking=false
async function load(){
 if(checking)return
 checking=true
 if(!ready){
  const seed=document.getElementById('initialTrials')
  try{
   if(seed){
    const data=JSON.parse(seed.textContent)
    reviews=data.reviews
    showSnapshot(data.snapshot)
    seed.remove()
   }else{
    const [editorial,snap]=await Promise.all([retrieve('./review.json').catch(()=>({})),retrieve('./au.json')])
    reviews=editorial
    showSnapshot(snap)
   }
  }catch{statusText='Checking ClinicalTrials.gov…'}
 }
 draw()
 const linked=location.hash.slice(1)
 if(mode==='list'&&findStudy(linked)){history.replaceState(null,'',location.pathname);openTrial(linked)}
 // Give the cached results a paint before any registry traffic or parsing.
 if(ready&&!document.hidden)await new Promise(resolve=>{
  const timeout=setTimeout(resolve,350)
  requestAnimationFrame(()=>requestAnimationFrame(()=>{clearTimeout(timeout);resolve()}))
 })
 if(ready)performance.mark('eva-cached-results')
 const rows=await refreshRegistry().catch(()=>null)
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
 if(live){
 for(const [id,l] of chosen){
 const current=findStudy(id)?.sites.find(x=>x.name===l.name&&x.city===l.city&&x.zip===l.zip)
 if(current){
  if(fixedSites.get(id)===l)fixedSites.set(id,current)
  chosen.set(id,current)
 }else{chosen.delete(id);fixedSites.delete(id)}
 }
 }
 statusText=live?'ClinicalTrials.gov · Last updated '+new Date().toLocaleDateString('en-AU'):ready?'Saved data from '+date(stamp):'Registry unavailable'
 if(mode==='detail'&&!all.some(s=>s.id===focused)){back();popup('<h2>Study no longer in this search</h2>')}
 else if(mode==='list'||mode==='home')draw();else if(focused){const y=scrollY;openTrial(focused);scrollTo(0,y)}
 if(!ready&&$('#hits'))$('#hits').innerHTML='<p>Couldn’t load studies. <button class="help" onclick="load()">Retry</button> or <a href="https://clinicaltrials.gov/search?cond=Breast%20Cancer&country=AU">search the registry</a>.</p>'
}
function unavailableStudy(id){
 history.replaceState(null,'',location.pathname)
 book=false;showList()
 popup(`<h2>This trial isn’t in Eva’s current list</h2><p>Check the study record for locations and recruitment updates.</p>${official(id,'View '+id+' on ClinicalTrials.gov')}<button class="primary" onclick="modal.close()">Browse other trials</button>`)
}
window.onpopstate=()=>{
 if(modal.open)modal.close()
 if(onHomeRoute())return homePage(false)
 const hash=location.hash.slice(1)
 const id=history.state?.study||hash
 if(/^NCT\d{8}$/.test(id)){
  if(findStudy(id)){mode='detail';openTrial(id)}
  else if(!checking)unavailableStudy(id)
  return
 }
 book=dashboardTabs.includes(hash)
 if(book)section=hash
 back()
}
quiz.push(...followUps);sharedFields.push('Breast surgery','Current hormone treatment','PIK3CA change','Recurrence','Prior chemotherapy')
registerQuestions()
restoreProfile()
book=dashboardTabs.includes(location.hash.slice(1));if(book)section=location.hash.slice(1);if(onHomeRoute())homePage(false);else showList(true);
if(/^#example-\d+$/.test(location.hash)){
 const sample=EvaDemo.getAll()[Number(location.hash.slice(9))]
 if(sample?.example)showInterest(sample)
}
if(location.hash.startsWith('#interest-')&&registrationFor(location.hash.slice(10)))openInterest(location.hash.slice(10))
load().then(()=>{
 const id=location.hash.slice(1)
 if(mode!=='list'||!/^NCT\d{8}$/.test(id))return
 if(findStudy(id)){history.replaceState(null,'',location.pathname);openTrial(id)}
 else unavailableStudy(id)
})

if(mode==='list'&&!location.hash){
 const key='eva.registry.intro.3'
 let first=true
 try{first=!localStorage.getItem(key);if(first)localStorage.setItem(key,'seen')}catch{}
 if(first&&!remember){refine();updateHint()}
}
