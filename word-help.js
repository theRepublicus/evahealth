// Define terms in reading text, leaving links, controls and the original wording intact.
function enableWordHelp(root){
 if(!root)return
 const style=document.createElement('style')
 style.textContent=`button.evaTerm{all:unset!important;display:inline!important;color:inherit!important;font:inherit!important;letter-spacing:inherit!important;cursor:help!important;text-decoration:underline dotted #a82755!important;text-underline-offset:.18em!important}button.evaTerm:is(:focus-visible,:hover,[aria-expanded=true]){background:#ffebf2!important;color:#441a31!important;text-decoration-style:solid!important}button.evaTerm:focus-visible{outline:2px solid #992256!important}`
 ;(root.host?root:document.head).append(style)
 const tip=document.createElement('div')
 tip.setAttribute('role','tooltip')
 tip.id=root.host?'homeWordInfo':'pageWordInfo'
 tip.style.cssText='position:fixed;z-index:2147483647;width:min(310px,calc(100vw - 24px));box-sizing:border-box;max-height:45vh;overflow:auto;padding:14px 17px;border-radius:14px;color:white;background:#381f35;font:16px/1.45 system-ui,sans-serif;box-shadow:0 6px 24px #31152433'
 let active,pinned,timer
 function close(){
  clearTimeout(timer)
  if(!active)return
  active.setAttribute('aria-expanded','false')
  active.removeAttribute('aria-describedby')
  active=null;pinned=false;tip.remove()
  document.removeEventListener('pointerdown',outside,true)
  document.removeEventListener('keydown',escape)
  window.removeEventListener('scroll',move,true)
  window.removeEventListener('resize',move)
 }
 function escape(e){if(e.key==='Escape')close()}
 function outside(e){if(!e.composedPath().includes(active)&&!e.composedPath().includes(tip))close()}
 function move(){
  if(!active)return
  const r=active.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight
  if(!r.width||r.top>innerHeight||r.bottom<0)return close()
  tip.style.left=Math.max(12,Math.min(innerWidth-w-12,r.left+(r.width-w)/2))+'px'
  tip.style.top=Math.max(8,r.bottom+h+16<=innerHeight?r.bottom+8:r.top-h-8)+'px'
 }
 function show(b){
  clearTimeout(timer)
  if(b===active)return
  close()
  active=b
  const [,label,copy]=patientTerms[b.dataset.word]
  const title=document.createElement('strong')
  title.textContent=label
  tip.replaceChildren(title,document.createElement('br'),copy)
  document.body.append(tip)
  b.setAttribute('aria-describedby',tip.id)
  b.setAttribute('aria-expanded','true')
  move()
  document.addEventListener('pointerdown',outside,true)
  document.addEventListener('keydown',escape)
  window.addEventListener('scroll',move,true)
  window.addEventListener('resize',move)
 }
 function leave(){if(!pinned)timer=setTimeout(close,210)}
 tip.onpointerenter=()=>clearTimeout(timer)
 tip.onpointerleave=leave
 function mark(node){
  if(!node.parentElement||node.parentElement.closest('#notes h2,#notes section>b,.credits,a,button,label,svg,summary,select,textarea,noscript,script,style,.site,small.fact,[contenteditable]'))return
  const text=node.data
  let end=0,fragment
  for(const m of text.matchAll(termPattern)){
   fragment??=document.createDocumentFragment()
   const b=document.createElement('button')
   b.type='button';b.className='evaTerm';b.textContent=m[0]
   b.dataset.word=m.slice(1).findIndex(Boolean)
   b.setAttribute('aria-expanded','false')
   b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!pinned)show(b)}
   b.onpointerleave=leave
   b.onfocus=()=>show(b)
   b.onblur=()=>{if(active===b)close()}
   b.onclick=e=>{
    e.preventDefault();e.stopPropagation()
    if(active===b&&pinned)return close()
    show(b);pinned=true
   }
   fragment.append(text.slice(end,m.index),b)
   end=m.index+m[0].length
  }
  if(fragment){fragment.append(text.slice(end));node.replaceWith(fragment)}
 }
 function scan(n){
  if(n.nodeType===3)return mark(n)
  const walk=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),nodes=[]
  while(walk.nextNode())nodes.push(walk.currentNode)
  nodes.forEach(mark)
 }
 scan(root)
 const observer=new MutationObserver(records=>{
  observer.disconnect()
  if(active&&!active.isConnected)close()
  for(const r of records)for(const n of r.addedNodes)if(root.contains(n))scan(n)
  observer.observe(root,{childList:true,subtree:true})
 })
 observer.observe(root,{childList:true,subtree:true})
}
