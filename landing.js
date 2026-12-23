// The patient homepage and results share one in-memory search and one registry refresh.
let homeRoot,homeType=0,homeCode=''
const homeEl=id=>homeRoot.getElementById(id)
function onHomeRoute(){
 return location.hash==='#home'||(!location.hash&&!location.pathname.endsWith('finder.html'))
}
function jumpHome(id){
 const target=homeEl(id)
 target.focus({preventScroll:true})
 target.scrollIntoView({block:id==='postcode'||id==='ask'?'center':'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function homePage(push=true){
 if(mode==='home'&&push){scrollTo(0,0);return}
 if(push)history.pushState(null,'',location.pathname+(location.pathname.endsWith('finder.html')?'#home':''))
 book=false;mode='home';focused='';token++;homeCode='';editingAnswer=null
 document.body.classList.add('home')
 main.innerHTML='<div id="patientHome"></div>'
 homeRoot=$('#patientHome').attachShadow({mode:'open'})
 homeRoot.append($('#homeTemplate').content.cloneNode(true))
 homeEl("faqArt").innerHTML=studyIllustration(1,true)
 homeEl('explore').onclick=()=>jumpHome('heading')
 homeEl('postcode').value=originCode()
 homeEl('search').onsubmit=e=>{
  e.preventDefault()
  const field=homeEl('postcode')
  if(!/^\d{4}$/.test(field.value)||!postalPoints[field.value]){
   homeEl('error').textContent='Enter a valid 4-digit Australian postcode.'
   field.setAttribute('aria-invalid','true');field.focus();return
  }
  homeCode=field.value
  homeEl('start').hidden=true;homeEl('travel').hidden=false
  homeEl('ask').textContent='How far can you travel from '+homeCode+'?'
  homeEl('ranges').replaceChildren(...distances.map((km,i)=>{
   const b=document.createElement('button')
   b.textContent=isFinite(km)?km+' km':'Anywhere'
   b.append(document.createElement('small'))
   b.onclick=()=>homeSearch(homeCode,i,0)
   return b
  }))
  refreshHome()
  homeEl('ask').focus({preventScroll:true})
 }
 homeEl('postcode').oninput=e=>{homeEl('error').textContent='';e.target.removeAttribute('aria-invalid')}
 homeEl('change').onclick=()=>{
  homeCode='';homeEl('start').hidden=false;homeEl('travel').hidden=true
  homeEl('postcode').focus()
 }
 homeEl('any').onclick=()=>homeSearch('',-1,0)
 homeEl('tx').onclick=()=>{homeType=0;refreshHome()}
 homeEl('rs').onclick=()=>{homeType=1;refreshHome()}
 homeEl('more').onclick=()=>homeSearch(originCode(),answers[5],homeType)
 draw();scrollTo(0,0)
}
function homeSearch(code,range,type){
 category=type;term='';lastInline=null;locationFilter='';limOnly=false;chosen.clear()
 answers[4]=code||-1
 if(code&&range!==undefined)answers[5]=range
 else delete answers[5]
 sortBy=code?'near':'verified';limit=innerWidth<700?3:9
 persist()
 history.pushState(null,'',location.pathname+'#results')
 showList()
 $('.categoryHeading h1').tabIndex=-1
 $('.categoryHeading h1').focus({preventScroll:true})
}
function refreshHome(){
 if(mode==='home'&&ready){
  setupTour()
  if(homeRoot.institutionData!==all){homeRoot.institutionData=all;setupInstitutions()}
 }
 if(mode!=='home')return
 const candidates=all.filter(s=>!bad(s,answers))
 if(homeCode){
  const treatment=candidates.filter(s=>s.type===choices[0])
  homeEl('ranges').querySelectorAll('small').forEach((node,i)=>{
   const n=treatment.filter(s=>s.sites.some(l=>siteKm(l,homeCode)<=distances[i])).length
   node.textContent=ready?n+' treatment '+(n===1?'trial':'trials'):''
  })
 }
 const visible=candidates.filter(s=>s.sites.some(l=>siteKm(l)<=radius()))
 const rows=choices.map(c=>visible.filter(s=>s.type===c))
 ;['tx','rs'].forEach((id,i)=>{
  homeEl(id).textContent=choices[i]+(ready?' ('+rows[i].length+')':'')
  homeEl(id).setAttribute('aria-pressed',homeType===i)
 })

 const active=rows[homeType]
 homeEl('scope').textContent=ready&&!live?'Trial data from '+date(stamp):homeType?'Scans, support and other research.':'New treatments and combinations for breast cancer.'
 const cards=homeEl('cards')
 const focus=homeRoot.activeElement?.dataset.trial
 cards.replaceChildren()
 for(const [position,s] of active.slice().sort((a,b)=>originCode()?Math.min(...a.sites.map(l=>siteKm(l)))-Math.min(...b.sites.map(l=>siteKm(l))):verifiedFirst(a,b)).slice(0,3).entries()){
  const l=s.sites.filter(l=>siteKm(l)<=radius()).sort((a,b)=>siteKm(a)-siteKm(b))[0]
  const box=document.createElement('article')
  box.innerHTML=studyIllustration([1,0,3][position],!!homeType)
  function add(tag,text){const n=document.createElement(tag);n.textContent=text;box.append(n);return n}
  function fact(tag,key,text){
   const el=add(tag,text)
   el.className='fact'
   el.insertAdjacentHTML('afterbegin',studyIcon(key))
  }
  add('h3',s.name)
  fact('small','pin',[siteLabel(l),[l.city,l.state].filter(Boolean).join(', '),originCode()?kmLabel(siteKm(l)):''].filter(Boolean).join(' · '))
  fact('p','flask',s.takeaways?.what||s.shortPlan)
  fact('p','people','Who it’s for · '+audience(s).replace(/[.]+$/,'')+'.')
  const link=add('a','View study →')
  link.href='#'+s.id;link.dataset.trial=s.id
  link.setAttribute('aria-label','View study · '+s.name)
  link.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault();chosen.set(s.id,l);openHomeStudy(s)
  }
  cards.append(box)
  if(focus===s.id)link.focus({preventScroll:true})
 }
 if(!active.length)cards.textContent=ready?'Try a wider distance or review your answers.':checking?'Loading studies…':'Studies are temporarily unavailable.'
 homeEl('more').textContent=active.length?'See all '+active.length+' '+(active.length===1?'study':'studies')+' →':'Open trial finder →'
}

// The tour reads registry data but never writes patient answers or saved studies.
function setupTour(){
 const root=homeRoot, el=id=>root.getElementById(id), area=el('how')
 if(area.dataset.ready)return
 const nearby=all.filter(s=>s.type===choices[0]&&s.sites.some(l=>siteKm(l,'2000')<=25)&&tests(s).some(t=>t[0]===0&&t[3](44)))
 const study=nearby.find(s=>s.id==='NCT07173751')||nearby[0]
 if(!study){area.hidden=true;document.querySelector('.homeNav').hidden=true;return}
 document.querySelector('.homeNav').hidden=false
 area.hidden=false
 area.dataset.ready='true'
 const site=study.sites.slice().sort((a,b)=>siteKm(a,'2000')-siteKm(b,'2000'))[0]
 const age=tests(study).find(t=>t[0]===0)
 const buttons=[...area.querySelectorAll('.steps button')], screens=area.querySelectorAll('.screen')
 const hints=['Choose a postcode and travel distance.','Answer what you know. Only the study team can confirm if you can join.','Saving a study doesn’t enrol you.']
 el('tourArt').innerHTML=studyIllustration(study.art)
 el('tourName').textContent=study.name
 el('tourSite').textContent=siteLabel(site)+' · '+kmLabel(siteKm(site,'2000'))
 el('questionText').textContent='Try an example age'
 for(const value of [44,-1]){
  const b=document.createElement('button')
  b.textContent=value===44?'44 years':'I’m not sure'
  b.setAttribute('aria-pressed','false')
  b.onclick=()=>{
   for(const item of el('tryAnswers').children)item.setAttribute('aria-pressed',item===b)
   el('tryResult').textContent=value===-1?'This study stays in your results.':age[3](value)?'✓ Age fits · '+age[2]+'. More checks are needed.':'Age is outside the study range.'
  }
  el('tryAnswers').append(b)
 }
 let active=-1,exampleSaved=false
 function savedState(){
  el('trySave').setAttribute('aria-pressed',exampleSaved)
  el('trySave').innerHTML=icon('heart',21,exampleSaved?'#f48ca4':'none')+(exampleSaved?'Saved · Undo':'Save example')
  el('savedNote').textContent=exampleSaved?'✓ Saved in this example. Your own list is unchanged.':'Try the heart to save this study in the example.'
  if(active===2)el('tourTitle').textContent=exampleSaved?'My trials (1)':'Study details'
 }
 el('trySave').onclick=()=>{exampleSaved=!exampleSaved;savedState()}
 function show(i){
  if(active===i)return
  active=i
  el('tourTitle').textContent=['New treatments','Study check','Study details'][i]
  el('tourHint').textContent=hints[i]
  buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',i===j);screens[j].hidden=i!==j})
  if(i===2)savedState()
 }
 function go(i){show(i)}
 buttons.forEach((b,i)=>b.onclick=()=>go(i))
 el('tryCheck').onclick=()=>{go(1);el('tryAnswers').firstChild.focus({preventScroll:true})}
 el('toSave').onclick=()=>{go(2);el('trySave').focus({preventScroll:true})}
 el('tourStart').onclick=()=>jumpHome(el('travel').hidden?'postcode':'ask')
 show(0)
}
// Only display institutions represented in the current Australian study records.
function setupInstitutions(){
 const root=homeRoot, area=homeEl('institutions'),list=homeEl('instList')
 const entries=[
  ['Breast Cancer Trials','bct.png'],['Peter MacCallum Cancer Centre','site-logo.png'],
  ['University of Sydney'],['Monash University'],['Westmead Hospital'],
  ['Royal North Shore Hospital'],['Linear Clinical Research'],['Macquarie University'],
  ['Princess Alexandra Hospital'],['Monash Health'],['Sir Charles Gairdner Hospital'],
  ['Liverpool Hospital'],['Sydney Adventist Hospital'],['Blacktown Hospital']
 ].map(([name,image])=>({name,image,studies:all.filter(s=>[s.sponsor,...s.sites.map(siteLabel)].some(v=>v.toLowerCase().includes(name.toLowerCase())))})).filter(e=>e.studies.length)
 area.dispose?.()
 area.hidden=!entries.length
 if(!entries.length)return
 const pause=homeEl('instPause'),prev=homeEl('instPrev'),next=homeEl('instNext')
 let start=0,paused=false
 function render(step=0){
  const count=parseInt(getComputedStyle(list).getPropertyValue('--columns'))||2
  start=(start+step+entries.length)%entries.length
  pause.parentElement.hidden=count>=entries.length
  pause.hidden=motionPreference.matches
  pause.setAttribute('aria-label',(paused?'Resume':'Pause')+' institution rotation')
  pause.innerHTML='<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="'+(paused?'M4 2L14 8L4 14Z':'M3 2h4v12H3zM9 2h4v12H9z')+'"/></svg>'
  list.replaceChildren()
  for(let i=0;i<Math.min(count,entries.length);i++){
   const {name,image,studies}=entries[(start+i)%entries.length]
   const button=document.createElement('button')
   button.setAttribute('aria-label','View studies from '+name)
   button.innerHTML=image?'<img alt="'+name+'" src="./institutions/'+image+'">':
    '<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="'+(name.includes('University')?'M2 11L16 4l14 7H2ZM6 15v10m7-10v10m6-10v10m7-10v10M2 28h28':'M6 28V5h20v23ZM12 28v-7h8v7M16 9v8m-4-4h8')+'"/></svg><span>'+name+'</span>'
   button.onclick=()=>{
    popup('<h2>'+name+'</h2><p>Listed as a sponsor or study site in Australia.</p>'+studies.map(s=>'<button class="option institutionStudy" data-id="'+s.id+'">'+esc(s.name)+' →</button>').join(''))
    modal.querySelectorAll('.institutionStudy').forEach(b=>b.onclick=()=>{
     modal.close()
     const s=findStudy(b.dataset.id)
     if(!s)return unavailableStudy(b.dataset.id)
     const site=ordered(s).find(l=>siteLabel(l).toLowerCase().includes(name.toLowerCase()))
     if(site)chosen.set(s.id,site);else chosen.delete(s.id)
     openHomeStudy(s)
    })
   }
   list.append(button)
   if(step&&!motionPreference.matches)button.animate([{opacity:.25,transform:'translateX('+(step*12)+'px)'},{opacity:1,transform:'none'}],{duration:400,easing:'ease-out'})
  }
 }
 prev.onclick=()=>render(-1)
 next.onclick=()=>render(1)
 pause.onclick=()=>{paused=!paused;render()}
 render()
 const media=()=>render()
 let width=area.clientWidth
 const observer=new ResizeObserver(()=>{if(width!==area.clientWidth){width=area.clientWidth;render()}})
 observer.observe(area)
 motionPreference.addEventListener('change',media)
 const timer=setInterval(()=>{
  if(!root.host.isConnected)return area.dispose()
  const box=area.getBoundingClientRect()
  if(!paused&&!motionPreference.matches&&!document.hidden&&!modal.open&&!pause.parentElement.hidden&&box.top<innerHeight&&box.bottom>0&&!list.matches(':focus-within')&&!(matchMedia('(hover:hover)').matches&&list.matches(':hover')))render(1)
 },4800)
 area.dispose=()=>{clearInterval(timer);observer.disconnect();motionPreference.removeEventListener('change',media)}
}
function openHomeStudy(s){
 category=choices.indexOf(s.type)
 history.replaceState({...history.state,homeScroll:scrollY},'',location.href)
 history.pushState({study:s.id,fromHome:true},'',location.pathname+'#'+s.id)
 openTrial(s.id)
}

function homeSection(id){
 if(mode!=='home')homePage()
 jumpHome(id)
}
function profileAccess(){
 popup('<h2>My Eva</h2><p>Eva saves your profile in this browser only. Online login and syncing between devices aren’t available.</p><button class="primary" id="openSaved">Open My trials →</button><button class="help short" id="localProfile"></button>')
 $('#openSaved').onclick=()=>{modal.close();shortlist()}
 $('#localProfile').textContent=account?'Profile settings':'Create a profile on this device'
 $('#localProfile').onclick=accountForm
}
function startQuiz(){
 if(mode==='home'){
  const code=homeEl('postcode').value.trim()
  if(code&&(!/^\d{4}$/.test(code)||!postalPoints[code])){homeEl('search').requestSubmit();return}
  homeSearch(code,code===originCode()&&answers[5]!=null?answers[5]:distances.length-1,homeType)
 }
 else if(mode!=='list'||book)browse()
 const next=[0,1,2,3].find(i=>!(i in answers))
 if(next===undefined)return review()
 refine('',next)
}
