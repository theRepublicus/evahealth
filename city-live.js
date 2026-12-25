const byId=id=>document.getElementById(id)
const {slug,initial,counts}=JSON.parse(byId('city-data').textContent)
let rows=initial,filter='',limit=6
const directory=byId('directory')
function showResults(){
 const selected=rows.filter(s=>!filter||s.sites.some(l=>l.name===filter))
 byId('count').textContent=totalText(selected.length)+(filter?' at '+filter:'')
 byId('clear').hidden=!filter
 for(const button of byId('sites').querySelectorAll('button'))button.setAttribute('aria-pressed',button.value===filter)
 byId('cards').innerHTML=selected.slice(0,limit).map((s,i)=>cityCard(s,i,filter)).join('')
 byId('expand').hidden=limit>=selected.length
 byId('expand').textContent='Show '+Math.max(0,Math.min(6,selected.length-limit))+' more ↓'
}
function pick(name){
 filter=name;limit=6;showResults()
 byId('count').focus({preventScroll:true})
 byId('studies').scrollIntoView()
}
if(slug){
 byId("allSites").onclick=()=>{byId("sites").classList.add("full");byId("sites").children[6]?.querySelector('a,button')?.focus()}
 byId('sites').onclick=e=>{const b=e.target.closest('button');if(b)pick(b.value===filter?'':b.value)}
 byId('clear').onclick=()=>pick('')
 byId('expand').onclick=()=>{const i=limit;limit+=6;showResults();byId('cards').children[i]?.querySelector('h3 a').focus()}
}
async function fresh(studies){
 const [notes]=await Promise.all([fetchNotes(),loadEvidence()])
 const groups=cityData(studies,notes)
 if(slug){
  const next=groups[slug]
  if(JSON.stringify(next,(k,v)=>k==='image'?undefined:v)!==JSON.stringify(rows)){
   rows=next
   if(filter&&!rows.some(s=>s.sites.some(l=>l.name===filter)))filter=''
   byId('sites').innerHTML=siteButtons(rows)
   byId('local').hidden=!rows.length
   byId('empty').hidden=!!rows.length
   byId('jump').textContent=rows.length?'See local studies ↓':'Other options ↓'
   byId('jump').href=rows.length?'#studies':'#empty'
   showResults()
  }
 }else if(areas.some(a=>groups[a.slug].length!==counts[a.slug])){
  directory.innerHTML=cityLinks(groups,'./')
 }
 byId('updated').textContent='Checked '+new Date().toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric'})
 if(slug)byId('emptyDate').textContent=byId('updated').textContent
}
refreshRegistry().then(fresh).catch(()=>{byId('updated').textContent+=' · Live update unavailable'})
