(()=>{
const el=id=>document.getElementById(id),role=el('role'),area=el('area'),query=el('who'),list=el('providers')
const zh={"GP": "全科医生", "Breast care nurse": "乳腺专科护士", "Gynaecological surgeon": "妇科外科医生", "Lymphoedema therapist": "淋巴水肿治疗师", "Oncology physiotherapist": "肿瘤物理治疗师", "Exercise physiologist": "运动生理学家", "Psychologist or counsellor": "心理医生或咨询师", "Fertility specialist": "生育专科医生", "Menopause specialist": "更年期专科医生", "Dietitian": "营养师", "Breast surgeon": "乳腺外科医生", "Gynaecological oncologist": "妇科肿瘤医生", "General surgeon": "普通外科医生", "Plastic surgeon": "整形外科医生", "Medical oncologist": "肿瘤内科医生", "Radiation oncologist": "放射肿瘤医生", "Cancer genetic specialist": "癌症遗传专科医生", "Breast physician": "乳腺内科医生", "Surgical oncologist": "肿瘤外科医生", "MRI-guided breast biopsy": "磁共振引导下乳腺活检"};const health='https://www.healthdirect.gov.au/australian-health-services'
const links={
 'GP':['可安排转诊，协调检查和持续照护。',health],
 'Breast care nurse':['帮助了解诊断并安排就诊。McGrath 护士提供免费支持。','https://www.mcgrathfoundation.com.au/get-support/find-a-nurse/'],
 'Gynaecological surgeon':['如与您的癌症风险有关，可咨询卵巢或输卵管手术。','https://integrate.ranzcog.edu.au/find-womens-health-doctor'],
 'Lymphoedema therapist':['评估肿胀并协助手术或放疗后的康复。','https://www.lymphoedema.org.au/accreditation-nlpr/find-a-practitioner/'],
 'Oncology physiotherapist':['协助手术后手臂活动和恢复，请询问乳腺癌康复经验。',health],
 'Exercise physiologist':['结合治疗、疲劳及恢复情况制定运动计划。','https://www.essa.org.au/Web/Member-location-search.aspx'],
 'Psychologist or counsellor':['协助应对恐惧、家庭变化和治疗后的生活。请询问肿瘤咨询经验。','https://psychology.org.au/find-a-psychologist'],
 'Fertility specialist':['如有生育计划，请在治疗前咨询生育力保存。',health],
 'Menopause specialist':['帮助应对治疗引起的更年期症状。','https://www.menopause.org.au/find-a-member/'],
 'Dietitian':['治疗影响食欲或味觉时，可帮助安排饮食。','https://member.dietitiansaustralia.org.au/faapd']
}
const guide={'Breast surgeon':'讨论切除肿瘤、保乳及重建方案。','Gynaecological oncologist':'讨论遗传性癌症风险相关手术，包括卵巢和输卵管手术。','General surgeon':'这些普外科医生列于乳腺癌团队中。请确认提供哪些乳腺手术。','Plastic surgeon':'讨论乳房重建的时间、费用和可选手术。','Medical oncologist':'讨论药物、第二诊疗意见和临床试验。','Radiation oncologist':'讨论放疗、往返次数与自费费用。','Cancer genetic specialist':'讨论遗传风险以及基因检测是否有帮助。','Breast physician':'讨论乳房症状、检查结果及随访。','Surgical oncologist':'讨论治疗癌症的手术。'}
const safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const norm=v=>Object.entries(zh).reduce((text,[en,cn])=>text.replaceAll(cn,en),v).replace(/活检|活檢/g,'biopsy').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim()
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
 const rating=r?'<a class="rating" aria-label="Read '+r.count+' Doctify reviews for '+safe(d.name)+', rated '+r.score.toFixed(2)+' out of 5" rel="noreferrer" href="'+safe(r.url)+'"><b>★ '+r.score.toFixed(2)+'/5</b> · '+r.count+' 条 Doctify 评价</a>':''
 const note=n?'<details class="note"><summary>BCNA · '+safe(n.kind)+'</summary><div><b>未经核实的英文摘要</b><p>'+safe(n.text)+'</p>'+(n.thread?'未核实原始回复。':'原始讨论不可用。')+'</div></details>':''
 return '<tr><th scope="row">'+safe(d.name)+'<div class="loc">'+safe(d.locations.map(textLoc).join(' · '))+'</div></th>'+
 '<td><span title="'+(v?'Listing matched on '+safe(d.verifiedBy.join(' and ')):'No confirmed second source')+'" class="tag '+(v?'yes':'')+'">'+(v?'✓ 已核实':'未核实')+'</span></td>'+
 '<td class="feedback">'+(rating+note||'<span class="loc">Eva 暂无评价</span>')+'</td>'+
 '<td class="sources"><span>来源</span>'+sources+'</td></tr>'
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
  el('totalcare').textContent=match?'已确认1家私立机构，尚未确认公立机构。':'当前搜索未找到已确认的机构。'
  return
 }
 if(service){
  el('totalcare').textContent='可在全国名录中按地点搜索。'
  list.innerHTML='<h2>'+safe(zh[k]||k)+'</h2><p>'+service[0]+'</p><a href="'+service[1]+'">打开服务查询网站 ↗</a>'
  return
 }
 const found=rows.filter(d=>(!k||d.roles.includes(k))&&(!status.value||checked(d)===(status.value==='Verified'))&&(!rated.checked||d.review)&&(!community.checked||d.community)&&d.locations.some(l=>(!area.value||l[1]===area.value)&&q.split(' ').every(w=>norm(d.name+' '+(d.aliases||'')+' '+textLoc(l)+' '+d.roles.join(' ')).includes(w))))
 el('totalcare').textContent=found.length+' 位专科医生'+' · '+found.filter(checked).length+' 位经两个来源核实'
 if(!found.length){
  list.innerHTML='<p>没有匹配项，请减少筛选条件或<a href="'+health+'">搜索 Healthdirect ↗</a>.</p>'
  return
 }
 for(const job of Object.keys(guide)){
  const group=found.filter(d=>(k||d.roles[0])===job)
  if(!group.length)continue
  const block=document.createElement('div')
  block.className='specialty'
  block.innerHTML='<h2>'+zh[job]+' <small>'+group.length+'</small></h2><p>'+guide[job]+'</p><table aria-label="'+safe(job)+' listings"><thead><tr><th>专科医生</th><th>名录状态</th><th>评价与讨论</th><th>来源</th></tr></thead><tbody></tbody></table>'
  const ul=block.querySelector('tbody'),btn=document.createElement('button')
  let shown=0
  function more(){
   const next=group.slice(shown,shown+(shown||k||found.length<=20?15:4))
   ul.insertAdjacentHTML('beforeend',next.map(line).join(''))
   shown+=next.length
   btn.hidden=shown>=group.length
   btn.textContent='查看更多 '+zh[job].toLowerCase()+' ('+(group.length-shown)+' 位待显示)'
  }
  btn.onclick=()=>{const i=shown;more();ul.children[i].querySelector('a').focus({preventScroll:true})}
  block.append(btn);more();list.append(block)
 }
}
for(const s of ['ACT','NSW','NT','QLD','SA','TAS','VIC','WA'])area.add(new Option(s,s))
for(const [label,options] of [['Specialists',Object.keys(guide)],['Tests',[test]],['Care and support',Object.keys(links)]]){
 const g=document.createElement('optgroup');g.label={"Specialists": "专科医生", "Tests": "检查", "Care and support": "医疗和支持"}[label]
 for(const name of options)g.append(new Option(zh[name]||name,name))
 role.append(g)
}
role.onchange=()=>{if(role.value!==test&&/\b(mri|biopsy|biopsies)\b/.test(norm(query.value)))query.value='';render()}
area.onchange=status.onchange=community.onchange=rated.onchange=access.onchange=query.oninput=render
el('biopsy').onclick=()=>{role.value=test;query.value='';render();access.focus()}
el('resetcare').onclick=()=>{role.value=area.value=status.value=access.value=query.value='';community.checked=rated.checked=false;render()}
fetch('/care-data.json').then(r=>r.json()).then(data=>{rows=data.sort((a,b)=>Number(checked(b))-Number(checked(a))||Number(!!b.review)-Number(!!a.review)||Number(!!b.community)-Number(!!a.community));render()}).catch(()=>{el('totalcare').innerHTML='Listings unavailable. <a href="'+health+'">Search Healthdirect ↗</a>'})
})()
