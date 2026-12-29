// The patient homepage and results share one in-memory search and one registry refresh.
let homeRoot,homeType=0,homeCode=''
const homeEl=id=>homeRoot.getElementById(id)
function onHomeRoute(){
 return place().page==='home'
}
function jumpHome(id){
 const target=homeEl(id)
 target.focus({preventScroll:true})
 target.scrollIntoView({block:id==='postcode'||id==='ask'?'center':'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function homePage(push=true){
 if(mode==='home'&&push){scrollTo(0,0);return}
 if(push)history.pushState(null,'','/')
 book=false;mode='home';focused='';token++;homeCode='';editingAnswer=null
 document.body.classList.add('home')
 homeRoot=$('#patientHome')?.shadowRoot
 if(!homeRoot){
  main.innerHTML='<div id="patientHome"></div>'
  homeRoot=$('#patientHome').attachShadow({mode:'open'})
  homeRoot.append($('#homeTemplate').content.cloneNode(true))
 }
 if(!homeRoot.wordHelp){enableWordHelp(homeRoot);homeRoot.wordHelp=true}
 const second=homeRoot.querySelector('.secondPortrait')
 const swap=()=>{
  if(second.isConnected&&!motionPreference.matches)second.setAttribute('href','./eva-sunlight.webp')
 }
 setTimeout(swap,2500)
 homeEl("faqArt").innerHTML=studyIllustration(1,true)
 homeEl('explore').onclick=()=>jumpHome('peerTitle')
 if(!homeEl('postcode').value)homeEl('postcode').value=originCode()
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
 homeEl('remoteSearch').onclick=showRemote
 homeEl('any').onclick=()=>homeSearch('',-1,0)
 homeEl('tx').onclick=()=>{homeType=0;refreshHome()}
 homeEl('rs').onclick=()=>{homeType=1;refreshHome()}
 homeEl('more').onclick=()=>homeSearch(originCode(),answers[5],homeType)
 draw();scrollTo(0,0)
}
function homeSearch(code,range,type){
 category=type;accessOnly=false;term='';lastInline=null;locationFilter='';siteFilter='';limOnly=false;chosen.clear()
 answers[4]=code||-1
 if(code&&range!==undefined)answers[5]=range
 else delete answers[5]
 sortBy=code?'near':'verified';limit=innerWidth<700?3:9
 persist()
 history.pushState(null,'',pageOf.trials)
 showList()
 $('.categoryHeading h1').tabIndex=-1
 $('.categoryHeading h1').focus({preventScroll:true})
}
// Keep the displayed hospital and the study link in sync.
function homeLocations(box,row,sites,studyLink,id,position){
 const stack=document.createElement('span')
 stack.className='hospitalStack'
 const labels=sites.map(site=>{
  const label=document.createElement('span')
  label.textContent=siteText(site)
  stack.append(label)
  return label
 })
 row.append(stack)
 let index=0
 function show(i){
  index=i
  labels.forEach((label,n)=>label.setAttribute('aria-hidden',String(n!==index)))
  const site=sites[index]
  studyLink.href='#'+id+'~'+encodeURIComponent(JSON.stringify([site.name,site.city,site.zip||'']))
 }
 show(0)
 if(sites.length>1){
  const timer=setInterval(()=>{
   if(!box.isConnected)return clearInterval(timer)
   if(motionPreference.matches||document.hidden||modal.open||box.matches(':focus-within')||
      (matchMedia('(hover:hover)').matches&&box.matches(':hover')))return
   const bounds=row.getBoundingClientRect()
   if(bounds.top<innerHeight&&bounds.bottom>0)show((index+1)%sites.length)
  },5000+position*650)
 }
 return ()=>sites[index]
}
// Recruiting hospitals that confirmed the study with Eva. With a postcode, only
// those within reach count, so a distant hospital never outranks a local one.
function homeVerified(s){
 const reach=originCode()?Math.min(radius(),100):Infinity
 return s.sites.filter(l=>l.review.available&&!l.local?.unlisted&&verifiedSite(s,l)&&(!originCode()||siteKm(l)<=reach))
}
function homeOrder(rows){
 const near=s=>Math.min(...s.sites.filter(l=>l.review.available).map(l=>siteKm(l)))
 return rows.map(s=>({s,ok:homeVerified(s).length>0,km:originCode()?near(s):0}))
  .sort((a,b)=>Number(b.ok)-Number(a.ok)||(a.km===b.km?0:a.km-b.km)).map(x=>x.s)
}
function refreshTrust(){
 const centres=new Set(),pairs=new Set(),open=new Set()
 let latest=0
 for(const study of all)for(const site of study.sites){
  const date=siteCheck(study,site)
  if(!date||unnamedSite(site))continue
  const centre=/kinghorn/i.test(site.name)&&site.zip==='2010'?'Kinghorn 2010':[site.name,site.city,site.zip,site.state].join('|')
  const pair=study.id+'|'+centre
  centres.add(centre);pairs.add(pair)
  if(recruitmentChecks.get(site.key)===date)open.add(pair)
  latest=Math.max(latest,new Date(date).getTime())
 }
 homeEl('trustNumbers').hidden=!pairs.size
 homeEl('trustSites').textContent=centres.size
 homeEl('trustPairs').textContent=pairs.size
 homeEl('trustOpen').textContent=open.size
 homeEl('trustDate').textContent=latest?'Last 30 days · Latest check '+checkDate(latest)+'. Ask the team about places.':'Each check applies to one study at one centre.'
}
function refreshHome(){
 if(mode==='home'&&ready)refreshTrust()
 if(mode==='home'&&ready){
  setupTour()
  if(homeRoot.institutionData!==all){homeRoot.institutionData=all;setupInstitutions()}
 }
 if(mode!=='home')return
 const candidates=all.filter(s=>!bad(s,answers))
 const count=candidates.filter(accessFor).length
 homeEl('remoteSearch').hidden=!count
 homeEl('remoteSearch').textContent=count===1?'See study with remote or local visits →':'See '+count+' studies with remote or local visits →'
 if(homeCode){
  const treatment=candidates.filter(s=>s.type===choices[0])
  homeEl('ranges').querySelectorAll('small').forEach((node,i)=>{
   const n=treatment.filter(s=>s.sites.some(l=>l.review.available&&siteKm(l,homeCode)<=distances[i])).length
   node.textContent=ready?n+' treatment '+(n===1?'trial':'trials'):''
  })
 }
 const visible=candidates.filter(s=>s.sites.some(l=>l.review.available&&siteKm(l)<=radius()))
 const rows=choices.map(c=>visible.filter(s=>s.type===c))
 ;['tx','rs'].forEach((id,i)=>{
  homeEl(id).textContent=choices[i]+(ready?' ('+rows[i].length+')':'')
  homeEl(id).setAttribute('aria-pressed',homeType===i)
 })

 const active=rows[homeType]
 const cards=homeEl('cards')
 const focus=homeRoot.activeElement?.dataset.trial
 cards.replaceChildren()
 for(const [position,s] of homeOrder(active).slice(0,3).entries()){
  const open=s.sites.filter(l=>l.review.available&&siteKm(l)<=radius()).sort((a,b)=>siteKm(a)-siteKm(b))
  const proven=homeVerified(s).sort((a,b)=>siteKm(a)-siteKm(b)),nearby=proven.length?proven:open
  const sites=[...new Map(nearby.map(l=>[siteText(l),l])).values()]
  const box=document.createElement('article')
  box.innerHTML=studyIllustration([1,0,3][position],!!homeType)
  function add(tag,text){const n=document.createElement(tag);n.textContent=text;box.append(n);return n}
  function fact(tag,key,text){
   const el=add(tag,text)
   el.className='fact'
   if(tag==='p'){const copy=document.createElement('span');copy.textContent=text;el.replaceChildren(copy)}
   el.insertAdjacentHTML('afterbegin',studyIcon(key))
   return el
  }
  add('h3',s.name)
  if(accessFor(s))add('small',visitLabel(accessFor(s))).className='visitLine'
  const locationRow=fact('small','pin','')
  locationRow.classList.add('placeLine')
  if(proven.length)add('small','').outerHTML='<small class="verifiedLine">'+seal(true)+'<span>Verified with the site</span></small>'
  fact('p','flask',cardPlan(s)).classList.add('whatLine')
  fact('p','people','Who it’s for · '+audience(s).replace(/[.]+$/,'')+'.').classList.add('whoLine')
  const link=add('a','View study →')
  link.dataset.trial=s.id
  const currentSite=homeLocations(box,locationRow,sites,link,s.id,position)
  link.setAttribute('aria-label','View study · '+s.name)
  link.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault();chosen.set(s.id,currentSite());openHomeStudy(s,true)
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
 const nearby=all.filter(s=>s.type===choices[0]&&s.sites.some(l=>l.review.available&&siteKm(l,'2000')<=25)&&tests(s).some(t=>t[0]===0&&t[3](44)))
 const study=nearby.find(s=>s.id==='NCT07173751')||nearby[0]
 if(!study){area.hidden=true;return}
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
 const area=homeEl('institutions'),list=homeEl('instList')
 // Hospitals sharing a health service mark retain their individual site names.
 const entries=[
  ['Breast Cancer Trials','bct.webp'],['Peter MacCallum Cancer Centre','peter-mac.webp'],
  ['University of Sydney','usyd.svg'],['Sydney Adventist Hospital','sah.svg'],
  ['Monash University','monash.webp'],['Westmead Hospital','wslhd.webp',true],
  ['Linear Clinical Research','linear.svg'],['Royal North Shore Hospital','nslhd.webp',true],
  ['Macquarie University','macquarie.webp'],['Princess Alexandra Hospital','metro-south.webp',true],
  ['Monash Health','monash-health.webp'],['Liverpool Hospital','swslhd.webp',true],
  ['Sir Charles Gairdner Hospital','scgh.webp',true],['Blacktown Hospital','wslhd.webp',true]
 ].map(([name,image,caption])=>({name,image,caption,studies:all.filter(s=>[s.sponsor,...s.sites.map(siteLabel)].some(v=>v.toLowerCase().includes(name.toLowerCase())))})).filter(e=>e.studies.length)
 area.hidden=!entries.length
 list.replaceChildren()
 if(!entries.length)return
 const track=document.createElement('div')
 track.className='instTrack'
 track.style.setProperty('--cycle',entries.length*7+'s')
 const rolling=entries.length>4
 if(!rolling)track.classList.add('static')
 for(let copy=0;copy<(rolling?2:1);copy++){
  const group=document.createElement('div')
  group.className='instGroup'
  if(copy)group.setAttribute('aria-hidden','true')
  for(const {name,image,caption,studies} of entries){
   const button=document.createElement('button')
   button.type='button'
   if(copy)button.tabIndex=-1
   button.setAttribute('aria-label','View studies from '+name)
   const logo=document.createElement('img')
   logo.alt=caption?'':name
   logo.src='./institutions/'+image
   logo.draggable=false
   button.append(logo)
   if(caption)button.append(document.createTextNode(name))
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
   group.append(button)
  }
  track.append(group)
 }
 list.append(track)
}
function openHomeStudy(s,fromCard=false){
 category=choices.indexOf(s.type)
 history.replaceState({...history.state,homeScroll:scrollY,fromCard},'',location.href)
 history.pushState({study:s.id,fromHome:true},'',trialUrl(s.id))
 openTrial(s.id)
}

function homeSection(id){
 if(mode!=='home')homePage()
 jumpHome(id)
}
function startQuiz(){
 if(mode==='home'){
  const code=homeEl('postcode').value.trim()
  if(code&&(!/^\d{4}$/.test(code)||!postalPoints[code])){homeEl('search').requestSubmit();return}
  homeSearch(code,code===originCode()&&answers[5]!=null?answers[5]:distances.length-1,homeType)
 }
 else if(mode!=='list'||book)browse()
 const next=[0,1,2,3].find(i=>!(i in answers))
 history.replaceState(null,'',pageOf.quiz)
 if(next===undefined)return review()
 refine('',next)
}
