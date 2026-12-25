function mountEvaBrowse(host,forum=false){
 if(!host||host.querySelector('#evaBrowse'))return
 const groups=EVA_LINKS
 groups[0].push(["/questions/","Patient questions"])
 groups[1].unshift(["/research/trial-footprint/","Australian trial footprint"])
 const el=document.createElement('div')
 el.id='evaBrowse'
 const links=group=>group.map(([href,title])=>'<a href="'+href+'"'+(location.pathname===href?' aria-current="page"':'')+'>'+title+'</a>').join('')
 const menus=small=>groups.map((items,i)=>'<details class="'+(small?'evInner':'evDesktop')+'"><summary>'+['Tools','Research'][i]+'</summary><div class="'+(small?'evGroup':'evPanel')+'">'+links([['/explore/#'+(i?'research':'tools'),i?'Explore research charts':'Preview all tools'],...items])+'</div></details>').join('')
 el.innerHTML=menus(false)+'<details class="evMobile"><summary>'+(host.matches('.resourceMenu')?'Tools and research':'Menu')+'</summary><div class="evPanel">'+menus(true)+(forum?'<a href="/">Trial finder</a>':'<a href="/community/">Community forum</a>')+'</div></details>'
 if(forum)host.querySelector('#find').after(el)
 else host.prepend(el)
}
;(()=>{
 const opened=()=>[...document.querySelectorAll('#evaBrowse details[open]')]
 function dismiss(except){for(const item of opened())if(!item.contains(except))item.open=false}
 document.addEventListener('click',e=>dismiss(e.target.closest('#evaBrowse a')?null:e.target),true)
 document.addEventListener('focusin',e=>{if(e.target.closest('#evaBrowse')||e.target.matches('a,button,input,select,textarea,summary'))dismiss(e.target)})
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!opened().length)return
  const target=opened().at(-1)
  target.open=false
  target.querySelector('summary').focus()
  e.preventDefault()
 })
 matchMedia('(max-width:960px)').addEventListener('change',()=>dismiss(null))
 mountEvaBrowse(document.querySelector('.resourceMenu')||document.querySelector('header nav.siteNav,header .verifyNav'))
})()
