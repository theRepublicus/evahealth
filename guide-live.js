const {topic,initial}=JSON.parse(document.querySelector('#guide-data').textContent)
let current=initial,limit=6
const list=document.querySelector('#list'),picker=document.querySelector('#picker'),more=document.querySelector('#more'),stamp=document.querySelector('#stamp')
function render(){
 const f=picker?.value
 const shown=current.filter(s=>!f||(topic==='her2'?s[f]:s.sites.some(l=>l.state===f)))
 document.querySelector('#count').textContent=shown.length+' '+(shown.length===1?'study':'studies')
 list.innerHTML=shown.slice(0,limit).map((s,i)=>guideCard(s,topic,i,f)).join('')||'<p>No studies listed for this selection. Try another group or <a href="../../trials.html">browse all trials</a>.</p>'
 more.hidden=limit>=shown.length
 more.textContent='Show '+Math.max(0,Math.min(6,shown.length-limit))+' more ↓'
}
picker?.addEventListener('change',()=>{limit=6;render()})
more.onclick=()=>{const old=limit;limit+=6;render();list.children[old]?.querySelector('h3 a').focus()}
async function update(rows){
 const [notes]=await Promise.all([fetchNotes(),loadEvidence()])
 const next=guideStudies(rows,topic,notes)
 const focused=list.contains(document.activeElement)?document.activeElement.closest('article')?.dataset.id:null
 const changed=JSON.stringify(next)!==JSON.stringify(current)
 if(changed){
  current=next;render()
  if(focused)list.querySelector('[data-id="'+focused+'"] h3 a')?.focus({preventScroll:true})
 }
 stamp.textContent='Checked '+new Date().toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric'})
}
if(typeof fetch==='function')refreshRegistry().then(update).catch(()=>{stamp.textContent+=' · Live update unavailable'})
