// Local language packs. Leave query state, input values and patient posts alone.
;(()=>{
const html=document.documentElement,key='eva-language',codes=['en','zh-Hans','zh-Hant','es']
const forum=location.pathname.startsWith('/community/')||location.pathname.startsWith('/c/')
const top=document.querySelector('.finderNav')||document.querySelector('.evaNav nav')||document.querySelector('#top>div')
if(!top)return
if(!document.querySelector('.evaLang')){
 if(!forum){const css=document.createElement('style');css.textContent="\nheader details.evaLang{position:relative;flex:none;padding:0;margin:0;background:none;color:#381c34;border:0;font:600 16px system-ui;letter-spacing:normal}\nbody>header:has(.evaLang[open]){z-index:1050}\nheader .evaLang summary{display:flex;align-items:center;justify-content:center;min-width:40px;min-height:44px;padding:0;cursor:pointer;list-style:none;color:inherit;background:none;font:inherit}\nheader .evaLang summary::-webkit-details-marker{display:none}\nheader .evaLang summary:after,header .evaLang summary span{display:none}\nheader .evaLang summary svg{width:18px;height:18px}\nheader .evaLang div{position:absolute;right:0;top:100%;background:white;padding:6px;width:192px;border:1px solid #eadfe2;border-radius:16px;box-shadow:0 10px 32px #381c3420;z-index:1051}\nbody header .evaLang div a{display:flex!important;align-items:center;justify-content:space-between;min-height:45px;padding:6px 12px;color:#381c34;font:500 16px system-ui;border:0;border-radius:10px;text-decoration:none}\nbody header .evaLang div a:is(:hover,:focus-visible,[aria-current]){background:#fff0ed;color:#901945}\nheader .evaLang [aria-current]:after{content:\"\u2713\"}\nheader .evaLang :focus-visible{outline:2px solid #98234d;outline-offset:1px}\n@media(max-width:390px){.finderNav .evaLang summary{min-width:34px}}\n\nbody header .logo, body header .evaLogo,body footer .logo,body footer .evaLogo {font-family:Georgia,serif!important;font-weight:700!important;letter-spacing:-.035em!important}\nheader .evaLang div{box-sizing:border-box}\n@media(max-width:630px){header .evaLang summary{min-width:32px}html[lang=es] .finderNav>a{font-size:13px;padding-inline:5px}html[lang=es] .finderNav{gap:3px}html[lang=es] header .logo svg{display:none}}\n@media(max-width:360px){html[lang=es] .finderNav>a{font-size:12px}}\nhtml:not([lang^=en]) :is(.trialTitle,.cardBrief,.trial,.patientOverview,.finderNav,.option){overflow-wrap:anywhere}\n";document.head.append(css)}
 const el=document.createElement('template');el.innerHTML="<details class=\"evaLang\"><summary aria-label=\"Language\" title=\"Language\"><svg aria-hidden=\"true\" width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><ellipse cx=\"12\" cy=\"12\" rx=\"4.4\" ry=\"10\"/><path d=\"M2 12h20\"/></svg><span hidden>Language</span></summary><div><a href=\"/\" lang=\"en\" hreflang=\"en\" aria-current=\"page\">English</a><a href=\"/es/\" lang=\"es\" hreflang=\"es\">Espa\u00f1ol</a><a href=\"/zh/\" lang=\"zh-Hans\" hreflang=\"zh-Hans\">\u7b80\u4f53\u4e2d\u6587</a><a href=\"/zh-hant/\" lang=\"zh-Hant\" hreflang=\"zh-Hant\">\u7e41\u9ad4\u4e2d\u6587</a></div></details>"
 top.insertBefore(el.content,top.querySelector('.quizCta')||null)
}
const menu=document.querySelector('.evaLang'),toggle=menu.querySelector('summary')
const original=new WeakMap(),packs=new Map()
let lang='en',dict={},briefs={},request=0
const norm=s=>s.trim().replace(/\s+/g,' ')
const lookup=s=>Object.hasOwn(dict,s)?dict[s]:null
function translate(s){
 if(lang==='en')return s
 const direct=lookup(s)
 if(direct)return direct
 const es=lang==='es',h=lang==='zh-Hant'
 let m=s.match(/^(.*?)( \(\d+\)| [→↗↓])$/)
 if(m)return translate(m[1])+m[2]
 if(s.startsWith('← '))return '← '+translate(s.slice(2))
 if(!s.startsWith('Recruiting in Australia as of ')&&!/^Show \d+ more ·/.test(s)&&s.includes(' · '))return s.split(' · ').map(translate).join(' · ')
 m=s.match(/^(\d+) of (\d+) (answered|complete|selected)$/)
 if(m)return (es?({answered:'Respuestas',complete:'Completado',selected:'Seleccionados'})[m[3]]:({answered:'已回答',complete:'已完成',selected:h?'已選':'已选'})[m[3]])+' '+m[1]+' / '+m[2]
 m=s.match(/^Phase (.+)$/)
 if(m)return es?'Fase '+m[1]:m[1]+' 期'
 m=s.match(/^Updated (.*)$/)
 if(m)return dict.Updated+' '+m[1]
 if(s.startsWith('Recruiting in Australia as of ')){
  const date=s.slice('Recruiting in Australia as of '.length).split(' · ')[0]
  return es?'En reclutamiento en Australia el '+date+' · ClinicalTrials.gov. Confirma las plazas antes de viajar.':(h?'澳洲招募中，截至 ':'澳大利亚招募中，截至 ')+date+' · ClinicalTrials.gov'+(h?'。出行前請確認名額。':'。出行前请确认名额。')
 }
 if(s.startsWith('Saved '))return dict.Saved+' '+s.slice(6)
 if(s.startsWith('Why we ask '))return dict['Why we ask']+' '+translate(s.slice(11))
 if(s.startsWith('Where to look '))return dict['Where to look']+' '+translate(s.slice(14))

 m=s.match(/^(Show |See all )?(\d+) (studies|study|trials?|questions?|years?)( or older| to explore so far\.)?$/)
 if(m){
  const [,action,n,unit,end]=m
  if(es)return (action?'Ver ':'')+n+' '+(/stud/.test(unit)?'estudios':/trial/.test(unit)?'ensayos':/year/.test(unit)?'años':'preguntas')+(end===' or older'?' o más':'')
  return (action?'查看':'')+n+(/stud/.test(unit)?' 项研究':/trial/.test(unit)?(h?' 項試驗':' 项试验'):/year/.test(unit)?(h?' 歲':' 岁'):(h?' 個問題':' 个问题'))+(end===' or older'?'或以上':'')
 }
 m=s.match(/^Show (\d+) more · (\d+) left/)
 if(m)return es?'Ver '+m[1]+' más · Quedan '+m[2]:('再看 '+m[1]+' 项 · 剩余 '+m[2]).replace('项',h?'項':'项').replace('余',h?'餘':'余')
 return s
}
function field(node,attr,value,custom){
 let record=original.get(node)
 if(!record){record={};original.set(node,record)}
 let old=record[attr]
 if(!old||old.out!==value)old=record[attr]={en:value}
 const plain=norm(old.en)
 const translated=custom??translate(plain)
 const next=lang==='en'||translated===plain?old.en:old.en.replace(/^(\s*)([\s\S]*?)(\s*)$/,(_,a,b,c)=>a+translated+c)
 old.out=next
 if(value!==next){if(attr==='text')node.data=next;else node.setAttribute(attr,next)}
}
const skip='style,script,svg,textarea,template,noscript,code,[contenteditable],.evaLang div,.definition,[translate=no]'
function source(node){return original.get(node)?.text?.en??node.data}
function group(el){
 const nodes=[]
 function collect(n){
  if(n.nodeType===3)nodes.push(n)
  else if(n.nodeType===1&&!n.matches('.definition,svg,.openTitle,style,script'))for(const child of n.childNodes)collect(child)
 }
 collect(el)
 if(!nodes.length||el.matches('h1,h2,h3')&&el.querySelector('button:not(.openTitle,.medicalWord)'))return false
 const en=norm(nodes.map(source).join(''))
 let text=lookup(en)
 const id=el.closest('[data-study]')?.dataset.study||el.closest('article')?.querySelector('a[data-trial]')?.dataset.trial||new URLSearchParams(location.search).get('id')||location.hash.slice(1).split('~')[0]
 const staticId=location.pathname.match(/^\/studies\/(nct\d+)/i)?.[1].toUpperCase()
 const row=briefs[id||staticId]
 if(row){
  if(el.matches('.cardBrief>div:first-child'))text=dict['What it is']+' · '+row[0]
  if(el.matches('p.fact>span'))text=el.parentNode===el.closest('article').querySelector('p.fact')?row[0]:dict['Who it’s for']+' · '+row[1]
  if(el.matches('p.studyIntro'))text=row[0]
  if(el.matches('.audience p'))text=row[1]
  if(el.matches('.patientOverview>p:first-of-type'))text=row[0]
  if(el.matches('.patientOverview>ul>li:first-child'))text=row[el.parentNode===el.closest('.patientOverview').querySelector('ul')?1:2]
 }
 if(!text&&lang!=='en')return false
 if(lang==='en'&&!nodes.some(n=>original.has(n)))return false
 for(const a of el.querySelectorAll('.openTitle'))field(a,'aria-label',a.getAttribute('aria-label'))
 for(const [i,n] of nodes.entries())field(n,'text',n.data,i===0?text:'')
 for(const word of el.querySelectorAll('.wordPair'))word.hidden=lang!=='en'&&!word.querySelector('.medicalWord')?.textContent
 return true
}
function scan(el){
 if(!el)return
 if(el.nodeType===3){field(el,'text',el.data);return}
 if(el.nodeType===1){
  if(el.matches(skip))return
  if(el.matches('option:not([value])')&&lookup(el.textContent.trim()))el.value=el.value
  for(const a of ['placeholder','title','aria-label'])if(el.hasAttribute(a))field(el,a,el.getAttribute(a))
  if(el.matches('.openTitle'))return
  if(el.matches('article')&&el.querySelector('h3 a[href^="/studies/"]')){
   const sid=el.querySelector('h3 a').pathname.split('/')[2]?.toUpperCase()
   if(briefs[sid]&&el.lastElementChild?.tagName==='SMALL'&&el.lastChild.nodeType===3){
    for(const child of el.children)scan(child)
    field(el.lastChild,'text',el.lastChild.data,briefs[sid][1])
    return
   }
  }
  if(el.matches('p.studyIntro,.audience p,.trialTitle,.cardBrief>div,.patientOverview>p,.patientOverview li,p.fact>span,h1:not(:has(br)),h2,h3,legend,.questionText')||el.querySelector(':scope > .wordPair')){
   if(group(el))return
  }
  if(el.shadowRoot){observe(el.shadowRoot);scan(el.shadowRoot)}
 }
 for(const n of el.childNodes)scan(n)
}
function paint(){
 observer.disconnect()
 if(forum){
  const bar=document.querySelector('#top>div')
  if(bar&&!menu.isConnected)bar.append(menu)
  for(const x of document.querySelectorAll('#top,footer,#tabs,#side,.forumHelp,#main>.empty,.skip,.boardTop,.boards h2,.boardEmpty,.boardLoading,#main form label,#main form button,#main form input,#main>h1'))scan(x)
 }
 else scan(document.body)
 scan(document.querySelector('title'))
 toggle.querySelector('span').textContent=translate('Language')
 toggle.title=toggle.ariaLabel=translate('Language')
 for(const a of menu.querySelectorAll('a'))if(a.lang===lang)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 for(const x of document.querySelectorAll('.patientOverview,.resultBar,main>.audience,dialog:has(.answerChoice)')){
  let note=x.querySelector('.translationNotice')
  if(lang==='en'){note?.remove();continue}
  if(!note){note=document.createElement('small');note.className='translationNotice';x.append(note)}
  note.textContent=dict['Translation pending clinical review']
 }
 observe(document.body)
}
const observer=new MutationObserver(()=>{if(lang!=='en'||forum&&!menu.isConnected)paint()})
function observe(root){if(lang!=='en'||forum)observer.observe(root,{childList:true,subtree:true,characterData:true})}
const toolPath=location.pathname.match(/^\/(?:(zh|zh-hant)\/)?tools\/([^/]+\/)?$/)
const fixedLocale=toolPath?.[1]==='zh'?'zh-Hans':toolPath?.[1]==='zh-hant'?'zh-Hant':''
async function change(code,persist){
 if(toolPath&&((fixedLocale&&fixedLocale!==code)||(!fixedLocale&&code.startsWith('zh')))){
  const prefix=code==='zh-Hans'?'/zh':code==='zh-Hant'?'/zh-hant':''
  const target=toolPath[2]?prefix+'/tools/'+toolPath[2]:prefix?prefix+'/tools/':'/explore/'
  try{localStorage.setItem(key,code)}catch{}
  location.replace(target+(prefix?'':'?lang='+code)+location.hash)
  return
 }
 if(!codes.includes(code))return
 const token=++request
 try{
  if(code!=='en'&&!packs.has(code)){
   const res=await fetch('/locales/'+code+'.json')
   if(!res.ok)throw Error()
   packs.set(code,await res.json())
  }
 }catch{if(token===request){menu.open=true;toggle.title='Language unavailable. Please retry.'}return}
 if(token!==request)return
 lang=code;dict=packs.get(code)?.ui||{};briefs=packs.get(code)?.briefs||{}
 // Keep matching previously entered search terms when switching back to English.
 window.evaSearchText=(study,word)=>{
  for(const pack of packs.values()){
   const translated=[pack.ui[study.name],...(pack.briefs[study.id]||[])].join(' ')
   if(searchKey(translated).includes(word))return true
  }
  return false
 }
 html.lang=code==='en'?'en-AU':code
 if(persist)try{localStorage.setItem(key,code)}catch{}
 paint()
}
menu.addEventListener('click',e=>{
 const a=e.target.closest('a[lang]')
 if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return
 e.preventDefault();menu.open=false;toggle.focus({preventScroll:true});change(a.lang,true)
})
for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{if(!menu.contains(e.target))menu.open=false})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;toggle.focus()}})
function restore(){
 let code
 try{code=localStorage.getItem(key)}catch{}
 const url=new URL(location.href),chosen=url.searchParams.get('lang')
 if(codes.includes(chosen)){url.searchParams.delete('lang');history.replaceState(history.state,'',url);change(chosen,true)}
 else if(fixedLocale)change(fixedLocale,true)
 else if(code&&code!==lang)change(code,false)
}
if(forum)observe(document.body)
restore()
window.addEventListener('pageshow',e=>{if(e.persisted){menu.open=false;restore()}})
})()

// Public support is available even when sign-in fails.
;(()=>{
 const copy={
  en:['Feedback and requests','Email us anytime. Please leave out medical details and login codes.'],
  'zh-Hans':['反馈与请求','欢迎随时来信。请勿提供医疗信息或登录验证码。'],
  'zh-Hant':['意見與需求','歡迎隨時來信。請勿提供醫療資訊或登入驗證碼。'],
  es:['Comentarios y solicitudes','Escríbenos cuando quieras. No incluyas datos médicos ni códigos de acceso.']
 }
 const footer=document.querySelector('#evaFooter, body > footer, footer')
 if(!footer||footer.querySelector('[data-eva-support]'))return
 const host=footer.querySelector('.footQuiz')?.parentElement?.nextElementSibling||footer
 const box=document.createElement('div'),title=document.createElement('strong'),link=document.createElement('a'),note=document.createElement('small')
 box.dataset.evaSupport=''
 box.style.cssText='flex-basis:100%;min-width:0;max-width:100%;margin-block:1em;line-height:1.5;overflow-wrap:anywhere'
 link.textContent='support@evahealth.com.au'
 link.href='mailto:'+link.textContent
 link.style.cssText='display:flex;align-items:center;min-height:44px;text-decoration:underline;overflow-wrap:anywhere;white-space:normal;color:inherit'
 note.style.cssText='display:block;font-size:14px;color:inherit;white-space:normal'
 function render(){
  const [heading,body]=copy[document.documentElement.lang]||copy.en
  title.textContent=heading
  note.textContent=body
 }
 render()
 box.append(title,link,note)
 host.append(box)
 new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
})()
