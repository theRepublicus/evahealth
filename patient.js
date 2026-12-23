// Local preferences are opt-in. The demo registration store has separate consent.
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
 remember=false
 if(e.newValue){answers={};restoreProfile()}
 if(mode==='list'||mode==='home')draw()
 }
})
function persist(){
 if(!remember)return
 try{localStorage.setItem(profileKey,JSON.stringify(answers))}catch{remember=false;toast('Could not save answers on this device.')}
}
function memoryBox(){
 return `<div class="memory"><label><input type="checkbox" ${remember?'checked':''} onchange="setMemory(this)"> Remember my answers on this device</label>
 <small>Anyone using this browser can see your saved health answers and postcode. Untick to delete this copy. Demo registrations stay separate.</small></div>`
}
function setMemory(input){
 remember=input.checked
 if(remember)persist()
 else try{localStorage.removeItem(profileKey)}catch{toast('Could not remove data. Clear site storage in your browser.')}
 input.checked=remember
}
const followUps=[
 ['Have you had surgery to remove breast cancer?', ['Yes','No'],'Some studies take place after surgery. We can flag those for you.'],
 ['Are you taking hormone therapy for breast cancer now?', ['Yes','No'],'Some studies involve hormone therapy. Ask your oncologist how participation might affect your treatment.'],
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
 return [['Who it’s for',audience(s)],['Study plan',s.takeaways?.participation||s.blurb+(data[1]&&s.id!=='NCT05417516'?' '+data[1]:'')],['Visits',timing[0]||'Ask how often you would attend and which visits can happen closer to home.'],['Duration',timing[1]||data[2]||'Ask about the study length and follow-up schedule.'],['Costs','Ask about out-of-pocket costs and travel reimbursement.'],['Current treatment','Ask your oncologist whether your treatment would need to change.']]
}
function readable(x){return x==='HER2'?x:x==='Disease extent'?'stage':x.toLowerCase()}
function evidence(s){
 if(bad(s))return 'An answer conflicts with a listed criterion'
 const rows=tests(s),met=rows.filter(([i])=>answers[i]>=0).map(r=>r[1]),missing=rows.filter(([i])=>!(answers[i]>=0)).map(r=>r[1])
 if(!met.length&&rows.some(([i])=>answers[i]===-1)&&rows.every(([i])=>i in answers))return 'Ask the team to check '+rows.map(r=>readable(r[1])).join(', ')
 if(!met.length)return rows.length?'Check '+rows.map(r=>readable(r[1])).join(', '):'Ask the team to review eligibility'
 return met.join(', ')+(met.length===1?' fits':' fit')+' · '+(missing.length?'Confirm '+missing.map(readable).join(', '):'Other criteria need review')
}
function ordered(s){
 return [...s.sites].sort((a,b)=>Number(b.state===locationFilter)-Number(a.state===locationFilter)||(originCode()?siteKm(a)-siteKm(b):0))
}
function selected(s){
 const visible=mode==='list'&&visibleSite(s)
 if(visible)return visible
 const sites=ordered(s)
 return sites.find(l=>l===chosen.get(s.id))||cardSites(s)[0]||sites[0]
}
// Match the complete registry identity. Preserve the sponsor's facility name for contact lookups.
const localSites={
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
  "conflict": true
 },
 "NCT07085767|Clinical Trial Site|Nedlands|6009": {
  "label": "Breast Cancer Research Centre – WA",
  "url": "https://bcrc-wa.com.au/open-clinical-trials/",
  "photo": 32
 }
}
function applySiteSources(s){
 for(const l of s.sites){
  l.local=localSites[[s.id,l.name,l.city,l.zip].join('|')]
 }
 s.disputed=s.sites.filter(l=>l.local?.conflict)
 s.sites=s.sites.filter(l=>!l.local?.conflict&&!unnamedSite(l))
}
function siteSource(l){
 return l.local?`<a href="${esc(l.local.url)}" target="_blank" rel="noopener noreferrer">Site source ↗</a>`:''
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
 const photo=l.local?[null,l.local.photo]:/moorabbin|east melbourne|mount kuring gai|mount druitt/.test(key)?null:hospitalPhotos.find(([pattern])=>pattern.test(key))
 return `<span class="hospitalThumb" aria-hidden="true"><svg viewBox="0 0 64 52" fill="none"><path fill="#d1e1f6" d="M0 0h64v52H0z"/><circle cx="51" cy="11" r="6" fill="#fff3c9"/><path fill="#7589ac" d="M6 23h52v23H6z"/><path fill="#fff" d="M20 10h24v36H20z"/><path stroke="#be3563" stroke-width="3" d="M32 14v10m-5-5h10"/><path stroke="#badef5" stroke-width="4" stroke-dasharray="5 3" d="M9 30h48M9 37h48"/><path fill="#455478" d="M27 38h10v9H27z"/><path stroke="#8296ab" stroke-width="2" d="M0 47h64"/></svg>${photo?`<img loading="lazy" alt="" ${deferPhoto?'data-src':'src'}="./hospitals/${photo[1]}.jpg" onerror="this.remove()">`:''}</span>`
}
function siteText(l){return [siteLabel(l),...(unnamedSite(l)?[]:[l.city,l.state]),originCode()?kmLabel(siteKm(l)):''].filter(Boolean).join(' · ')}
const motionPreference=matchMedia("(prefers-reduced-motion: reduce)")
const fixedSites=new Map()
let siteTimer
function isFixed(s){
 return chosen.has(s.id)&&fixedSites.get(s.id)===selected(s)
}
function rotateOptions(s){
 const nearby=cardSites(s).filter(l=>!limOnly||book||verifiedSite(s,l))
 return nearby.length?nearby:ordered(s)
}
function refreshSite(s){
 const panel=$('#studySites')
 if(!panel)return
 panel.innerHTML=sitePanel(s)
 $('#siteStatus').innerHTML=listingBadge(s.id)+'<span>'+s.id+'</span>'
 updateContact(s)
 scheduleSite(s)
}
function chooseSite(id,n){
 const s=findStudy(id),site=s.sites[n]
 if(!site)return
 chosen.set(id,site)
 fixedSites.set(id,site)
 refreshSite(s)
 $('#contact').focus({preventScroll:true})
 if($('#studySites').getBoundingClientRect().top<0)$('#studySites').scrollIntoView({block:'center'})
}
function moveStudySite(direction){
 const s=findStudy(focused),sites=rotateOptions(s)
 const i=sites.indexOf(selected(s))
 chosen.set(s.id,sites[i<0?0:(i+direction+sites.length)%sites.length])
 fixedSites.delete(s.id)
 refreshSite(s)
}
function scheduleSite(s){
 clearTimeout(siteTimer)
 if(motionPreference.matches||isFixed(s)||rotateOptions(s).length<2)return
 siteTimer=setTimeout(()=>{
  if(mode!=='detail'||focused!==s.id||findStudy(s.id)!==s)return
  const card=$('#studySites')?.parentElement
  if(!card)return
  if(document.hidden||modal.open||$('#sites')?.open||card.matches(':focus-within')||
     (matchMedia('(hover:hover)').matches&&card.matches(':hover')))return scheduleSite(s)
  moveStudySite(1)
 },5500)
}
motionPreference.addEventListener('change',()=>{
 if(mode==='detail'&&findStudy(focused))scheduleSite(findStudy(focused))
})
function matchText(s,i){
 const value=answers[i]
 if(i===0){
  const [min,max]=s.age
  if(min!=null&&max!=null)return `Your age of ${value} is within the ${min}–${max} age range.`
  return `At ${value}, you meet the ${min!=null?'minimum':'maximum'} age requirement of ${min??max}.`
 }
 if(i===1)return `This study includes ${['DCIS (stage 0)','early invasive breast cancer','locally advanced breast cancer','metastatic breast cancer (stage 4)'][value]}.`
 if(i>3){
 const row=tests(s).find(t=>t[0]===i)
 const choice=quiz[i][1][value]
 if(row[5]==='ecog')return `Your ECOG score of ${choice} is within the study range.`
 if(row[5]==='cps')return `Your PD-L1 score meets the study threshold (${choice.toLowerCase()}).`
 return row[2]+(row[2].endsWith('.')?'':'.')
 }
 if(i===2)return `Your ${quiz[2][1][value]} result matches the study’s requirement.`
 return `Your ${value===0?'positive (ER+ or PR+)':'negative (ER− and PR−)'} hormone receptor status matches the study’s requirement.`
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
function scorePanel({rows,matches,failed,conditional},id){
 if(!matches.length||failed.length)return ''
 const n=matches.length,total=rows.length,pending=total-n,percent=Math.round(n/total*100)
 const unsure=conditional.length+rows.filter(([i])=>answers[i]===-1).length
 const remaining=[pending>unsure?(pending-unsure)+' unanswered':'',unsure?unsure+' to confirm with your team':''].filter(Boolean).join(' · ')
 const explanation=total===1?'Eva can check one requirement for this study. Your answer meets it.':`Your answers meet ${n} of ${total} checks (${percent}%). Each check counts equally. Unanswered and unsure responses stay open. Location doesn’t affect your score.`
 return `<div class="scorePanel"><div class="scoreTitle"><span class="scoreValue"><b>${total===1?'1 check met':percent+'%'}</b><span class="listing scoreInfo">
 <button type="button" class="statusTick scoreHelp" aria-label="How your match is calculated" aria-describedby="score-tip-${id}" aria-expanded="false" onclick="toggleTip(this)">
 <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10" cy="10" r="8.5"/><path d="M10 9v5" stroke-linecap="round"/><circle cx="10" cy="6" r="1" fill="currentColor" stroke="none"/></svg></button>
 <span class="tickTip" id="score-tip-${id}" role="tooltip" popover="manual"><strong>How your match is calculated</strong>${explanation} Only the study team can confirm eligibility.</span>
 </span></span>${total===1?'':' of Eva’s checks matched'}</div>
 <div class="segments" aria-hidden="true">${rows.map((_,j)=>`<i class="${j<n?'met':''}"></i>`).join('')}</div>
 <div>${total===1?'Only one check available':n+' of '+total+' met'} · ${remaining||'Team review needed'}</div>
 </div>`
}
function saveAction(s,detail=false){
 const on=saved.has(s.id)
 return `<button ${detail?'id="heart"':''} class="pill saveAction" aria-pressed="${on}" onclick="toggle('${s.id}')">${heart(s.id)}${on?' Saved':' Save'}</button>`
}
// Keep native details keyboard and touch behaviour. A brief hover previews the same list.
function previewReasons(box,event){
 if(event.pointerType!=='mouse'||box.open)return
 box.previewTimer=setTimeout(()=>{
  if(box.open||!box.matches(':hover'))return
  box.dataset.preview='true'
  box.open=true
 },300)
}
function endPreview(box){
 clearTimeout(box.previewTimer)
 if(box.dataset.preview){
  box.open=false
  delete box.dataset.preview
 }
}
function pinReasons(box,event){
 clearTimeout(box.previewTimer)
 if(box.dataset.preview){
  event.preventDefault()
  delete box.dataset.preview
 }
}
function relevance(s){
 const result=checkResults(s)
 if(result.failed.length)return '<div class="fit changed">Saved earlier · Outside your current answers</div>'
 const {matches,rows}=result
 const next=rows.find(([i])=>!(i in answers))||rows.find(([i])=>answers[i]===-1)
 const action=next?`<button class="cardCheck" type="button" onclick="refine('${s.id}',${next[0]},true)"><span>${answers[next[0]]===-1?'Review check':'Next check'} · ${esc(sharedFields[next[0]]||next[1])}</span><span aria-hidden="true">→</span></button>`:''
 if(!matches.length){
  const relatedTopics=flags(s)
  if(!relatedTopics.length)return action?`<div class="fit startCheck">${action}</div>`:''
  const context=relatedTopics.map(t=>'Related to your answers · '+t)
  return `<div class="fit context"><span aria-hidden="true">ⓘ</span><div class="fitBody"><strong>Why you’re seeing this</strong><ul>${context.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>${action}</div></div>`
 }
 const reasons=matches.map(([i])=>`<li><span aria-hidden="true">✓</span>${esc(matchText(s,i))}</li>`)
 const list=`<details class="matchReasons" onpointerenter="previewReasons(this,event)" onpointerleave="endPreview(this)">
 <summary onclick="pinReasons(this.parentElement,event)">Why this might fit</summary>
 <ul class="fitChecks" role="list">${reasons.join('')}</ul></details>`
 return `<div class="fit"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="M2 10h4v11H2zM6 11c3-2 5-5 5-9 4 0 4 4 3 7h6a2 2 0 0 1 2 2.4l-1.8 8a2 2 0 0 1-2 1.6H6"/></svg><div class="fitBody">${scorePanel(result,s.id)}${list}${action}</div></div>`
}
function studyHeading(s,heading){
 return `<div class="studyHeading">${studyIllustration(s.art||0,s.type==='General research')}${heading}</div>`
}
function verifiedSite(s,l){
 return limIds.has(s.id)&&/Kinghorn/i.test(l.name)
}
function verifiedFirst(a,b){
 return Number(cardSites(b).some(l=>verifiedSite(b,l)))-Number(cardSites(a).some(l=>verifiedSite(a,l)))
}
function visibleSite(s){
 const row=document.querySelector(`[data-rotation="${s.id}"] .siteSlide.active`)
 return row&&s.sites[Number(row.dataset.site)]
}
const pausedSites=new Set()
function locationStrip(s){
 const sites=cardSites(s).filter(l=>book||!limOnly||verifiedSite(s,l))
 const first=!book&&sortBy==='near'?sites[0]:sites.find(l=>l===chosen.get(s.id))||sites.find(l=>verifiedSite(s,l))||sites[0]
 const rest=sites.filter(l=>l!==first)
 for(let i=rest.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[rest[i],rest[j]]=[rest[j],rest[i]]
 }
 const slides=[first,...rest].map((l,i)=>`<div class="local siteSlide${i?'':' active'}" data-site="${s.sites.indexOf(l)}">
 ${hospitalImage(l,i>0)}<div><strong>${esc(siteLabel(l))}</strong>${unnamedSite(l)?'':'<br>'+esc(l.city)} ${distanceBadge(l)}</div></div>`).join('')
 return `<div class="locationStrip" data-rotation="${s.id}"><div class="siteStack">${slides}</div>
 ${rest.length?`<div class="siteNav">
 <button type="button" aria-label="Show next trial location" onclick="advanceSite(this.closest('.locationStrip'))"><span>1</span> of ${sites.length} sites ${icon('next',13)}</button>
 ${motionPreference.matches||(!book&&sortBy==='near')?'':`<button class="pauseSites" type="button" onclick="pauseSites(this)" aria-label="${pausedSites.has(s.id)?'Resume':'Pause'} location rotation">${pausedSites.has(s.id)?'▶':'Ⅱ'}</button>`}</div>`:''}</div>`
}
function advanceSite(strip){
 const slides=strip.querySelectorAll('.siteSlide')
 const current=strip.querySelector('.active')
 const next=current.nextElementSibling||slides[0]
 current.classList.remove('active')
 const photo=next.querySelector('img[data-src]')
 if(photo){photo.src=photo.dataset.src;delete photo.dataset.src}
 next.classList.add('active')
 strip.querySelector('.siteNav span').textContent=Array.from(slides).indexOf(next)+1
}
function pauseSites(btn){
 const id=btn.closest('.locationStrip').dataset.rotation
 if(pausedSites.has(id))pausedSites.delete(id)
 else pausedSites.add(id)
 btn.textContent=pausedSites.has(id)?'▶':'Ⅱ'
 btn.setAttribute('aria-label',(pausedSites.has(id)?'Resume':'Pause')+' location rotation')
}
setInterval(()=>{
 if(document.hidden||modal.open||motionPreference.matches||mode!=='list'||(!book&&sortBy==='near'))return
 document.querySelectorAll('.locationStrip:has(.siteNav)').forEach(strip=>{
  if(pausedSites.has(strip.dataset.rotation)||strip.closest('.trial').matches(':hover,:has(:focus-visible)')||strip.querySelector('.siteSlide:focus-within'))return
  const rect=strip.getBoundingClientRect()
  if(rect.bottom>0&&rect.top<innerHeight)advanceSite(strip)
 })
},5500)
function card(s){
 return `<article class="trial" data-study="${s.id}"><div class="copy">
 ${studyHeading(s,`<h3 class="trialTitle"><button class="openTitle" aria-label="View study · ${esc(s.name)}" onclick="openTrial('${s.id}')"></button>${medicalText(s.name)}</h3>`)}
 ${locationStrip(s)}
 ${book&&section==='saved'?savedTracker(s):''}
 ${!book&&listLayout?`<details class="listBrief"><summary>Eva Summary</summary>${cardBrief(s)}</details>`:cardBrief(s)}
 ${relevance(s)}
 <div class="cardBottom"><button class="primary" onclick="openTrial('${s.id}')">View study →</button>${saveAction(s)}</div>
 <div class="sources">${listingBadge(s.id,true)}<span>${live?'Recruiting':'Snapshot'} · ${s.id}</span></div>
 </div></article>`
}

function sitePanel(s){
 const l=selected(s),sites=rotateOptions(s),index=sites.indexOf(l),locked=isFixed(s)
 return `<div class="siteIdentity">${hospitalImage(l)}<div><b>${esc(siteLabel(l))}</b><div>${unnamedSite(l)?'':esc([l.city,l.state].filter(Boolean).join(', '))} ${distanceBadge(l)}</div>${siteSource(l)}</div></div>
 ${s.sites.length>1?`<div class="siteControls">
 ${locked?`<strong>✓ Selected site</strong>${sites.length>1?'<button class="help" onclick="moveStudySite(1)">Browse sites</button>':''}`:sites.length>1?`
 <div class="siteArrows"><button aria-label="Previous site" onclick="moveStudySite(-1)">‹</button><span>${index+1} / ${sites.length}</span><button aria-label="Next site" onclick="moveStudySite(1)">›</button></div>
 <button class="keepSite" onclick="chooseSite('${s.id}',${s.sites.indexOf(l)})">Choose this site</button>`:''}
 </div>`:''}
 ${s.disputed.map(x=>`<div class="siteConflict">${hospitalImage(x)}<div><b>${esc(siteLabel(x))}, ${esc(x.city)}</b><br>Cancer Council Victoria lists this site as closed. ClinicalTrials.gov lists it as recruiting. Check with the team before travelling. ${siteSource(x)}</div></div>`).join('')}
 ${s.sites.length>1?`<details id="sites"><summary>Australian sites (${s.sites.length})</summary>
 <p>Choose a location. This includes sites outside your filters. Distances are straight-line estimates.</p>
 ${ordered(s).map(x=>`<button class="siteSelect" aria-pressed="${locked&&x===l}" onclick="chooseSite('${s.id}',${s.sites.indexOf(x)})">${hospitalImage(x)}<span>${locked&&x===l?'✓ ':''}${esc(siteText(x))}</span></button>`).join('')}</details>`:''}`
}
function enquiry(id){
 const s=findStudy(id)
 if(!s)return
 const site=selected(s)
 const place=unnamedSite(site)?siteLabel(site):[siteLabel(site),siteLabel(site).includes(site.city)?'':site.city,site.state].filter(Boolean).join(', ')
 const message=`Hello, I’m interested in study ${id} at ${place}. Is the breast cancer group open here? ${s.takeaways?.ask||'Could you tell me how often I would need to visit?'} How can I apply and do I need a referral?`
 popup(`<div class="enquiry"><div class="kicker">Study ${id}</div><h2>Contact the study team</h2>
 <strong>${esc(place)}</strong>
 <p>Call or email and quote <b>${id}</b>. Ask if this site is accepting patients.</p>
 <div id="info" role="status"></div>
 <a class="official" href="${url(id)}#contacts-and-locations" target="_blank" rel="noopener noreferrer">View official contacts →</a>
 <details><summary>What can I say?</summary><p>${esc(message)}</p><button class="pill" id="copyMessage">Copy enquiry</button></details></div>`)
 $('#copyMessage').onclick=async e=>{
 const button=e.currentTarget
 try{await navigator.clipboard.writeText(message);button.textContent='Copied ✓'}
 catch{const range=document.createRange();range.selectNodeContents(button.previousElementSibling);getSelection().removeAllRanges();getSelection().addRange(range);button.textContent='Text selected · Copy to use'}
 }
 contacts(id)
}
const monthNames='January February March April May June July August September October November December'.split(' ')
function recruitmentTiming(s,compact=false){
 const status=live?'Recruiting in Australia.':'Listed as recruiting in Australia in the saved snapshot.'
 const start=s.start
 if(!start||!/^\d{4}(-(?:0[1-9]|1[0-2])(-\d{2})?)?$/.test(start.date))return compact?'Start date unavailable':status+' The opening date is unavailable.'
 const [year,month]=start.date.split('-')
 const when=month?monthNames[+month-1]+' '+year:year
 if(compact&&start.type==='ACTUAL')return 'First participant enrolled · '+when
 if(compact&&start.type==='ESTIMATED')return 'Estimated study start · '+when
 if(start.type==='ACTUAL')return status+' The study enrolled its first participant in '+when+'.'
 if(start.type==='ESTIMATED')return status+' Estimated study start · '+when+'.'
 return compact?'Start date unavailable':status+' The opening date is unavailable.'
}
const briefIcon='<svg width="23" height="23" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.5 4c1.2 5.9 2.4 7.1 8 8.5-5.6 1.2-6.8 2.5-8 8.5-1.3-6-2.4-7.3-8.5-8.5C7.1 11.1 8.2 9.9 9.5 4ZM18 0c.6 3.4 1.5 4.2 5 5-3.5.7-4.4 1.6-5 5-.7-3.4-1.5-4.3-5-5 3.5-.8 4.3-1.6 5-5ZM19 15c.6 2.7 1.3 3.4 4 4-2.7.6-3.4 1.3-4 4-.6-2.7-1.3-3.4-4-4 2.7-.6 3.4-1.3 4-4Z"/></svg>'
const briefTitle='Eva Summary'
function cardBrief(s){
 return `<div class="cardBrief">
 <div class="briefHeading">${briefIcon}${briefTitle}</div>
 <div><b>What it is</b> · ${medicalText(s.takeaways?.what||s.shortPlan)}</div>
 <div><b>Who it’s for</b> · ${medicalText(audience(s))}</div>
 <div>${esc(recruitmentTiming(s,true))}</div>
 </div>`
}
function takeaways(s){
 const t=s.takeaways
 if(!t?.what)return cardBrief(s)
 return `<details class="evaBrief" open>
 <summary>${briefIcon}
 <span><b>${briefTitle}</b></span><span class="fold"></span></summary>
 <ul><li><b>What it is</b> · ${medicalText(t.what)}</li>
 <li><b>Who it’s for</b> · ${medicalText(t.who)}.</li>
 <li><b>Recruitment</b> · ${esc(recruitmentTiming(s))}</li></ul>
 <div class="briefSource">Based on the ${official(s.id,'registry record')} · Check details with the team.</div></details>`
}
const patientTerms=[
 [/PD-L1/i,'PD-L1','A protein that can help cancer cells avoid the immune system. The level on a tumour sample can affect which treatments a study offers.'],
 [/infusions?/i,'Infusion','A medicine given slowly, often through a small tube in a vein.'],
 [/cycles?/i,'Treatment cycle','A block of time in a treatment plan. It may include days on treatment and days off.'],
 [/placebo/i,'Placebo','A look-alike treatment without the active study medicine. Other treatments may still be given.'],
 [/HER2-positive/i,'HER2-positive','The cancer cells have high levels of HER2 protein or extra copies of the HER2 gene. Some medicines target HER2.'],
 [/HER2-negative/i,'HER2-negative','The cancer does not meet the test criteria for HER2-positive disease. Your team can explain the exact score.'],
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
function medicalText(value){
 const text=String(value??'')
 let result='',end=0
 for(const match of text.matchAll(termPattern)){
  const index=match.slice(1).findIndex(group=>group!==undefined)
  const [,title,meaning]=patientTerms[index],id='definition-'+(++definitionId)
  result+=esc(text.slice(end,match.index))+`<span class="wordPair"><button type="button" class="medicalWord" aria-describedby="${id}" aria-expanded="false">${esc(match[0])}</button><span role="tooltip" popover="manual" class="definition" id="${id}"><strong>${esc(title)}</strong>${esc(meaning)}</span></span>`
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
 activeWord.setAttribute('aria-expanded','false')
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
 word.setAttribute('aria-expanded','true')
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
let trialProgress={}
function readProgress(){
 try{trialProgress=JSON.parse(localStorage.getItem(progressKey)||'{}')||{}}catch{trialProgress={}}
}
readProgress()
function markStep(id,step){
 if(!step)return toggle(id)
 const flags=(trialProgress[id]||0)^step
 if(flags)trialProgress[id]=flags
 else delete trialProgress[id]
 try{localStorage.setItem(progressKey,JSON.stringify(trialProgress))}catch{toast('Progress saved for this page only')}
 refreshSteps(step,id)
}
function savedTracker(s){
 return `<section class="trialSteps savedSteps" data-progress="${s.id}" aria-label="Progress for ${esc(s.name)}">${stepGraphic(s.id,true)}</section>`
}
function refreshSteps(step,id=focused){
 const compact=mode==='list'
 const panel=compact?$(`[data-progress="${id}"]`):$('.trialSteps')
 if(!panel)return
 if(!compact){
  const btn=$('.navline .saveAction')
  if(btn){
   btn.setAttribute('aria-pressed',String(saved.has(id)))
   btn.innerHTML=heart(id)+(saved.has(id)?' Saved':' Save')
  }
 }
 panel.innerHTML=stepGraphic(id,compact)
 if(step!==undefined&&!document.activeElement.closest('.navline'))panel.querySelectorAll('.stepControl')[step].focus({preventScroll:true})
}
function stepGraphic(id,compact=false){
 const flags=trialProgress[id]||0
 const done=[saved.has(id),!!(flags&1),!!(flags&2)]
 const count=done.filter(Boolean).length,current=done.indexOf(false)
 const titles=['Save this trial','Share with your oncologist','Ask if you need a referral']
 const complete=['Saved to My trials','Shared with your medical oncologist','Referral discussed']
 const symbols=['M6 3h12v18l-6-4-6 4z','M12 15V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2','M8 4H5v17h14V4h-3M9 2h6v4H9zM12 10v7m-3.5-3.5h7']
 return `<div class="stepsHead">${compact?'<h4>Your progress</h4>':'<h2>Optional checklist</h2>'}<span role="status">${count} of 3 complete</span></div>
 <div class="stepTrack" aria-hidden="true">${done.map(v=>`<i class="${v?'isDone':''}"></i>`).join('')}</div>
 <ol role="list">${titles.map((title,i)=>`<li class="${done[i]?'isDone':current===i?'isNext':''}" ${current===i?'aria-current="step"':''}>
 <button class="stepControl" ${i===0?(compact?'disabled':'id="heart"'):''} aria-pressed="${done[i]}" onclick="markStep('${id}',${i})">
 <span class="stepSymbol" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${symbols[i]}"/></svg></span>
 <span><small>${done[i]?'Done':i===0?'Next step':'Mark when done'}</small>${done[i]?complete[i]:title}</span>
 <span class="stepCheck" aria-hidden="true">${done[i]?'✓':''}</span></button>
 ${i===1?`<div class="stepLinks"><button onclick="copyTrialLink('${id}')">Copy link</button><button onclick="brief(['${id}'])">Download PDF ↓</button></div>`:''}
 </li>`).join('')}</ol>`
}
async function copyTrialLink(id){
 const link=location.origin+location.pathname+'#'+id
 try{
  await navigator.clipboard.writeText(link)
  toast('Trial link copied')
 }catch{
  popup(`<h2>Copy the trial link</h2><input aria-label="Trial link" id="trialLink" readonly value="${esc(link)}">`)
  $('#trialLink').select()
 }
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
function openTrial(id){
 document.body.classList.remove('home');homeRoot=null
 $('#toast').textContent=''
 const s=findStudy(id)
 if(!s)return back()
 if(mode==='list'){const shown=visibleSite(s);if(shown&&!isFixed(s))chosen.set(id,shown);scrollAt=scrollY;history.pushState({study:id},'',location.pathname+'#'+id)}
 else if(id!==focused)history.replaceState({study:id,fromHome:history.state?.fromHome},'',location.pathname+'#'+id)
 mode='detail';focused=id;updateSaved()
 main.innerHTML=`<section class="wide navigator">
 <div class="navline"><button class="help" onclick="history.back()">← ${book?'My trials':history.state?.fromHome?'Home':'Results'}</button>${saveAction(s)}</div>
 <div class="studyTitle vista"><h1>${medicalText(s.name)}</h1><span class="vistaArt" aria-hidden="true">${studyIllustration(s.art||0,s.type==='General research')}</span></div>
 <div class="layout">
 <div class="intro">
 ${takeaways(s)}</div>
 <section class="sheet" id="check" tabindex="-1" aria-live="polite"></section>
 <aside class="station"><div class="sheet"><h2>Where can I take part?</h2><div id="studySites">${sitePanel(s)}</div><div class="sources" id="siteStatus">${listingBadge(id)}<span>${id}</span></div>
 <div id="interestAction"></div>
 <div class="applyDock"><button class="primary" id="contact" onclick="enquiry('${id}')"></button>
 <small id="contactHint"></small></div></div>
 <section class="sheet trialSteps">${stepGraphic(id)}</section></aside>
 <section class="sheet registry"><h2>Study details</h2>
 <div class="sources">${official(id,id)} · ${live?'Recruiting':'Snapshot only'} · ${esc(s.phase)} · Updated ${date(s.updated)}</div>
 <section id="eligibilitySummary"></section>
 <details><summary>${studyIcon("file")} Original study overview</summary><h3>${esc(s.title)}</h3><p>Lead sponsor · ${esc(s.sponsor)}</p><div class="bodyCopy">${medicalText(s.summary??"Loading overview…")}</div></details>
 <details><summary>${studyIcon("layers")} Full registry eligibility criteria</summary><p>Sex listed · ${esc(s.sex)}</p><div class="bodyCopy">${medicalText(s.criteria??"Loading criteria…")}</div>${official(id)}</details></section>
 </div></section>`
 if(s.criteria===undefined){
  const [overview,criteria]=main.querySelectorAll('.registry details .bodyCopy')
  fullRecord(s).then(()=>{
   overview.innerHTML=medicalText(s.summary);criteria.innerHTML=medicalText(s.criteria)
  }).catch(()=>{overview.textContent=criteria.textContent='Open the registry record for the full text.'})
 }
 updateCheck(s);scheduleSite(s);scrollTo(0,0)
}
function updateContact(s){
 const registered=registrationFor(s.id)
 const direct=verifiedSite(s,selected(s))&&(registered||canRegister(s))
 const failed=bad(s)
 const contact=$('#contact')
 contact.textContent=direct&&registered?'View demo registration →':direct?'Register interest · Demo →':'Contact study team →'
 contact.onclick=()=>direct?openInterest(s.id):enquiry(s.id)
 $('#contactHint').textContent=direct?'Kinghorn only · No details sent to the hospital.':failed?'Ask the team about the requirement above.':'Get contact details for this site.'
 $('#interestAction').innerHTML=direct?`<button class="help realContact" onclick="enquiry('${s.id}')">Contact the real team at this site →</button>`:''
}
function showCriteria(s,{rows,matches,failed,conditional}){
 const panel=$('#eligibilitySummary')
 if(!panel)return
 const items=rows.map(row=>{
  const [i,label,requirement]=row
  const conflict=failed.includes(row), met=matches.includes(row)
  const state=conflict?'Possible conflict':met?'Matches':conditional.includes(row)||answers[i]===-1?'Ask the team':'Unanswered'
  const value=i in answers?esc(answerName(i)):'No answer yet'
  return `<li><div><strong>${esc(label)}</strong><span class="criteriaState ${conflict?'warn':met?'ok':''}">${state}</span></div>
   <span>Study · ${esc(requirement)}</span><span>You · ${value}</span></li>`
 }).join('')
 panel.innerHTML=`<h3>${studyIcon('list')} Eligibility criteria</h3>
 ${rows.length?`<ul>${items}</ul><button type="button" class="help" onclick="review('${s.id}')">Review or add answers →</button>`:'<p>No criteria are available for automatic comparison.</p>'}
 ${s.conditionalAge?'<p>Your team will also check previous treatment, disease progression, organ function and the requirements for each study group.</p>':''}
 <p>Only the study team can confirm eligibility after reviewing all criteria.</p>`
}
function updateCheck(s){
 const result=checkResults(s)
 showCriteria(s,result)
 const {rows,scored,failed,matches,conditional}=result
 const missing=rows.filter(([i])=>!(i in answers))
 const unsure=rows.filter(([i])=>answers[i]===-1).concat(conditional)
 const labels=sharedFields
 const clear=rows.length>0&&scored.length===rows.length&&!failed.length
 const title=failed.length?`${labels[failed[0][0]]} requirement not met`:clear?`You meet ${rows.length===1?'the checked requirement':rows.length===2?'both checked requirements':'all '+rows.length+' checked requirements'}`:scored.length?`${scored.length} of ${rows.length} listed requirements met so far`:unsure.length?'The team needs to check':'Could this study suit you?'
 const colour=failed.length?'outside':clear?'fits':'pending'
 const summary=[...failed,...matches,...unsure].map(([i,,req,ok])=>{
 const needsApproval=conditional.some(row=>row[0]===i)
 const known=answers[i]!==-1&&!needsApproval,good=known&&ok(answers[i])
 return `<li class="${!known?'pending':good?'fits':'outside'}"><span class="mark" aria-hidden="true">${!known?'?':good?'✓':'✕'}</span><div><strong>${labels[i]} · ${!known?'Ask the team':good?'Meets requirement':'Doesn’t meet requirement'}</strong><small>${needsApproval?'Ages 12–17 require Safety Review Committee approval.':known?'You · '+esc(answerName(i)):'You chose “I’m not sure”'}<br>Study requires · ${medicalText(req)}</small></div></li>`
 }).join('')
 const registered=registrationFor(s.id)
 updateContact(s)
 $('#check').innerHTML=`${matches.length&&!failed.length?'<h2>How do my answers fit?</h2>'+scorePanel(result,s.id):`<h2 class="${colour}">${failed.length||clear?`<span class="mark" aria-hidden="true">${clear?'✓':'✕'}</span>`:''}${title}</h2>`}
 ${summary?`<ul class="matches">${summary}</ul>`:`<p>${rows.length?"Answer a few questions to see which requirements you meet. Choose “I’m not sure” if you don’t know.":"Ask the team which requirements apply to you."}</p>`}
 ${missing.length&&!failed.length?`<button class="checkNext" onclick="refine('${s.id}')">${scored.length||unsure.length?'Continue eligibility check':'Check eligibility'} <span>${missing.length} ${missing.length===1?'question':'questions'} →</span></button>`:''}
 ${changedCheck(s,registered)?`<button class="help" onclick="reviewUpdate('${s.id}')">Share updated answers with the demo co-ordinator →</button>`:''}
 <div class="checkFoot">${failed.length?'Removed from your filtered results. ':''}${!missing.length||failed.length?'Only the study team can confirm eligibility. ':''}${summary?`<button class="help" onclick="review('${s.id}')">Review answers</button>`:''}</div>`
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
  locationFilter='';limOnly=false;term='';$('#query').value=''
  if(location.hash==='#verified')history.replaceState(null,'',location.pathname)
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
 return `<section class="moreOptions" tabindex="-1"><h2>${rows.length?'End of results · '+rows.length+(rows.length===1?' study':' studies'):'No studies match this search'}</h2>
 <p>${options.length?'Explore more studies with the same health answers.':'You can review your answers or check back for new studies.'}</p>
 <div>${options.join('')}<button class="help" onclick="filterPanel()">Review filters</button></div></section>`
}

const accountKey='eva.trialAccount.v1'
let account=null
function readAccount(){
 try{
 const a=JSON.parse(localStorage.getItem(accountKey))
 account=a&&typeof a.name==='string'&&[0,1].includes(a.type)?a:null
 }catch{account=null}
}
readAccount()
function opportunities(){
 const type=account?.type??category
 const ranked=all.filter(s=>s.type===choices[type]&&!saved.has(s.id)&&!bad(s)&&s.sites.some(l=>siteKm(l)<=radius()))
 const score=s=>flags(s).length+tests(s).filter(([i,,,ok])=>i>0&&answers[i]>=0&&ok(answers[i])).length
 const distance=s=>Math.min(...s.sites.map(l=>siteKm(l)))
 return ranked.sort((a,b)=>verifiedFirst(a,b)||score(b)-score(a)||distance(a)-distance(b)||b.updated.localeCompare(a.updated))
}
function savedTools(){
 return `<div class="savedTools">
 <button class="help" onclick="review()">Review answers</button>
 <button class="help" onclick="accountForm()">${account?'Profile settings':'Create demo profile'}</button>
 </div><p class="deviceNote">Anyone using this browser can see your progress.</p>`
}
function accountForm(){
 const updating=!!account
 popup(`<div class="accountForm"><div class="eyebrow">My Eva · Demo</div>
 <h2>${updating?'Profile settings':'Create a demo profile'}</h2>
 ${updating?'':`<div class="benefits"><div><b>♡</b><span><strong>Remember your preferences</strong>Choose the type of studies you’d like to see.</span></div><div><b>✦</b><span><strong>Find targeted opportunities</strong>See other studies based on your interests, answers and travel range.</span></div></div>`}
 <form id="createAccount"><label>Demo nickname<input name="nickname" required maxlength="32" autocomplete="off" value="${esc(account?.name||'Alex')}"></label>
 <fieldset><legend>Show me opportunities for</legend>
 ${choices.map((label,i)=>`<label><input type="radio" name="focus" value="${i}" ${(account?.type??category)===i?'checked':''}>${label}</label>`).join('')}</fieldset>
 <label class="rememberChoice"><input name="remember" type="checkbox" ${remember?'checked':''}>Remember my postcode and health answers</label>
 <small>Anyone using this browser can see saved data. Leave this off to keep answers for this visit only. Demo registrations have separate consent.</small>
 <p id="accountError" role="alert"></p>
 <button class="primary">${updating?'Save changes':'Create demo profile →'}</button></form>
 <button class="help" onclick="${updating?'deleteAccount()':'modal.close()'}">${updating?'Delete demo profile':'Cancel'}</button></div>`)
 $('#createAccount').onsubmit=e=>{
 e.preventDefault()
 const f=new FormData(e.target)
 const a={name:f.get('nickname').trim(),type:Number(f.get('focus'))}
 if(!a.name){$('#accountError').textContent='Choose a nickname.';return}
 try{
 localStorage.setItem(accountKey,JSON.stringify(a))
 localStorage.setItem(savedKey,JSON.stringify([...saved]))
 if(f.has('remember'))localStorage.setItem(profileKey,JSON.stringify(answers))
 else localStorage.removeItem(profileKey)
 }catch{$('#accountError').textContent='Unable to save in this browser.';return}
 account=a;remember=f.has('remember')
 modal.close();shortlist()
 }
}
function deleteAccount(){
 if(!confirm('Delete this demo profile, saved studies and remembered answers? Demo registrations and messages stay in My trials until deleted separately.'))return
 try{for(const key of [profileKey,savedKey,accountKey,progressKey])localStorage.removeItem(key)}
 catch{toast('Clear site storage in your browser to finish deletion.');return}
 trialProgress={};account=null;remember=false;saved.clear();answers={};chosen.clear();modal.close();shortlist()
}
addEventListener('storage',e=>{
 if(![accountKey,savedKey,progressKey,null].includes(e.key))return
 readProgress()
 readAccount()
 try{
 const ids=JSON.parse(localStorage.getItem(savedKey)||'[]')
 saved.clear();for(const id of ids)if(/^NCT\d{8}$/.test(id))saved.add(id)
 }catch{}
 if(mode==='list'||mode==='home')draw()
 else {updateSaved();refreshSteps()}
})


function dashboard(){
 const regs=demoRows(),recommend=section==='recommended'
 const rows=recommend?opportunities():all.filter(s=>saved.has(s.id)).sort(verifiedFirst)
 const tabs=['Saved','Recommended','Enquiries','Messages']
 const isMessage=section==='messages'
 const unread=regs.filter(r=>r.patientUnread).length
 $('#hits').innerHTML=`<div class="dashTabs">${tabs.map(t=>`<button aria-pressed="${section===t.toLowerCase()}" onclick="shortlist('${t.toLowerCase()}')">${t==='Recommended'?'For you':t==='Enquiries'?'Registrations':t} ${t==='Saved'?saved.size:t==='Enquiries'?regs.length:t==='Messages'&&unread?unread+' new':''}</button>`).join('')}</div>
 ${recommend||section==='saved'?savedTools():''}
 ${recommend||section==='saved'?`
 ${rows.length?`<div class="${recommend?'cards':'savedRows'}">${rows.slice(0,limit).map(card).join('')}</div>${rows.length>limit?'<button class="pill more" onclick="limit+=9;draw()">Show more studies</button>':''}`:'<div class="sheet">'+(recommend?'No additional studies in this range. Try a wider distance.':'Use the heart on a study to save it here.')+' <button class="help" onclick="browse()">Find trials →</button></div>'}
 ${recommend?'':[...saved].filter(id=>!findStudy(id)).map(id=>`<section class="sheet pastTrial"><strong>${esc(reviews[id]?.title||id)}</strong><p>${official(id,id)} · Outside current results. Check availability with the team.</p><div class="stepTrack" aria-hidden="true">${[true,trialProgress[id]&1,trialProgress[id]&2].map(v=>`<i class="${v?'isDone':''}"></i>`).join('')}</div><p>${['Saved',trialProgress[id]&1?'Shared':'Sharing not marked',trialProgress[id]&2?'Referral discussed':'Referral not marked'].join(' · ')}</p><button class="help" onclick="toggle('${id}')">Remove</button></section>`).join('')}`:
 `<p>Demo only · Stored in this browser. No information goes to hospitals.</p>${regs.map(r=>`<button class="thread" onclick="openInterest('${r.nct}')"><strong>${esc(registrationTitle(r))}</strong><span>${demoStatuses[r.stage]} ${r.changed?' · Updated':''} ${r.patientUnread?' · New reply':''}</span><small>${isMessage?(r.chat.at(-1)?.out?'Team · ':'You · ')+esc(r.chat.at(-1)?.body||'Open conversation'):'Kinghorn Cancer Centre · Darlinghurst'}</small></button>`).join('')||'No demo '+(isMessage?'messages':'registrations')+' yet.'}`}`
}
function brief(ids){
 const studies=ids.map(findStudy).filter(Boolean)
 popup(`<h2>For my oncologist</h2><p>Download a PDF to share at your appointment. Nothing is sent automatically.</p>${studies.map(s=>`<p><b>${esc(s.name)}</b><br>${esc(siteText(selected(s)))}</p>`).join('')}
 <p>Includes study plans, selected sites, published criteria and questions to ask. The site may reveal your area.</p>
 ${Object.keys(answers).filter(i=>studies.some(s=>tests(s).some(r=>r[0]===+i))).map(i=>`<label class="shareAnswer"><input type="checkbox" value="${i}"> Include ${sharedFields[i]} · ${esc(answerName(+i))}</label>`).join('')}
 <button class="primary" id="createPDF">Download PDF ↓</button><div id="pdfNote" role="status"></div>`)
 $('#createPDF').onclick=async e=>{
 const button=e.currentTarget,note=$('#pdfNote')
 button.disabled=true;note.textContent='Preparing your PDF…'
 const labels=[...modal.querySelectorAll('input:checked')].map(x=>sharedFields[x.value]+' · '+answerName(+x.value))
 try{
 if(!window.downloadReal)await new Promise((resolve,reject)=>{const el=document.createElement('script');el.src='./pdf-tools.js';el.onload=resolve;el.onerror=reject;document.body.append(el)})
 await Promise.all(studies.map(fullRecord))
 await downloadReal(studies,labels)
 note.textContent='PDF ready. Check your downloads.'
 }catch{note.textContent='PDF unavailable. Try again when connected.'}
 button.disabled=false
 }
}
