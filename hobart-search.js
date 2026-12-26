// Display dated site information separately from automated eligibility results.
(()=>{
 const records=/*records*/[]
 const id=new URLSearchParams(location.search).get('id')?.toUpperCase()
 const direct=records.find(r=>r.id===id)
 if(direct && location.pathname==='/trial.html')return location.replace(direct.path)
 function refresh(){
   const input=document.querySelector('#query'),hits=document.querySelector('#hits')
   if(!input||!hits)return
   const q=input.value.toLowerCase().trim().replace(/[- ]+/g,' ')
   let panel=document.querySelector('#hobartStudies')
   if(panel?.dataset.query===q)return
   panel?.remove()
   if(q.length<3)return
   const selected=records.filter(r=>q.split(' ').every(w=>(r.name+' '+r.id+' '+r.title+' '+r.terms+' Icon Cancer Centre Hobart Tasmania TAS 7000').toLowerCase().includes(w)))
   if(!selected.length)return
   panel=document.createElement('aside')
   panel.id='hobartStudies'
   panel.dataset.query=q
   panel.style.cssText='padding:16px;border-radius:16px;background:var(--soft,#fcf3ed);margin-block:12px'
   panel.innerHTML='<strong>Icon Cancer Centre Hobart · Site updates</strong>'+selected.map(r=>'<p><a href="'+r.path+'">'+r.name+' · '+r.title+'</a><br>'+r.status+'</p>').join('')+'<small>26 Dec 2026 · Separate from filtered results</small>'
   hits.before(panel)
 }
 document.addEventListener('input',e=>{if(e.target.id==='query')refresh()})
 document.addEventListener('DOMContentLoaded',()=>{
   refresh()
   new MutationObserver(refresh).observe(document.querySelector('main'),{childList:true})
 })
})()
