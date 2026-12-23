// Paint the homepage before loading matching, postcode data and the trial snapshot.
(()=>{
 const src=document.currentScript.dataset.app
 const home=!location.pathname.endsWith('/finder.html')&&!location.hash
 const large=matchMedia('(min-width: 751px)').matches
 const template=document.querySelector('#homeTemplate').content
 template.querySelector('.primaryPortrait').setAttribute('href',large?'/fast/portrait-large.webp':'/fast/portrait-small.webp')
 let started=false, pending
 function boot(){
  if(started)return
  started=true
  const script=document.createElement('script')
  script.src=src
  script.onerror=()=>{
   document.removeEventListener('click',capture,true)
   const notice=document.createElement('p')
   notice.setAttribute('role','alert')
   notice.innerHTML='The trial finder couldn’t load. <a href="">Retry</a> or <a href="/studies/">browse all studies</a>.'
   document.querySelector('main').prepend(notice)
  }
  script.onload=()=>{
   document.removeEventListener('click',capture,true)
   if(form)form.removeEventListener('submit',capture,true)
   if(pending?.isConnected)pending===form?form.requestSubmit():pending.click()
  }
  document.head.append(script)
 }
 function capture(e){
  const button=e.composedPath().find(el=>el.tagName==='BUTTON')
  if(!button&&e.type!=='submit')return
  e.preventDefault()
  e.stopImmediatePropagation()
  pending=button||form
  boot()
 }
 let form
 document.addEventListener('click',capture,true)
 if(!home){boot();return}
 document.body.classList.add('home')
 try{
  const ids=new Set(JSON.parse(localStorage.getItem('eva.registry.bookmarks.1')||'[]').filter(id=>/^NCT[0-9]{8}$/.test(id)))
  if(ids.size){
   document.querySelector('.homeAction').hidden=true
   const savedButton=document.querySelector('#saved')
   savedButton.hidden=false
   savedButton.textContent='My trials ('+ids.size+')'
  }
 }catch{}
 const host=document.createElement('div')
 host.id='patientHome'
 const root=host.attachShadow({mode:'open'})
 root.append(template.cloneNode(true))
 document.querySelector('main').replaceChildren(host)
 form=root.getElementById('search')
 form.addEventListener('submit',capture,true)
 root.getElementById('postcode').addEventListener('focus',boot,{once:true})
 requestAnimationFrame(()=>requestAnimationFrame(boot))
 setTimeout(boot,350)
})()
