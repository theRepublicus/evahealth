;(()=>{
const data={"links": [["/tools/breast-screening/", "Find free breast screening"], ["/tools/pathology-report/", "Understand a pathology report"], ["/tools/care-finder/", "Find a breast cancer care team"], ["/tools/appointment-questions/", "Prepare questions for your doctor"], ["/tools/travel-costs/", "Estimate trial travel costs"], ["/resources/", "Find breast cancer support"], ["/tools/breast-cancer-statistics/", "Compare breast cancer rates by age"], ["/tools/trial-access/", "Explore trial access by state"], ["/research/state-of-breast-cancer/", "See where treatment is heading"], ["/treatments/", "Explore new treatment trials"], ["/research/", "Browse other breast cancer studies"], ["/anzctr/", "Search Australian trial registrations"]], "areas": {"NSW": 59, "VIC": 54, "WA": 35, "QLD": 31, "SA": 27, "TAS": 4, "ACT": 1, "NT": 1}, "allTrials": 88, "date": "2026-12-25", "stats": {"source": "https://www.aihw.gov.au/getContentAsset/38506d8d-6008-4146-aade-1614c7f47ba5/dfc3d011-8f63-43f6-9ed8-4b444333a1d0/CDiA-2026-Book-1a-Cancer-incidence-age-standardised-rates-5-year-age-groups.xlsx", "observed": 2022, "projected": 2026, "Actual": {"total": 19674, "ages": {"00-04": [0, 0], "05-09": [0, 0], "10-14": [0, 0], "15-19": [0, 0], "20-24": [12, 1.5], "25-29": [72, 8], "30-34": [268, 27.7], "35-39": [634, 66.4], "40-44": [1045, 121.1], "45-49": [1791, 218.6], "50-54": [2250, 267.9], "55-59": [2163, 277.2], "60-64": [2498, 325.7], "65-69": [2524, 373.6], "70-74": [2446, 412], "75-79": [1631, 359.1], "80-84": [1203, 394.2], "85-89": [698, 361.9], "90+": [439, 317]}}, "Projections": {"total": 20656, "ages": {"00-04": [0, 0], "05-09": [0, 0], "10-14": [0, 0], "15-19": [0, 0], "20-24": [15, 1.7], "25-29": [92, 9.2], "30-34": [304, 29], "35-39": [659, 63.7], "40-44": [1156, 117.5], "45-49": [1812, 210.7], "50-54": [2180, 259.6], "55-59": [2106, 257.5], "60-64": [2366, 302.4], "65-69": [2599, 351.9], "70-74": [2626, 411.7], "75-79": [1978, 359.2], "80-84": [1503, 411.7], "85-89": [815, 364.7], "90+": [445, 302.5]}}, "updated": "2026-12-25"}, "roles": {"Breast surgeon": 271, "Medical oncologist": 129, "Radiation oncologist": 84, "General surgeon": 82}, "answers": ["Start with two questions. Where is the cancer, and what do the test results say about how it grows?", "Researchers are testing whether a change in a gene called PIK3CA could help guide the first treatment for advanced cancer.", "What can you try if a medicine that targets HER2 stops working?", "Some medicines use small amounts of HER2 to deliver chemotherapy to cancer cells. This is why your team may ask for the exact HER2 test score.", "When invasive cancer remains after treatment and surgery, researchers are looking for better ways to reduce the chance it returns.", "Some studies ask whether treating less tissue can control cancer just as well and reduce lasting changes to the breast.", "Ask if the treatment suits you, if it’s approved in Australia, where you can get it and what it costs."], "sections": ["What matters for my diagnosis?", "Hormone-sensitive cancer and gene changes", "HER2-positive cancer after previous treatment", "Why a low HER2 result can matter", "Triple-negative cancer after surgery", "Could a smaller area need radiation?", "Can I get this treatment in Australia?"], "topics": {"New treatments": 58, "General research": 16}, "catalogue": 441, "support": 58}
const {links,stats,areas}=data
const titles=['Free breast screening','Pathology reports','Care teams','Appointment questions','Travel costs','Support services','Breast cancer by age','Trial access by state','Treatment research','New treatment trials','Other breast cancer studies','Australian trial register']
const hints=['Age guide','Example report','Specialist directory','Checklist','Cost calculator','Directory','AIHW data','Two registries','Reading guide','Study directory','Study directory','ANZCTR']
const icons=['M3 6h18v15H3zM7 3v5m10-5v5M3 11h18M8 16h3','M5 2h10l4 4v16H5zM9 10h6m-6 4h6m-6 4h3','M16 21a7 7 0 0 0-14 0M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8m9 4v6m-3-3h6','M4 4h16v16H4zM8 12l3 3 5-6','M4 4h16v16H4zM8 8h8M8 12h1m5 0h1m-7 4h1m5 0h1','M12 21L3 12C-2 4 8 0 12 7 16 0 26 4 21 12Z','M3 3v18h18M8 16v-4m5 4V8m5 8V4','M12 22S4 14 4 10a8 8 0 0 1 16 0c0 4-8 12-8 12M12 7a3 3 0 1 0 .01 6A3 3 0 0 0 12 7','M12 6Q6 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15','M8 3h8m-6 0v7L3 21h18L14 10V3m-7 12h10','M3 12h5l3-8 4 16 2-8h4','M4 4h16v16H4zM4 9h16M9 9v11']
const css=`
:host{display:block;--wine:#92234e;--ink:#351e34;--line:#e8dfe4;color:var(--ink);font:16px/1.45 system-ui,sans-serif}
*{box-sizing:border-box}button,a,input{font:inherit;color:inherit}button,a{cursor:pointer}button{background:none;border:none;padding:0}button:focus-visible,a:focus-visible,input:focus-visible{outline:3px solid #a82455;outline-offset:2px}
.frame{width:min(88%,1200px);margin:48px auto}.head,.switch,.stat,.entry,.split,.bar{display:flex;align-items:center;gap:12px}.head,.split{justify-content:space-between;flex-wrap:wrap}
h2{font:400 clamp(30px,3vw,44px)/1.15 EvaSerif,Georgia,serif;margin:0}.switch{background:#f1e8eb;border-radius:28px;padding:4px;gap:3px}.switch button{border-radius:23px;min-height:44px;padding:0 22px;font-weight:650}.switch [aria-pressed=true]{color:white;background:var(--ink)}
.board{display:grid;grid-template-columns:minmax(300px, .9fr) minmax(0,1.25fr);gap:22px;margin-top:22px}
.list,.panel{background:white;border:1px solid var(--line);border-radius:22px;padding:8px;min-width:0}
.entry{padding:12px;text-align:left;width:100%;min-height:74px;border-radius:15px;line-height:1.35;font-weight:640}
.entry+.entry{border-top:1px solid #f5eff1}.entry:hover{background:#fff7f5}.entry[aria-pressed=true]{background:#f9e7ec;color:#851b46}
svg{width:40px;height:40px;padding:9px;flex:none;background:#f7f1ec;color:var(--wine);border-radius:12px}.entry[aria-pressed=true] svg{background:white}
.entry small{display:block;font-size:13px;color:#695966;font-weight:450;margin-top:4px}.arrow{margin-left:auto;color:var(--wine);font-size:20px}
.panel{padding:clamp(18px,2.5vw,34px);background:linear-gradient(140deg,#fff0e6,#fffafa 75%);display:flex;flex-direction:column;gap:14px;align-items:stretch}
h3{font-size:clamp(21px,2vw,26px);margin:0;letter-spacing:-.03em;line-height:1.25}p{margin:0}small,.sub{font-size:14px;color:#685564}
.go{margin-top:auto;background:var(--ink);color:white;text-decoration:none;font-weight:600;display:flex;justify-content:space-between;align-items:center;gap:16px;border-radius:14px;padding:14px 18px}
.go:hover{background:var(--wine)}strong{font-size:clamp(28px,3.2vw,42px);letter-spacing:-.04em;font-variant-numeric:tabular-nums;line-height:1.2}
.choices{display:flex;gap:6px;flex-wrap:wrap}.choices button,.tick{min-height:44px;background:white;padding:8px 12px;border:1px solid #ddcbd5;border-radius:12px;font-weight:600;font-size:14px}
.choices button[aria-pressed=true]{color:white;background:var(--wine);border-color:var(--wine)}
.bars{display:flex;align-items:end;gap:3px;height:148px;border-bottom:1px solid #ac95a0}
.bars button{height:100%;flex:1;display:flex;align-items:end;min-width:0}
.bars i,.measure i{display:block;background:#c98b9f;border-radius:6px 6px 0 0;width:100%;min-height:3px}
.bars button:is(:hover,[aria-pressed=true]) i{background:var(--wine)}
.bar{width:100%;min-height:32px;gap:10px;font-size:14px;text-align:left}.bar b{width:42px;flex:none}.bar span{width:34px;text-align:right}.measure{flex:1;height:10px;background:#f0dee2;border-radius:8px}.measure i{border-radius:8px;background:#9c3158}.bar:hover .measure i{background:#17755f}
.tile{padding:16px;background:#fff;border:1px solid var(--line);border-radius:16px}
.tile p+p{margin-top:10px}.dots{display:grid;grid-template-columns:repeat(20,1fr);gap:5px;margin:16px 0}.dots i{aspect-ratio:1;border-radius:50%;background:#e5dbe0}.dots .on{background:#a12c56}
input{accent-color:var(--wine)}input[type=range]{width:100%;height:38px;margin:0}
.tick{display:flex;align-items:center;gap:10px;cursor:pointer}.tick input{width:19px;height:19px;flex:none}
@media(prefers-reduced-motion:no-preference){.bars i,.measure i{transition:height .25s,width .25s}.go{transition:background .2s}}
@media(max-width:800px){.frame{width:90%;margin:26px auto}.board{display:block;margin-top:14px}.list{padding:5px}.panel{margin:4px 0 10px;padding:16px;border-radius:15px;gap:12px}.head{gap:16px}.switch{width:100%}.switch button{flex:1;padding:0 12px}.entry{min-height:64px;padding:10px;font-size:15px}.bars{gap:2px;height:118px}.dots{gap:3px}.arrow{transform:rotate(90deg)}.entry[aria-pressed=true] .arrow{transform:rotate(-90deg)}}
:host([single]) .panel{margin:18px 0 26px}:host([single]) .frame{width:100%;margin:0}
@media print{.frame{display:none}}
`
const fmt=n=>n.toLocaleString('en-AU')
const gauge=n=>'<div class="measure"><i style="width:'+n+'%"></i></div>'
const bars=obj=>Object.entries(obj).map(([k,v])=>'<div class="bar"><b style="width:auto">'+k+'</b>'+gauge(100*v/Math.max(...Object.values(obj)))+'<span>'+v+'</span></div>').join('')
class Explorer extends HTMLElement{
 connectedCallback(){
 if(this.shadowRoot)return
 const r=this.attachShadow({mode:'open'}),single=this.hasAttribute('single')
 const directory=location.pathname.endsWith('/explore/')
 const defaultGroup=()=>location.hash==='#research'?1:0
 const previous=history.state?.evaTool
 const restore=directory&&Number.isInteger(previous)&&previous>=0&&previous<12&&Math.floor(previous/6)===defaultGroup()
 let current=single?Number(this.getAttribute('single')):restore?previous:defaultGroup()*6
 const narrow=matchMedia('(max-width:800px)')
 r.innerHTML='<style>'+css+'</style><div class="frame">'+(single?'':'<div class="head"><h2>Explore Eva</h2><div class="switch"><button>Tools</button><button>Research</button></div></div><div class="board"><div class="list"></div></div>')+'</div>'
 const panel=document.createElement('div')
 panel.className='panel'
 panel.id='preview'
 const q=s=>panel.querySelector(s)
 function draw(i){
 current=i
 panel.innerHTML='<h3>'+titles[i]+'</h3><div class="body"></div>'+(single?'':'<a class="go" href="'+links[i][0]+'">'+links[i][1]+' <span aria-hidden="true">→</span></a>')
 const box=q('.body')
 box.style.display='grid';box.style.gap='12px'
 function choices(items,fn,start=0){
 box.innerHTML='<div class="choices">'+items.map(x=>'<button>'+x+'</button>').join('')+'</div><div class="tile" aria-live="polite"></div>'
 const buttons=box.querySelectorAll('button')
 function set(j){buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===j));q('.tile').innerHTML=fn(j)}
 buttons.forEach((b,k)=>b.onclick=()=>set(k));set(start)
 }
 if(i===6){
 let chosen=12
 const ages=Object.keys(stats.Actual.ages)
 const render=j=>{
 const values=(j?stats.Projections:stats.Actual).ages
 return '<div class="split"><strong id="rate"></strong><b id="age"></b></div><p class="sub">New cases per 100,000 Australian women</p><div class="bars">'+ages.map((a,k)=>'<button aria-label="Ages '+a+', '+values[a][1]+' per 100,000" title="'+a+' · '+values[a][1]+'"><i style="height:'+100*values[a][1]/Math.max(...Object.values(values).map(v=>v[1]))+'%"></i></button>').join('')+'</div><div class="split sub"><span>0–4</span><span>Age in years</span><span>90+</span></div><input aria-label="Age group" id="scrub" type="range" min="0" max="18" step="1"><p id="cases"></p>'}
 let mode=0
 function show(k){chosen=k;const a=ages[k],v=(mode?stats.Projections:stats.Actual).ages[a]
 q('#scrub').value=k;q('#scrub').setAttribute('aria-valuetext',a);q('#scrub').oninput=e=>show(+e.target.value)
 q('#rate').textContent=v[1].toFixed(1);q('#age').textContent='Ages '+a.replace('-','–')
 q('#cases').textContent=fmt(v[0])+(mode?' projected':' recorded')+' cases in this age group.'
 panel.querySelectorAll('.bars button').forEach((b,j)=>{b.setAttribute('aria-pressed',k===j);b.onclick=()=>show(j);b.onpointerenter=e=>{if(e.pointerType==='mouse')show(j)}})}
 choices([stats.observed+' observed',stats.projected+' projected'],j=>{mode=j;queueMicrotask(()=>show(chosen));return render(j)})
 box.insertAdjacentHTML('beforeend','<small>Choose a bar to compare ages. Source · AIHW, Cancer data in Australia. Population rates can’t predict individual risk.</small>')
 }else if(i===7){
 box.innerHTML='<p><strong>'+data.allTrials+'</strong> distinct studies · '+data.date+'</p><div class="tile">'+Object.entries(areas).map(([k,v])=>'<button class="bar"><b>'+k+'</b>'+gauge(v/Math.max(...Object.values(areas))*100)+'<span>'+v+'</span></button>').join('')+'</div><small>Studies can appear in several states. Listings don’t confirm local openings.</small>'
 box.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{const key=Object.keys(areas)[j];if(single){document.querySelector('a[href="#list'+key+'"]').click()}else{q('.go').href=links[i][0]+'#list'+key;q('.go').textContent='See '+areas[key]+' studies in '+key+' →'}})
 }else if(i===0){
 choices(['Under 40','40–49','50–74','75+'],j=>'<b>'+['Ask your GP','Book directly','Invitations every two years','Book directly'][j]+'</b><p>'+['Routine BreastScreen starts at 40.','Women without symptoms can request a free screen.','Women without symptoms can book even if their letter hasn’t arrived.','Women without symptoms can ask about continuing free screening.'][j]+'</p>',2)
 box.insertAdjacentHTML('beforeend','<p>New lump or breast change? See your GP promptly. Don’t wait for screening.</p>')
 }else if(i===1){
 choices(['ER · 90%','PR · 40%'],j=>'<strong>'+(j?40:90)+' of 100</strong><div class="dots" aria-hidden="true">'+Array.from({length:100},(_,k)=>'<i class="'+(k<(j?40:90)?'on':'')+'"></i>').join('')+'</div>In this example, the coloured dots show cells that tested positive for '+(j?'progesterone':'oestrogen')+' receptors.')
 box.insertAdjacentHTML('afterbegin','<small>Sample report · Each dot represents one cancer cell.</small>')
 }else if(i===2){
 box.innerHTML='<p>Specialists listed in Eva’s directory</p><div class="tile">'+bars(data.roles)+'</div><small>Four most common roles. Some specialists have more than one role.</small>'
 }else if(i===3){
 box.innerHTML='<p>Choose questions in the appointment planner and print them or save a PDF to take with you.</p><div class="tile"><b>Questions you might want to ask</b><ul><li>What are my other treatment options?</li><li>What side effects might I experience?</li><li>How often would I need to visit the hospital?</li></ul></div>'
 }else if(i===4){
 box.innerHTML='<small>Example budget · Australian dollars</small><strong aria-live="polite"></strong><label>Visits <b></b><input type="range" min="1" max="20" value="4"></label><label>Return travel per visit <b></b><input type="range" min="0" max="200" step="5" value="30"></label><p class="sub">Add parking and overnight stays in the full calculator.</p>'
 box.oninput=()=>{const [a,b]=box.querySelectorAll('input');a.previousElementSibling.textContent=a.value;b.previousElementSibling.textContent='$'+b.value;q('strong').textContent='$'+fmt(a.value*b.value)};box.oninput()
 }else if(i===5){
 box.innerHTML='<strong>'+data.support+' resources</strong><p>Find support by topic. Start with what you need today.</p><div class="tile"><p>01　New diagnosis</p><p>02　Treatment and care</p><p>03　Life after treatment</p></div>'
 }else if(i===8){
 choices(['Diagnosis','Hormones','HER2+','HER2-low','Triple-negative','Radiation','Access'],k=>'<small>TOPIC '+(k+1)+' / '+data.sections.length+'</small><p><b>'+data.sections[k]+'</b></p><a href="'+links[8][0]+'#'+['diagnosis','hormone-sensitive','her2-positive','her2-low','triple-negative','radiation','access'][k]+'">Read this section →</a>')
 }else if(i===9||i===10){
 const cat=i===9?'New treatments':'General research'
 box.innerHTML='<strong>'+data.topics[cat]+' studies</strong><div class="tile">'+bars(data.topics)+'</div><small>Eva’s ClinicalTrials.gov directory · '+data.date+'. ANZCTR registrations are listed separately.</small>'
 }else box.innerHTML='<strong>'+fmt(data.catalogue)+' records</strong><p>Explore Australian registrations, including past research.</p><div class="tile"><p>Search by trial ID, title or sponsor</p><p>↓</p><p>Filter by status and state</p></div>'
 }
 if(single){
 r.querySelector('.frame').append(panel);draw(current)
 if(current===4&&this.hasAttribute('budget')&&this.nextElementSibling){
  const next=this.nextElementSibling
  next.addEventListener('click',()=>{
   try{sessionStorage.setItem('eva.travel.preview',JSON.stringify([...panel.querySelectorAll('input')].map(x=>x.valueAsNumber)))}catch{}
  })
 }
 const series=document.getElementById('series')
 if(series&&current===6){
  const opts=panel.querySelectorAll('.choices button')
  opts.forEach((b,i)=>b.addEventListener('click',()=>{series.selectedIndex=i;series.onchange()}))
  series.addEventListener('change',()=>opts[series.selectedIndex].click())
 }
 return
}
 const list=r.querySelector('.list'),board=r.querySelector('.board'),tabs=r.querySelectorAll('.switch button')
 function place(){if(narrow.matches)list.querySelector('.entry[aria-pressed=true]').after(panel);else board.append(panel)}
 function switchGroup(group,selected=group*6){
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===group))
 list.replaceChildren()
 for(let i=group*6;i<group*6+6;i++){
 const btn=document.createElement('button')
 btn.className='entry';btn.setAttribute('aria-pressed',i===selected)
 btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg><span>'+titles[i]+'<small>'+hints[i]+'</small></span><span class="arrow" aria-hidden="true">›</span>'
 btn.onclick=()=>{if(directory)history.replaceState({...history.state,evaTool:i},'');list.querySelectorAll('.entry').forEach(b=>b.setAttribute('aria-pressed',b===btn));draw(i);place();if(narrow.matches)btn.scrollIntoView({block:'start'})}
 btn.style.scrollMarginTop='84px';btn.setAttribute('aria-controls','preview');list.append(btn)
 }
 draw(selected);place()
 }
 tabs.forEach((b,i)=>b.onclick=()=>switchGroup(i))
 switchGroup(Math.floor(current/6),current)
 if(directory){
   window.addEventListener('hashchange',()=>switchGroup(defaultGroup()))
   tabs.forEach((b,i)=>b.addEventListener('click',()=>history.replaceState({...history.state,evaTool:i*6},'',i?'#research':'#tools')))
 }
 this.onResize=place;narrow.addEventListener('change',place)
 if(this.nextElementSibling?.classList.contains('resourceGroups'))this.nextElementSibling.style.display='none'
 }
 disconnectedCallback(){if(this.onResize)matchMedia('(max-width:800px)').removeEventListener('change',this.onResize)}
}
customElements.define('eva-explorer',Explorer)
customElements.define('eva-path',class extends HTMLElement{
 connectedCallback(){
  if(this.shadowRoot)return
  const root=this.attachShadow({mode:'open'})
  root.innerHTML=`<style>
  *{box-sizing:border-box}section{padding:clamp(18px,3vw,32px);border-radius:24px;background:#fff0e8;color:#361b31;font:1rem/1.55 system-ui}
  h3{font:650 1.4rem/1.25 system-ui;letter-spacing:-.025em;margin:0 0 16px}
  label{display:block;font-weight:600}select{width:100%;font:inherit;color:inherit;background:white;border:1px solid #bfa6ac;border-radius:14px;padding:12px;margin-top:6px}
  h4{font-size:1.15rem;line-height:1.35;margin:20px 0 6px}p{margin:0 0 12px}
  a{display:inline-flex;align-items:center;color:#901845;min-height:44px;font-weight:600;text-underline-offset:4px}
  #read{padding:10px 18px;background:#941949;color:white;text-decoration:none;border-radius:28px;margin:4px 0}
  a:focus-visible,select:focus-visible{outline:3px solid #391b33;outline-offset:3px}
  </style><section><h3>What are researchers studying?</h3><label>Choose a topic<select></select></label>
  <div aria-live="polite"><h4></h4><p></p></div><a id="read">Read this section →</a><br><a id="next"></a></section>
  <a href="/explore/#research">Explore all research →</a>`
  const get=s=>root.querySelector(s),menu=get('select')
  const topics=['Understanding a diagnosis','Hormone-sensitive cancer','HER2-positive cancer','HER2-low cancer','Triple-negative cancer','Radiation therapy','Access in Australia']
  const anchors=['diagnosis','hormone-sensitive','her2-positive','her2-low','triple-negative','radiation','access']
  topics.forEach(t=>menu.add(new Option(t)))
  function choose(){
   const i=menu.selectedIndex
   get('h4').textContent=data.sections[i]
   get('p').textContent=data.answers[i]
   get('#read').href=links[8][0]+'#'+anchors[i]
   const target=['','er','her2','her2'][i]
   get('#next').href=i<4?links[1][0]+(target?'#'+target:''):i===6?links[4][0]:links[3][0]
   get('#next').textContent=i<4?'See '+(target?target.toUpperCase()+' in ':'')+'a sample report →':i===6?'Estimate travel costs →':'Prepare questions for my doctor →'
  }
  menu.onchange=choose;choose()
 }
})
})()
