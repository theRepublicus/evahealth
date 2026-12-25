// Paint the homepage before loading matching, postcode data and the trial snapshot.
(()=>{
 const src=document.currentScript.dataset.app
 const home=/\/(index\.html)?$/.test(location.pathname)&&!location.hash
 const large=matchMedia('(min-width: 751px)').matches
 const template=document.querySelector('#homeTemplate').content
 template.querySelector('.primaryPortrait').setAttribute('href',large?'/fast/portrait-large.webp':'/fast/portrait-small.webp')
 let started=false, pending
 function boot(){
  if(started)return
  started=true
  const script=document.createElement('script')
  const account=document.createElement('script')
  account.async=script.async=false
  account.src='/account.js?v=ACCOUNT_VERSION'
  account.onerror=()=>{
   window.evaAccount={active:false,enabled:false,init(){},deviceKey:k=>k}
   const message=document.createElement('p')
   message.setAttribute('role','alert')
   message.textContent='Accounts unavailable. You are browsing as a guest.'
   document.body.prepend(message)
  }
  document.head.append(account)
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
  const steps=document.createElement('script')
  steps.src='/next-steps.js?v=STEPS_VERSION'
  steps.async=script.async=false
  document.head.append(steps,script)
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
