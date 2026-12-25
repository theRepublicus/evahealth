// Public build settings only. Keep disabled until email and database checks pass.
window.evaAccount=(()=>{
 const host='', key=''
 const enabled=/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(host)&&key.startsWith('sb_publishable_')
 const storage='eva.patient.session.v1', table='/rest/v1/eva_accounts'
 const expired='Session expired. Sign out and sign in again.'
 const conflict='A newer version exists on another device. Your changes have not been saved.'
 const offline='Changes not synced. Retry before leaving.'
 let session,button,box,busy=false,active=false,include=false,version=0,pending=false,writer,error='',refresh,tick
 function setSession(s){
  if(!s?.user?.email_confirmed_at||!s.access_token||!s.refresh_token)throw Error(expired)
  session={token:s.access_token,refresh:s.refresh_token,until:s.expires_at,email:s.user.email,id:s.user.id}
  sessionStorage.setItem(storage,JSON.stringify(session))
 }
 async function api(path,method='GET',body,token){
  const headers={apikey:key,'Content-Type':'application/json'}
  if(token)headers.Authorization='Bearer '+token
  if(path.startsWith(table)&&body)headers.Prefer='return=representation'
  const r=await fetch(host+path,{method,headers,body:JSON.stringify(body),credentials:'omit',
   redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(15000)})
  if(!r.ok){
   if(r.status===429)throw Error('Too many attempts. Please wait a few minutes.')
   if(path.endsWith('/verify')||r.status===403&&path.includes('delete-eva'))throw Error('Incorrect or expired code. Try again or request a new one.')
   if(r.status===401||path.startsWith('/auth/v1/token'))throw Error(expired)
   if(r.status===409)throw Error(conflict)
   throw Error('Request failed. Please try again.')
  }
  const raw=await r.text()
  return raw?JSON.parse(raw):null
 }
 async function token(){
  if(session.until*1000<Date.now()+60000){
   const current=session
   refresh ||= api('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:current.refresh})
    .then(s=>{if(current!==session||s.user.id!==current.id)throw Error(expired);setSession(s)})
    .finally(()=>{refresh=null})
   await refresh
  }
  return session.token
 }
 function status(){
  button.textContent=!active?'Sign in':error?'Retry sync':writer?'Saving…':'Account'
  button.classList.toggle('syncIssue',!!error)
 }
 async function flush(){
  while(pending){
   pending=false
   const data={saved:[...saved],answers:include?{...answers}:null}
   if(!version)data.consent_version=1
   const rows=await api(table+(version?'?revision=eq.'+version:''),version?'PATCH':'POST',data,await token())
   if(rows?.length!==1)throw Error(conflict)
   version=rows[0].revision
  }
 }
 function changed(){
  if(!active)return
  pending=true
  if(!writer&&!error)writer=flush().catch(e=>{
   pending=true;error=[expired,conflict].includes(e.message)?e.message:offline;toast(error)
  }).finally(()=>{writer=null;status()})
  status()
  return writer
 }
 const get=s=>box.querySelector(s)
 const action=(id,label)=>'<button type="button" class="help" id="'+id+'">'+label+'</button>'
 const bind=(id,fn)=>{const b=get('#'+id);if(b)b.onclick=()=>run(fn)}
 async function run(fn){
  if(busy)return
  busy=true
  const form=get('form')
  const focused=document.activeElement
  form.inert=true
  get('[role=alert]').textContent=''
  try{await fn()}catch(e){
   get('[role=alert]').textContent=e.name==='Error'?e.message:'Connection unavailable. Please try again.'
  }finally{form.inert=false;busy=false;if(form.isConnected&&box.open)focused?.focus()}
 }
 function screen(title,body,label,submit,locked=false){
  clearInterval(tick)
  box.innerHTML='<form><div class="acctRow"><h2 tabindex="-1" id="acctTitle">'+title+'</h2>'+
   (locked?'':action('acctClose','Close'))+'</div>'+body+'<p role="alert"></p>'+
   (label?'<button type="submit" class="primary">'+label+'</button>':'')+'</form>'
  box.oncancel=e=>{if(locked||busy)e.preventDefault()}
  get('form').onsubmit=e=>{e.preventDefault();if(submit)run(submit)}
  bind('acctClose',()=>box.close())
  if(!box.open)box.showModal()
  ;(get('input:not([type=checkbox])')||get('h2')).focus()
 }
 function leave(){
  active=false;session=null
  sessionStorage.removeItem(storage)
  location.reload()
 }
 async function logout(){
  if((pending||writer)&&!confirm('Leave without saving your latest changes?'))return
  try{await api('/auth/v1/logout?scope=local','POST',undefined,await token())}catch{}
  leave()
 }
 function emailStep(value=''){
  screen('Save across devices','<p>Sign in or create a free Eva account. No password needed.</p>'+
   '<label>Email address<input type="email" autocomplete="email" maxlength="254" required></label>'+
   '<p class="fine">Eva will use your email for sign-in. You choose what to import. Forum accounts stay separate.</p>'+
   action('guestMode','Continue as a guest'),'Email me a code',async()=>{
    try{sessionStorage.setItem(storage,'');sessionStorage.removeItem(storage)}catch{throw Error('Enable session storage or continue as a guest.')}
    await send(get('input').value.trim(),false)
   })
  get('input').value=value
  bind('guestMode',()=>box.close())
 }
 async function send(email,deleting){
  await api('/auth/v1/otp','POST',{email,create_user:!deleting})
  screen(deleting?'Delete account':'Check your email','<p>Enter the six-digit code sent to <strong translate="no"></strong>.</p>'+
   '<label>Verification code<input inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required></label>'+
   '<div class="acctRow">'+action('sendAgain','Resend code')+action('changeEmail',deleting?'Cancel':'Change email')+'</div>'+
   (deleting?'<p>This permanently deletes your account, saved trials and synced answers. Guest data and forum posts stay separate.</p>':''),
   deleting?'Permanently delete account':'Verify and continue',async()=>{
    const code=get('input').value
    if(deleting){
     await api('/functions/v1/delete-eva-account','POST',{code},await token())
     try{
      for(const k of ['eva.followups.v1','eva.searchUpdates.v1'])localStorage.removeItem(k+'.'+session.id)
     }catch{}
     leave();return
    }
    setSession(await api('/auth/v1/verify','POST',{email,token:code,type:'email'}))
    await load(true)
   })
  get('strong').textContent=email
  const resend=get('#sendAgain'),until=Date.now()+60000
  function timer(){
   const seconds=Math.ceil((until-Date.now())/1000)
   resend.disabled=seconds>0
   resend.replaceChildren(Object.assign(document.createElement('span'),{textContent:'Resend code'}))
   if(seconds>0)resend.append(' ('+seconds+'s)')
   else clearInterval(tick)
  }
  timer();tick=setInterval(timer,1000)
  bind('sendAgain',()=>send(email,deleting))
  bind('changeEmail',()=>deleting?manage():emailStep(email))
 }
 function apply(row,importSaved=false,importAnswers=false){
  const ids=importSaved?[...saved]:[],guest=importAnswers?answers:{}
  version=row?.revision||0
  saved.clear()
  for(const id of [...ids,...(row?.saved||[])])if(studyId.test(id))saved.add(id)
  answers={};remember=false;chosen.clear();fixedSites.clear();lastInline=null
  include=importAnswers||row?.answers!=null
  readAnswers({...guest,...row?.answers})
  active=true;box.close();status()
  if(!row||importSaved||importAnswers)changed()
  const quizLink=document.querySelector('.finderNav .quizCta')
  quizLink.textContent='My trials'
  quizLink.href='/saved.html'
  if(mode==='list')showList(true)
  else if(mode==='home')draw()
  else shortlist()
 }
 async function load(first){
  let row
  try{
   const rows=await api(table+'?select=saved,answers,revision,consent_version','GET',undefined,await token())
   if(!Array.isArray(rows)||rows.length>1||rows[0]&&rows[0].consent_version!==1)throw Error()
   row=rows[0]
  }catch(e){
   screen('Account unavailable','<p>'+(e.message===expired?expired:'Could not load your account. Guest data is unchanged.')+'</p>'+
    action('guestMode','Return to guest mode'),'Try again',()=>load(first),true)
   bind('guestMode',leave);return
  }
  if(!first&&row){apply(row);return}
  screen('What would you like to keep?',
   '<p>New saved trials will sync to your private account. They can reveal health information. Your guest copy stays on this browser.</p>'+
   (saved.size?'<label><input type="checkbox" id="addTrials"> Import saved trials ('+saved.size+')</label>':'')+
   '<label><input type="checkbox" id="addAnswers"> Import health answers and postcode and sync future answers</label>'+
   '<p class="fine">Existing account answers take priority. Searches and follow-ups stay on this device.'+
   (row?.answers?' <span>Answer sync is already on. You can turn it off in Account.</span>':'')+'</p>'+
   action('noImport','Sign out without importing'),'Use my account',()=>apply(row,!!get('#addTrials')?.checked,get('#addAnswers').checked),true)
  bind('noImport',logout)
 }
 function manage(){
  screen('Your account','<p class="acctEmail" translate="no"></p><p role="status">'+(error||(writer?'Saving changes…':'Saved trials sync across devices.'))+'</p>'+
   (error?action('retrySync',error===conflict?'Reload account':'Retry sync'):'')+
   '<label><input type="checkbox" id="shareAnswers" '+(include?'checked':'')+'> Sync health answers and postcode</label>'+
   '<p class="fine">Turning this off removes the account copy. Signing out restores this browser’s guest data.</p>'+
   '<div class="acctRow">'+action('signOut','Sign out')+action('deleteAccount','Delete account')+'</div>',
   'Done',async()=>{
    const next=get('#shareAnswers').checked
    if(next!==include){include=next;await changed()}
    if(error)manage();else box.close()
   })
  get('.acctEmail').textContent=session.email
  bind('signOut',logout)
  bind('deleteAccount',()=>send(session.email,true))
  bind('retrySync',async()=>{
   if(error===conflict){
    if(confirm('Discard unsynced edits and load the latest account copy?')){pending=false;location.reload()}
    return
   }
   error='';await changed();manage()
  })
 }
 function open(){if(active)manage();else emailStep()}
 function init(){
  if(!enabled)return
  box=document.createElement('dialog');box.className='evaAccount';box.setAttribute('aria-labelledby','acctTitle')
  document.body.append(box)
  box.addEventListener('close',()=>clearInterval(tick))
  button=document.createElement('button');button.id='accountControl';button.onclick=open
  document.querySelector('.trialTabs').append(button);status()
  addEventListener('beforeunload',e=>{if(active&&(pending||writer)){e.preventDefault();e.returnValue=true}})
  addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
  try{session=JSON.parse(sessionStorage.getItem(storage))}catch{}
  if(session){screen('Opening your account…','',null,null,true);load(false)}
 }
 return {init,open,changed,enabled,deviceKey:k=>active?k+"."+session.id:k,get active(){return active},get syncAnswers(){return include}}
})()
