// Private account state never enters a forum post, URL or public profile.
const memberSlot = 'eva.access.1'
function accessToken(){try{return sessionStorage.getItem(memberSlot)||''}catch{return ''}}
async function accountAPI(action,body={}){
 const token=accessToken()
 const r=await fetch('https://eva-visit-counts.khalaresearch.chatgpt.site/account/'+action,{
  method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',
  headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
  body:JSON.stringify(body)})
 const data=await r.json()
 if(!r.ok){
  if(r.status===401&&accessToken()===token)sessionStorage.removeItem(memberSlot)
  throw Error(data.error||'Please try again.')
 }
 return data
}
async function endEmail(){
 if(accessToken())try{await accountAPI('logout')}finally{sessionStorage.removeItem(memberSlot)}
}
const requestedTopic=()=>{
 const t=new URLSearchParams(location.search).get('topic')
 return /^(Australia|ACT|NSW|NT|QLD|SA|TAS|VIC|WA|NCT\d{8}|ACTRN\d{14})$/.test(t)?t:''
}
const validStudy=id=>/^(NCT\d{8}|ACTRN\d{14})$/.test(id)
const accountBox='<section id="evaMember" class="card"></section>'
function memberPanel(el,html,action){
 el.innerHTML=html+'<p class="err" role="alert"></p>'
 let running=false
 async function run(e){
  const b=e.type==='submit'?e.submitter:e.target.closest('[data-member]')
  if(!b)return
  e.preventDefault();e.stopPropagation()
  if(running)return
  running=true;b.disabled=true
  const error=el.querySelector('.err')
  error.textContent=''
  try{await action(b.dataset.member,b)}
  catch(x){error.textContent=x.message||'Try again.';if(!accessToken()&&el.isConnected&&!el.querySelector('[name=email],[name=code]'))error.insertAdjacentHTML('afterend','<a href="/community/inbox">Sign in again</a>')}
  finally{running=false;b.disabled=false}
 }
 el.onsubmit=run
 el.onclick=e=>{if(e.target.closest('button[type=button]'))run(e)}
}
function emailEntry(title='Sign in to Eva',posting=false,legacy=true){
 $('#rail').innerHTML=''
 M.innerHTML='<h1>'+esc(title)+'</h1>'+accountBox
 const el=$('#evaMember'),topic=requestedTopic()
 const keyOption=legacy?'<button type="button" data-member="key" class="txt">Use a forum sign-in key</button>':''
 const guest=posting?'<button class="txt" type="button" data-member="skip">Join with a private key instead</button>':''
 function start(){
  memberPanel(el,`<p>${topic?'Manage email updates for '+esc(topic)+'. ':''}One account for community replies and trial updates. Your email stays private.</p>
  <form><label>Email address<input name="email" type="email" maxlength="254" required autocomplete="email" placeholder="you@example.com"></label>
  <button class="go" type="submit">Email me a code</button></form>
  <small>Verifying creates or opens your Eva account. Choose your emails separately. <a href="/community/privacy" target="_blank" rel="noopener">Privacy</a></small>
  <div class="acts">${keyOption}${guest}</div>`,async task=>{
   if(task==='key')return V.signin(true)
   if(task==='skip')return V.join(true)
   const email=el.querySelector('input').value.trim()
   sessionStorage.setItem('eva.storageCheck','1');sessionStorage.removeItem('eva.storageCheck')
   const {challenge}=await accountAPI('request',{email})
   if(!el.isConnected)return
   memberPanel(el,`<h2>Check your email</h2><p>We sent a six-digit code to <b>${esc(email)}</b>. It expires in 10 minutes.</p>
   <form><label>Access code<input name="code" autocomplete="one-time-code" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" required></label>
   <button class="go" type="submit">Verify and continue</button></form>
   <button class="txt" type="button" data-member="resend">Change email or request another code</button>`,async task=>{
    if(task==='resend')return start()
    const {token}=await accountAPI('verify',{challenge,code:el.querySelector('input').value.trim()})
    if(!el.isConnected)return
    sessionStorage.setItem(memberSlot,token)
    await resumeEmail(posting)
   })
   el.querySelector('input').focus()
  })
 }
 start()
 return title
}
async function resumeEmail(posting){
 const n=seq,state=await accountAPI('state')
 if(n!==seq)return
 if(state.name&&!me){
  try{
   const result=await accountAPI('resume')
   if(n!==seq)return
   saved.set(result.session)
   await refresh()
  }catch{
   await swap('/inbox'+(requestedTopic()?'?topic='+requestedTopic():''))
   toast('Email verified. Use your forum key to reconnect your profile.')
   return
  }
 }
 if((state.name&&me?.name!==state.name)||(me&&!state.name))return swap('/inbox'+(requestedTopic()?'?topic='+requestedTopic():''))
 if(me&&back){
  const dest=back;back='';await finish();return swap(dest)
 }
 if(posting&&!me)return V.join(true)
 return swap('/inbox'+(requestedTopic()?'?topic='+requestedTopic():''))
}
async function accountInbox(){
 const el=$('#evaMember')
 if(!el)return
 if(!accessToken()){
  if(requestedTopic())return emailEntry('Trial updates',false,false)
  memberPanel(el,'<h2>Trial updates</h2><p>Connect your email to see trial updates and community replies together.</p><button type="button" class="go" data-member="verify">Connect email</button>',()=>emailEntry('Connect your email',false,false))
  return
 }
 el.textContent='Loading your updates…'
 let s
 try{s=await accountAPI('state')}catch(e){
  if(!el.isConnected)return
  memberPanel(el,'<p>'+esc(e.message)+'</p><button type="button" data-member="retry">Continue</button>',()=>accessToken()?accountInbox():emailEntry())
  return
 }
 if(!el.isConnected)return
 const topic=requestedTopic(),linked=me&&s.name===me.name
 const trialLink=id=>validStudy(id)?'<a data-account-study="'+id+'" href="/trial.html?id='+id+'">'+id+'</a>':esc(id)
 const btn=(action,label,value='')=>'<button type="button" class="txt" data-member="'+action+'" value="'+esc(value)+'">'+label+'</button>'
 const current=s.topics.some(t=>t.topic===topic)
 const unread=s.topics.filter(t=>t.changed>(t.seen||0))
 let local=[]
 try{local=JSON.parse(localStorage.getItem('eva.registry.bookmarks.1')||'[]').filter(id=>validStudy(id)&&!s.books.includes(id)).slice(0,50)}catch{}
 const linkForm=me&&!s.name&&!me.reviewer?`<details><summary>Link ${esc(me.name)} to this email</summary><form>
 <p>Enter your existing forum key. Eva keeps an encrypted copy for email sign-in.</p>
 <label>Forum key<input type="password" autocomplete="off" required name="linkKey"></label><button class="go" type="submit" data-member="link">Link profile</button></form></details>`:''
 memberPanel(el,`<div class="hd"><b>${esc(s.address)}</b>${btn('logout','Sign out')}</div>
 ${s.name&&!linked?'<p>Your linked forum profile is not connected here. Sign out and verify again to switch profiles.</p>'+(!me?btn('key','Use a forum key'):'')+'':''}
 ${linkForm}
 ${!me&&!s.name?'<p>Choose a public username when you’re ready to post.</p><div class="acts">'+btn('join','Create forum profile')+btn('key','Use existing forum key')+'</div>':''}
 ${linked?'<div class="hd"><span>Daily email for new community replies</span>'+btn('digest',s.digest?'Turn off':'Turn on')+'</div>':''}
 <h2>Trial updates</h2>
 ${topic?(current?'<p>Following '+trialLink(topic)+'</p>':'<p>Receive email when listings change for '+trialLink(topic)+'?</p><button type="button" class="go" data-member="add">Turn on email updates</button>'):''}
 ${unread.length?btn('seen','Mark trial updates as read'):''}
 ${s.topics.map(t=>'<div class="hd"><span>'+(t.changed>(t.seen||0)?'<strong>New · </strong>':'')+trialLink(t.topic)+(t.changed?' · Updated '+ago(t.changed):' · Following')+'</span>'+btn('stop','Unsubscribe',t.topic)+'</div>').join('')||(!topic?'<p>No trial emails yet. <a href="/trials.html">Find a study</a></p>':'')}
 <details ${s.books.length?'open':''}><summary>Saved to your account (${s.books.length})</summary>
 ${s.books.map(id=>'<div class="hd">'+trialLink(id)+btn('removeBook','Remove',id)+'</div>').join('')}
 ${local.length?'<p>Only copy trials you saved yourself on this device. This saves study IDs to your private account, without quiz answers.</p>'+local.map(id=>'<div class="hd">'+trialLink(id)+btn('book','Save to account',id)+'</div>').join(''):''}
 <a href="/saved.html">View this browser’s saved trials</a></details>
 <details><summary>Account settings</summary>
 ${s.name?btn('unlink','Unlink forum profile'):''}${btn('remove','Delete email account')}</details>`,async(task,b)=>{
  if(task==='join')return V.join(true)
  if(task==='key')return V.signin(true)
  if(task==='logout'||task==='remove'){
   if(task==='remove'){
    if(!confirm('Delete your email account, alerts and account bookmarks? Your forum profile and browser saves remain. Keep your forum key to sign in again.'))return
    await accountAPI('remove');sessionStorage.removeItem(memberSlot)
   }else await endEmail()
   if(me){await call('signout',{});forget();await refresh()}
   return swap('/signin')
  }
  if(task==='unlink'){
   if(!confirm('Keep your forum sign-in key. You’ll need it after unlinking.'))return
   await accountAPI('unlink')
  }
  if(task==='digest'||task==='link'){
   const result=task==='link'?await accountAPI('link',{key:el.querySelector('[name=linkKey]').value.trim(),name:me.name}):await accountAPI('digest',{active:!s.digest})
   if(result.session)saved.set(result.session)
  }
  if(task==='add'||task==='stop')await accountAPI('topic',{topic:task==='add'?topic:b.value,active:task==='add'})
  if(task==='seen')await accountAPI('seen')
  if(task==='book'||task==='removeBook')await accountAPI('books',{ids:[b.value],consent:true,remove:task==='removeBook'})
  await accountInbox()
 })

 const links=el.querySelectorAll('[data-account-study]')
 if(links.length)fetch('/studies.json',{credentials:'omit',referrerPolicy:'no-referrer'}).then(r=>r.json()).then(({studies})=>{
  const titles=new Map(studies.map(row=>[row.id,row.name]))
  for(const link of links){
   const id=link.dataset.accountStudy
   if(titles.get(id))link.textContent=titles.get(id)+' · '+id
  }
 }).catch(()=>{})
}
