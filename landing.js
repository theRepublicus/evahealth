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
   homeEl('error').textContent='Enter a four-digit Australian postcode or try a nearby suburb.'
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
 category=type;term='';locationFilter='';limOnly=false;chosen.clear()
 answers[4]=code||-1
 if(code&&range!==undefined)answers[5]=range
 else delete answers[5]
 sortBy='verified';limit=innerWidth<700?3:9
 persist()
 history.pushState(null,'',location.pathname+'#results')
 showList()
 $('.categoryHeading h1').tabIndex=-1
 $('.categoryHeading h1').focus({preventScroll:true})
}
function refreshHome(){
 if(mode==='home'&&ready)setupTour()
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
 homeEl('scope').textContent=ready&&!live?'Saved studies from '+date(stamp):homeType?'Scans, support and other research.':'New treatments and combinations for breast cancer.'
 const cards=homeEl('cards')
 const focus=homeRoot.activeElement?.dataset.trial
 cards.replaceChildren()
 for(const [position,s] of active.slice().sort(verifiedFirst).slice(0,3).entries()){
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
   e.preventDefault();category=homeType
   history.pushState({study:s.id,fromHome:true},'',link.href)
   openTrial(s.id)
  }
  cards.append(box)
  if(focus===s.id)link.focus({preventScroll:true})
 }
 if(!active.length)cards.textContent=ready?'No studies match these answers. Open the finder to review your filters.':checking?'Loading studies…':'Studies are temporarily unavailable.'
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
 const hints=['Enter your postcode and choose how far you can travel. Here’s one study near Sydney.','Answer what you know. Only the study team can confirm if you can join.','Find saved studies in My trials. Saving a study doesn’t sign you up.']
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
 const pin=area.querySelector('.pin'),layout=area.querySelector('.tourLayout')
 function distance(){return area.offsetHeight-pin.offsetHeight}
 function follow(){
  if(!area.classList.contains('tracking'))return
  const d=distance()
  if(d>0)show(Math.max(0,Math.min(2,Math.round(-area.getBoundingClientRect().top*2/d))))
 }
 function go(i){
  show(i)
  if(area.classList.contains('tracking'))scrollBy({top:area.getBoundingClientRect().top+distance()*i/2,behavior:'instant'})
  else if(layout.getBoundingClientRect().top<0)layout.scrollIntoView({block:'start'})
 }
 buttons.forEach((b,i)=>b.onclick=()=>go(i))
 el('tryCheck').onclick=()=>{go(1);el('tryAnswers').firstChild.focus({preventScroll:true})}
 el('toSave').onclick=()=>{go(2);el('trySave').focus({preventScroll:true})}
 el('tourStart').onclick=()=>jumpHome(el('travel').hidden?'postcode':'ask')
 show(0)
 const controller=new AbortController(),options={signal:controller.signal,passive:true}
 function resize(){
  area.classList.toggle('tracking',!motionPreference.matches&&innerHeight>=(innerWidth<360?740:innerWidth<=800?650:620))
  follow()
 }
 addEventListener('scroll',follow,options)
 addEventListener('resize',resize,options)
 motionPreference.addEventListener('change',resize,options)
 const watch=new MutationObserver(()=>{
  if(!root.host.isConnected){controller.abort();watch.disconnect()}
 })
 watch.observe(main,{childList:true})
 resize()
}
