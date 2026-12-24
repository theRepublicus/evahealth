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
const guide={'Breast surgeon':'Discuss removing cancer, keeping the breast and options for reconstruction.','General surgeon':'These general surgeons are listed with a breast cancer team. Check which breast procedures they offer.','Plastic surgeon':'Discuss breast reconstruction, timing and costs. Confirm which procedures are available.','Medical oncologist':'Discuss medicines, second opinions and clinical trials.','Radiation oncologist':'Discuss radiation, how often you’ll travel and possible out-of-pocket costs.','Cancer genetic specialist':'Discuss inherited risk and whether genetic testing may help.','Breast physician':'Discuss breast symptoms, test results and follow-up.','Surgical oncologist':'Discuss surgery to treat cancer.'}
const safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const norm=v=>v.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim()
const status=el('status'),rated=el('rated'),access=el('access'),test='MRI-guided breast biopsy'
const checked=d=>!!(d.links.Canrefer && d.links.BreastSurgANZ && d.locations.length===1 && d.locations[0][0])
const textLoc=l=>l.filter(Boolean).join(' ')
const title={'Breast physician':'Breast physicians','Cancer genetic specialist':'Cancer genetic specialists'}
let rows=[]
function line(d){
 const v=checked(d),r=d.review
 const sources=Object.entries(d.links).map(([name,url])=>'<a href="'+safe(url)+'">'+name+(name==='BreastSurgANZ'?' (search by name)':' profile')+' ↗</a>').join(' · ')
 return '<li><div><strong>'+safe(d.name)+'</strong><div class="loc">'+safe(d.locations.map(textLoc).join(' · '))+'</div></div>'+
 '<details><summary><span class="tag '+(v?'yes':'')+'">'+(v?'✓ Verified':'Unverified')+'</span></summary><div>'+(v?'Name and suburb match in both directories.':d.links.BreastSurgANZ&&d.links.Canrefer?'The directories list different suburbs.':'One directory listed here.')+' '+sources+'</div></details>'+
 (r?'<a class="rating" href="'+safe(r.url)+'"><b>★ '+r.score.toFixed(2)+'/5</b> · '+r.count+' reviews<br>Doctify ↗</a>':'<span class="loc">No rating on Eva</span>')+'</li>'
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
 const found=rows.filter(d=>(!k||d.roles.includes(k))&&(!status.value||checked(d)===(status.value==='Verified'))&&(!rated.checked||d.review)&&d.locations.some(l=>(!area.value||l[1]===area.value)&&q.split(' ').every(w=>norm(d.name+' '+textLoc(l)+' '+d.roles.join(' ')).includes(w))))
 el('totalcare').textContent=found.length+' specialist'+(found.length===1?'':'s')+' · '+found.filter(checked).length+' verified in two directories · Name and suburb match'
 if(!found.length){
  list.innerHTML='<p>No matches in this directory. Try clearing a filter or <a href="'+health+'">search Healthdirect ↗</a>.</p>'
  return
 }
 for(const job of Object.keys(guide)){
  const group=found.filter(d=>(k||d.roles[0])===job)
  if(!group.length)continue
  const block=document.createElement('div')
  block.className='specialty'
  block.innerHTML='<h2>'+(title[job]||job+'s')+' <small>'+group.length+'</small></h2><p>'+guide[job]+'</p><ul></ul>'
  const ul=block.querySelector('ul'),btn=document.createElement('button')
  let shown=0
  function more(){
   const next=group.slice(shown,shown+(shown||k?15:4))
   ul.insertAdjacentHTML('beforeend',next.map(line).join(''))
   shown+=next.length
   btn.hidden=shown>=group.length
   btn.textContent='Show more '+(title[job]||job+'s').toLowerCase()+' ('+(group.length-shown)+' left)'
  }
  btn.onclick=()=>{const i=shown;more();ul.children[i].querySelector('summary').focus({preventScroll:true})}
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
area.onchange=status.onchange=rated.onchange=access.onchange=query.oninput=render
el('biopsy').onclick=()=>{role.value=test;query.value='';render();access.focus()}
el('resetcare').onclick=()=>{role.value=area.value=status.value=access.value=query.value='';rated.checked=false;render()}
fetch('/care-data.json').then(r=>r.json()).then(data=>{rows=data.sort((a,b)=>Number(checked(b))-Number(checked(a))||Number(!!b.review)-Number(!!a.review));render()}).catch(()=>{el('totalcare').innerHTML='Listings unavailable. <a href="'+health+'">Search Healthdirect ↗</a>'})
})()
