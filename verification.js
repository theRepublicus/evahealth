;(async()=>{
 const $=s=>document.querySelector(s),api='https://eva-visit-counts.khalaresearch.chatgpt.site',form=$('form'),notice=$('#notice')
 const token=location.hash.slice(1)
 if(token)history.replaceState(null,'',location.pathname)
 async function request(status){
  const r=await fetch(api+'/review',{method:'POST',body:JSON.stringify({token,status}),credentials:'omit',referrerPolicy:'no-referrer'})
  if(!r.ok)throw Error('This invitation is invalid, expired or already used. Request a new link from Eva.')
  return r.json()
 }
 if(token)try{
  const invitation=await request()
  $('#study').textContent=invitation.key.split('|')[0]
  $('#place').textContent=invitation.site
  form.hidden=false
  form.onsubmit=async e=>{
   e.preventDefault()
   $('button').disabled=true
   try{
    await request($('form select').value)
    form.hidden=true
    notice.textContent='Status saved. Your next review is due in 14 days.'
    await load()
   }catch(e){notice.textContent=e.message;$('button').disabled=false}
  }
 }catch(e){notice.textContent=e.message}
 const add=(p,t,v)=>{const n=document.createElement(t);n.textContent=v||'';p.append(n);return n}
 const date=t=>new Date(t).toLocaleDateString('en-AU')
 async function load(){
  const get=url=>fetch(url,{cache:'no-store',credentials:'omit'}).then(r=>r.ok?r.json():null).catch(()=>null)
  const [audit,responses,anz,catalogue]=await Promise.all(['/site-audit.json',api+'/reviews','/anzctr.json','/anzctr-catalogue.json'].map(get))
  const day=86400000,now=Date.now(),feed=Array.isArray(responses)?responses:null,latest=new Map()
  for(const r of feed||[]){
   if(r&&r.source==='coordinator'&&['open','closed','paused','waitlist','removed'].includes(r.status)&&Number.isFinite(r.at)&&r.at<=now&&r.at>(latest.get(r.key)?.at||0))latest.set(r.key,r)
  }
  const locations=(anz?.studies||[]).flatMap(s=>s.sites.map(l=>({
   study:s.id,site:[l.name,l.city,l.state,l.zip].filter(Boolean).join(', '),
   key:[s.id,l.name,l.city,l.zip,l.state].join('|'),anz:true,states:catalogue?.studies.find(x=>x.id===s.id)?.states.join(', '),geography:!l.state||!!l.stateConflict,conflict:!!l.stateConflict,source:s.locationEvidence?.source,unidentified:!l.name||l.name==='Study site'
  })))
  const held=(catalogue?.studies||[]).filter(s=>s.status==='Recruiting'&&!s.current).map(s=>({
   study:s.id,site:s.title,held:true,states:s.states.join(', '),
   reason:s.reviewReasons?.join(' · ')||(s.parent?'Check linked registration '+s.parent:!s.states.length?'Check Australian locations':s.end?'Check recorded end date · '+s.end:'Confirm recruitment and dates')
  }))
  const rows=audit.rows.concat(locations).map(r=>{
   const review=!r.anz&&latest.get(r.key),age=review?(now-review.at)/day:Infinity
   const stale=evaFreshness(r.anz?anz.asOf:audit.asOf,r.updated,r.anz)
   const resolved=r.anz?null:resolveRecruitment(r.key,{conflict:r.conflict,conflictObserved:r.conflictObserved,...r.localEvidence},feed||[],now)
   const current=!!resolved?.confirmed
   const conflict=r.anz?r.conflict:!!resolved?.unresolved
   return {...r,stale,review,open:current&&resolved.available,other:current&&!resolved.available,due:!current||age>=14,current,expired:!!review&&age>=30,conflict,unnamed:r.unidentified}
  }).sort((a,b)=>b.conflict-a.conflict||b.unnamed-a.unnamed||b.due-a.due||a.site.localeCompare(b.site))
  function draw(){
   const q=$('input').value.toLowerCase(),f=$('#filter').value,pool=f==='held'?held:rows
   const shown=pool.filter(r=>(f==='all'||r[f])&&[r.site,r.study,r.states].join(' ').toLowerCase().includes(q))
   const count=k=>rows.filter(r=>r[k]).length
   $('#stats').textContent=f==='held'?(catalogue?shown.length+' of '+held.length+' registrations labelled recruiting outside the finder · Check before adding · '+date(catalogue.asOf):'Catalogue unavailable'):
    shown.length+' of '+rows.length+' locations · '+(feed?count('open')+' confirmed open · '+count('other')+' other recent response'+(count('other')===1?'':'s')+' · '+count('expired')+' expired · '+(rows.length-count('current')-count('expired'))+' without confirmation':'Confirmation feed unavailable')+' · '+count('unnamed')+' unnamed · '+count('geography')+' state checks · '+count('conflict')+' conflicts · ClinicalTrials.gov '+date(audit.asOf)+' · ANZCTR '+(anz?date(anz.asOf):'unavailable')
   if(f!=='held')$('#stats').textContent+=' · '+new Set(rows.filter(r=>r.stale).map(r=>r.study)).size+' studies flagged (snapshot over 7 days or study update over 90 days, missing or invalid date). Does not imply closure.'
   if(f!=='held'&&!anz)$('#stats').textContent='ANZCTR locations unavailable. Counts cover ClinicalTrials.gov only. '+$('#stats').textContent
   const list=$('section');list.replaceChildren()
   for(const r of shown){
    const item=add(list,'article'),a=add(item,'div'),b=add(item,'div')
    add(a,'b',r.site)
    if(r.held){
     add(a,'small',[r.study,r.states].filter(Boolean).join(' · '))
     add(a,'a','Review registration ↗').href='https://www.anzctr.org.au/Trial/Registration/TrialReview.aspx?ACTRN='+encodeURIComponent(r.study)
     add(b,'b',r.reason)
     continue
    }
    add(a,'small',r.study+(r.unnamed?(r.anz?' · Region only · No matched hospital':' · Registry placeholder · Hospital unconfirmed'):r.geography?' · Reconcile hospital with recruitment state':''))
    if(r.stale)add(a,'small',r.stale+(r.updated?' · Last update '+r.updated:''))
    if(r.geography)add(a,'small','Recruitment states in ANZCTR · '+(r.states||'Unknown')+' · Do not assume this hospital is recruiting.')
    if(r.anz)add(a,'a','Check ANZCTR record ↗').href='https://www.anzctr.org.au/Trial/Registration/TrialReview.aspx?ACTRN='+encodeURIComponent(r.study)
    if(r.conflict&&r.study==='NCT06120283')add(a,'small','Peter Mac lists recruitment on hold (checked 1 January 2027); the registry lists this site as recruiting. Keep unavailable pending dated site evidence.')
    if(r.conflict&&r.study==='NCT07085767')add(a,'small','Heidelberg listed recruiting in registry ('+r.updated+'). Victorian directory listed Austin as closed on 10 July 2026. Keep unavailable pending site confirmation.')
    add(a,'a','View trial →').href='/trial.html?id='+r.study
    add(b,'b',r.current?({open:'Confirmed open',closed:'Closed to recruitment',paused:'Recruitment paused',waitlist:'Waitlist only',removed:'No longer participating'})[r.review.status]+(r.due?' · Review due':''):r.conflict?'Conflicting reports':!feed?'Status unavailable':r.due?'Review due':'Up to date')
    add(b,'small',r.review?'Last response · '+r.review.status+' · '+date(r.review.at)+' · Due '+date(r.review.at+14*day):feed?'No coordinator confirmation':'Try again later')
    if(r.conflict)add(b,'a','Local source ↗').href=r.source
   }
  }
  $('input').oninput=$('#filter').onchange=draw;draw()
 }
 await load()
})().catch(()=>document.querySelector('#stats').textContent='Cannot load site records. Reload to retry.')
