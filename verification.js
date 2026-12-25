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
  const [audit,feed]=await Promise.all([fetch('/site-audit.json',{cache:'no-store'}).then(r=>r.json()),fetch(api+'/reviews',{cache:'no-store',credentials:'omit'}).then(r=>r.json()).catch(()=>null)])
  const latest=new Map((feed||[]).filter(x=>x.source==='coordinator').map(x=>[x.key,x]))
  const day=86400000,now=Date.now()
  const rows=audit.rows.map(r=>{
   const review=latest.get(r.key),age=review?(now-review.at)/day:Infinity
   return {...r,review,due:age>=14,current:age<30,conflict:r.conflict&&age>=30,unnamed:r.unidentified}
  }).sort((a,b)=>b.conflict-a.conflict||b.due-a.due||a.site.localeCompare(b.site))
  function draw(){
   const q=$('input').value.toLowerCase(),f=$('#filter').value
   const shown=rows.filter(r=>(f==='all'||r[f])&&(r.site+' '+r.study).toLowerCase().includes(q))
   $('#stats').textContent=shown.length+' of '+rows.length+' locations · '+(feed?rows.filter(r=>r.current).length+' confirmed in 30 days · '+rows.filter(r=>r.due).length+' due':'Confirmation feed unavailable')+' · Registry snapshot '+date(audit.asOf)
   const list=$('section');list.replaceChildren()
   for(const r of shown){
    const item=add(list,'article'),a=add(item,'div'),b=add(item,'div')
    add(a,'b',r.site)
    add(a,'small',r.study+(r.unnamed?' · Hospital unconfirmed':''))
    add(a,'a','View trial →').href='/trial.html?id='+r.study
    add(b,'b',!feed?'Status unavailable':r.conflict?'Conflicting reports':r.due?'Review due':'Up to date')
    add(b,'small',r.review?'Last response · '+r.review.status+' · '+date(r.review.at)+' · Due '+date(r.review.at+14*day):feed?'No coordinator confirmation':'Try again later')
    if(r.conflict)add(b,'a','Local source ↗').href=r.source
   }
  }
  $('input').oninput=$('#filter').onchange=draw;draw()
 }
 await load()
})().catch(()=>document.querySelector('#stats').textContent='Cannot load site records. Reload to retry.')
