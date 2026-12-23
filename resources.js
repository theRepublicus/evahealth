(()=>{
 const $=id=>document.getElementById(id)
 const clean=value=>value.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
 const states={wa:'western australia',nt:'northern territory',sa:'south australia',tas:'tasmania',vic:'victoria',act:'australian capital territory',qld:'queensland',nsw:'new south wales'}
 function searchable(text){
  const words=clean(text)
  return words+' '+Object.entries(states).filter(([code,name])=>words.split(' ').includes(code)||words.includes(name)).map(([code,name])=>code+' '+name).join(' ')
 }
 const search=$('findResource'),topic=$('resourceTopic'),more=$('moreResources')
 const cards=[...document.querySelectorAll('.services article')].map(el=>({
  el, tags:el.dataset.tags.split(' '),text:searchable(el.textContent+' '+el.dataset.words)
 }))
 const pageSize=6
 let limit=pageSize
 function update(){
  const words=clean(search.value).split(' ')
  const matches=cards.filter(card=>(!topic.value||card.tags.includes(topic.value))&&words.every(w=>Object.hasOwn(states,w)?card.text.split(' ').includes(w):card.text.includes(w)))
  if(topic.value){
   const priority=c=>Number(c.el.dataset.priority===topic.value)
   matches.sort((a,b)=>priority(b)-priority(a))
  }
  const grid=document.querySelector('.services')
  for(const card of matches)grid.append(card.el)
  const visible=new Set(matches.slice(0,limit))
  for(const c of cards)c.el.hidden=!visible.has(c)
  const left=matches.length-visible.size
  $('found').textContent=left?'Showing '+visible.size+' of '+matches.length+' resources':matches.length+(matches.length===1?' resource':' resources')
  more.hidden=!left
  more.textContent='Show '+Math.min(pageSize,left)+' more ↓'
  $('noResources').hidden=!!matches.length
  $('resetResources').hidden=!search.value&&!topic.value
 }
 function filter(){limit=pageSize;update()}
 $('controls').hidden=false
 topic.onchange=search.oninput=filter
 $('resetResources').onclick=()=>{search.value=topic.value='';filter();search.focus()}
 more.onclick=()=>{
  const old=limit
  limit+=pageSize
  update()
  const el=document.querySelectorAll('.services article:not([hidden])')[old]
  el.querySelector('a').focus({preventScroll:true})
  el.scrollIntoView({block:'start'})
 }
 window.addEventListener('pageshow',update)
 update()
})()
