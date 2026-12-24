(()=>{
 const el=id=>document.getElementById(id)
 const sections=[...el('notes').children]
 const labels=sections.map(s=>s.querySelector('h2').textContent)
 const select=el('line'),bar=el('track').querySelector('progress')
 bar.max=sections.length
 let index=0
 const buttons=sections.map((s,i)=>{
  const b=document.createElement('button')
  b.type='button'
  b.append(labels[i],s.querySelector('b').cloneNode(true))
  b.setAttribute('aria-controls',s.id)
  b.onclick=()=>openLine(i,true)
  el('lines').append(b)
  select.add(new Option(labels[i],s.id))
  s.querySelector('h2').tabIndex=-1
  return b
 })
 function openLine(i,move=false){
  index=i
  select.selectedIndex=i
  sections.forEach((s,k)=>{
   s.hidden=k!==i
   buttons[k].setAttribute('aria-pressed',String(i===k))
  })
  bar.value=i+1
  el('step').textContent='Result '+(i+1)+' of '+sections.length
  el('prev').disabled=i===0
  el('next').textContent=i===sections.length-1?'Back to HER2 ↑':'Next · '+labels[i+1]+' →'
  if(move){
   history.replaceState(null,'','#'+sections[i].id)
   const target=el('walk')
   sections[i].querySelector('h2').focus({preventScroll:true})
   if(target.getBoundingClientRect().top<75)target.scrollIntoView({block:'start'})
  }
 }
 select.onchange=()=>openLine(select.selectedIndex,true)
 el('prev').onclick=()=>openLine(index-1,true)
 el('next').onclick=()=>openLine((index+1)%sections.length,true)
 function start(){openLine(Math.max(0,sections.findIndex(s=>s.id===location.hash.slice(1))))}
 addEventListener('hashchange',start)
 start()
 for(const id of ['jump','moves','track'])el(id).hidden=false
})()
