(()=>{
 const names={open:'Open for recruitment',paused:'Recruitment paused',closed:'Closed to recruitment',waitlist:'Waitlist only',removed:'No longer participating'}
 const label=r=>!r.status?r.baseline||'Ask about recruitment':(r.due?'Recheck with the team · Last reported ':'')+names[r.status]+' · '+new Date(r.at).toLocaleDateString('en-AU',{timeZone:'Australia/Sydney'})
 const params=new URLSearchParams(location.search)
 const publicView=document.querySelector('#centreTrials')
 const slug=params.get('site')||'icon-cancer-centre-hobart'
 const node=(tag,txt)=>{const n=document.createElement(tag);n.textContent=txt;return n}
 const path=f=>'/facilities/public.html?site='+encodeURIComponent(f.slug)
 function publicPage(f){
  if(!f){publicView.textContent='Centre unavailable.';return}
  publicView.replaceChildren(node('h1',f.name),node('p','Ask the research team about places and eligibility before travelling.'))
  for(const r of f.rows){
   if(params.get('trial')&&params.get('trial')!==r.id)continue
   const a=node('article','')
   a.append(node('small',r.id),node('h2',r.acronym||r.title))
   if(r.acronym)a.append(node('p',r.title))
   a.append(node('strong',label(r)))
   if(r.baseline){const link=node('a','Study details →');link.href='/trial.html?id='+r.id;a.append(link)}
   publicView.append(a)
  }
  const phone=node('a','Call reception · '+f.phone);phone.href='tel:'+f.phone;publicView.append(phone)
 }
 function render(all){
  const f=all.find(c=>c.slug===slug)
  if(publicView)return publicPage(f)
  const hob=all.find(c=>c.slug==='icon-cancer-centre-hobart')
  const section=document.querySelector('#hobart-updates')
  if(section&&hob){
   const a=node('a','View current recruitment at Icon Hobart →');a.href=path(hob);a.style.display='block';section.append(a)
   for(const r of hob.rows){
    const card=section.querySelector('a[href="/studies/'+r.id.toLowerCase()+'/"]')?.closest('article')
    if(card&&r.status)card.querySelector('p').textContent=label(r)
   }
  }
  const detail=hob?.rows.find(r=>location.pathname==='/studies/'+r.id.toLowerCase()+'/')
  if(detail?.status){
   const badge=document.querySelector('.studyLabel')
   if(badge){badge.textContent='Icon Hobart · '+label(detail);if(badge.nextElementSibling?.tagName==='P')badge.nextElementSibling.textContent='Contact the Hobart research team to check current options.'}
  }
  if(!document.querySelector('script[data-app]'))return
  function sync(){
   const q=document.querySelector('#query')?.value.toLowerCase().trim()
   const hits=document.querySelector('#hits')
   if(!hits)return
   const panel=document.querySelector('#hobartStudies')
   if(panel&&hob)for(const r of hob.rows){
    if(!r.status)continue
    const p=panel.querySelector('a[href="/studies/'+r.id.toLowerCase()+'/"]')?.parentElement
    if(p&&p.lastChild.textContent!==label(r))p.lastChild.textContent=label(r)
   }
   const old=document.querySelector('#extraTrials')
   if(old&&old.dataset.query===q)return
   old?.remove()
   if(!q||q.length<3)return
   const block=node('aside','');block.id='extraTrials';block.dataset.query=q
   for(const c of all)for(const r of c.rows){
    if(r.baseline||!q.split(/\s+/).every(w=>[c.name,r.id,r.acronym,r.title].join(' ').toLowerCase().includes(w)))continue
    const a=node('a',(r.acronym||r.title)+' · '+c.name+' · '+label(r))
    a.href=path(c)+'&trial='+r.id
    a.style.cssText='display:block;padding:16px;background:#faf2ef;border-radius:12px;margin:10px 0'
    block.append(a)
   }
   if(block.childElementCount)hits.before(block)
  }
  sync();document.addEventListener('input',sync)
  new MutationObserver(sync).observe(document.querySelector('main'),{childList:true,subtree:true})
 }
 fetch('https://eva-visit-counts.khalaresearch.chatgpt.site/facilities',{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'}).then(r=>r.json()).then(render).catch(()=>{if(publicView)publicView.textContent='Unable to load the centre. Please refresh.'})
})()
