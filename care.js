(()=>{
const el=id=>document.getElementById(id),role=el('role'),area=el('area'),query=el('who'),list=el('providers')
const health='https://www.healthdirect.gov.au/australian-health-services'
const links={
 'GP':['Can arrange referrals and help coordinate tests and ongoing care.',health],
 'Breast care nurse':['Can explain your diagnosis and help plan appointments. McGrath nurses offer free support.','https://www.mcgrathfoundation.com.au/get-support/find-a-nurse/'],
 'Gynaecological surgeon':['Discuss surgery involving the ovaries or fallopian tubes if it’s relevant to your cancer risk.','https://integrate.ranzcog.edu.au/find-womens-health-doctor'],
 'Lymphoedema therapist':['Can assess swelling and help manage it after surgery or radiation.','https://www.lymphoedema.org.au/accreditation-nlpr/find-a-practitioner/'],
 'Oncology physiotherapist':['Can help with arm movement, tightness and recovery after surgery. Ask about breast cancer experience.',health],
 'Exercise physiologist':['Can plan exercise around treatment, fatigue and recovery.','https://www.essa.org.au/Web/Member-location-search.aspx'],
 'Psychologist or counsellor':['Can help with fear, changes at home and life after treatment. Search for cancer experience.','https://psychology.org.au/find-a-psychologist'],
 'Fertility specialist':['If having children matters to you, ask about fertility preservation before treatment starts.',health],
 'Menopause specialist':['Can help manage symptoms caused by treatment.','https://www.menopause.org.au/find-a-member/'],
 'Dietitian':['Can help you plan meals when treatment changes your appetite or taste.','https://member.dietitiansaustralia.org.au/faapd']
}
const guide={'Breast surgeon':'Discuss removing cancer, keeping the breast and options for reconstruction.','Gynaecological oncologist':'Discuss surgery for inherited cancer risk, including options for the ovaries and fallopian tubes.','General surgeon':'These general surgeons are listed with a breast cancer team. Check which breast procedures they offer.','Plastic surgeon':'Discuss breast reconstruction, timing and costs. Confirm which procedures are available.','Medical oncologist':'Discuss medicines, second opinions and clinical trials.','Radiation oncologist':'Discuss radiation, how often you’ll travel and possible out-of-pocket costs.','Cancer genetic specialist':'Discuss inherited risk and whether genetic testing may help.','Breast physician':'Discuss breast symptoms, test results and follow-up.','Surgical oncologist':'Discuss surgery to treat cancer.'}
const safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const norm=v=>v.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim()
const status=el('status'),rated=el('rated'),access=el('access'),test='MRI-guided breast biopsy'
const checked=d=>new Set(d.verifiedBy||[]).size>=2 &&
 d.verifiedBy.every(source=>d.links[source]||(source==='Doctify'&&d.review?.url))
const textLoc=l=>l.filter(Boolean).join(' ')
const title={'Breast physician':'Breast physicians','Cancer genetic specialist':'Cancer genetic specialists'}
let rows=[]
const community=el('community')
function line(d){
 const v=checked(d),r=d.review,n=d.community
 const links=Object.entries(d.links)
 if(r)links.push(['Doctify',r.url])
 if(n?.thread)links.push(['BCNA thread',n.thread])
 const sources=links.map(([name,url])=>'<a rel="noreferrer" href="'+safe(url)+'" aria-label="'+safe(name+' for '+d.name+(name==='BreastSurgANZ'?' — search by name':''))+'">'+safe(name)+'</a>').join('')
 const rating=r?'<a class="rating" aria-label="Read '+r.count+' Doctify reviews for '+safe(d.name)+', rated '+r.score.toFixed(2)+' out of 5" rel="noreferrer" href="'+safe(r.url)+'"><b>★ '+r.score.toFixed(2)+'/5</b> · '+r.count+' reviews on Doctify</a>':''
 const note=n?'<details class="note"><summary>BCNA · '+safe(n.kind)+'</summary><div><b>Unverified summary</b><p>'+safe(n.text)+'</p>'+(n.thread?'Original reply not checked.':'Original thread unavailable.')+'</div></details>':''
 return '<tr><th scope="row">'+safe(d.name)+'<div class="loc">'+safe(d.locations.map(textLoc).join(' · '))+'</div></th>'+
 '<td><span title="'+(v?'Listing matched on '+safe(d.verifiedBy.join(' and ')):'No confirmed second source')+'" class="tag '+(v?'yes':'')+'">'+(v?'✓ Verified':'Unverified')+'</span></td>'+
 '<td class="feedback">'+(rating+note||'<span class="loc">No reviews on Eva</span>')+'</td>'+
 '<td class="sources"><span>Sources</span>'+sources+'</td></tr>'
}
function render(){
 const k=role.value,q=norm(query.value),service=links[k],isTest=k===test||/\b(mri|biopsy|biopsies)\b/.test(q)
 el('clinic').hidden=!isTest
 el('controls').hidden=isTest||!!service
 area.disabled=!!service&&!isTest
 query.disabled=!!service&&!isTest
 list.replaceChildren()
 if(isTest){
  const match=(!area.value||area.value==='NSW')&&access.value!=='Public'&&q.split(' ').every(w=>norm(test+' vacuum assisted needle tissue sample biopsy biopsies nsw 2076 san breast care imaging sydney adventist hospital wahroonga private').split(' ').some(x=>x.startsWith(w)))
  el('san').hidden=!match
  el('noClinic').hidden=match
  el('totalcare').textContent=match?'1 confirmed private site · No public site confirmed by Eva yet.':'0 confirmed sites for this search.'
  return
 }
 if(service){
  el('totalcare').textContent='Search by location in this national directory.'
  list.innerHTML='<h2>'+safe(k)+'</h2><p>'+service[0]+'</p><a href="'+service[1]+'">Open service finder ↗</a>'
  return
 }
 const found=rows.filter(d=>(!k||d.roles.includes(k))&&(!status.value||checked(d)===(status.value==='Verified'))&&(!rated.checked||d.review)&&(!community.checked||d.community)&&d.locations.some(l=>(!area.value||l[1]===area.value)&&q.split(' ').every(w=>norm(d.name+' '+(d.aliases||'')+' '+textLoc(l)+' '+d.roles.join(' ')).includes(w))))
 el('totalcare').textContent=found.length+' specialist'+(found.length===1?'':'s')+' · '+found.filter(checked).length+' verified across two sources'
 if(!found.length){
  list.innerHTML='<p>No matches in this directory. Try clearing a filter or <a href="'+health+'">search Healthdirect ↗</a>.</p>'
  return
 }
 for(const job of Object.keys(guide)){
  const group=found.filter(d=>(k||d.roles[0])===job)
  if(!group.length)continue
  const block=document.createElement('div')
  block.className='specialty'
  block.innerHTML='<h2>'+(title[job]||job+'s')+' <small>'+group.length+'</small></h2><p>'+guide[job]+'</p><table aria-label="'+safe(job)+' listings"><thead><tr><th>Specialist</th><th>Listing</th><th>Reviews &amp; mentions</th><th>Sources</th></tr></thead><tbody></tbody></table>'
  const ul=block.querySelector('tbody'),btn=document.createElement('button')
  let shown=0
  function more(){
   const next=group.slice(shown,shown+(shown||k||found.length<=20?15:4))
   ul.insertAdjacentHTML('beforeend',next.map(line).join(''))
   shown+=next.length
   btn.hidden=shown>=group.length
   btn.textContent='Show more '+(title[job]||job+'s').toLowerCase()+' ('+(group.length-shown)+' left)'
  }
  btn.onclick=()=>{const i=shown;more();ul.children[i].querySelector('a').focus({preventScroll:true})}
  block.append(btn);more();list.append(block)
 }
}
for(const s of ['ACT','NSW','NT','QLD','SA','TAS','VIC','WA'])area.add(new Option(s,s))
for(const [label,options] of [['Specialists',Object.keys(guide)],['Tests',[test]],['Care and support',Object.keys(links)]]){
 const g=document.createElement('optgroup');g.label=label
 for(const name of options)g.append(new Option(name,name))
 role.append(g)
}
role.onchange=()=>{if(role.value!==test&&/\b(mri|biopsy|biopsies)\b/.test(norm(query.value)))query.value='';render()}
area.onchange=status.onchange=community.onchange=rated.onchange=access.onchange=query.oninput=render
el('biopsy').onclick=()=>{role.value=test;query.value='';render();access.focus()}
el('resetcare').onclick=()=>{role.value=area.value=status.value=access.value=query.value='';community.checked=rated.checked=false;render()}
fetch('/care-data.json').then(r=>r.json()).then(data=>{rows=data.sort((a,b)=>Number(checked(b))-Number(checked(a))||Number(!!b.review)-Number(!!a.review)||Number(!!b.community)-Number(!!a.community));render()}).catch(()=>{el('totalcare').innerHTML='Listings unavailable. <a href="'+health+'">Search Healthdirect ↗</a>'})
})()
