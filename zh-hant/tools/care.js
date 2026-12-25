(()=>{
const el=id=>document.getElementById(id),role=el('role'),area=el('area'),query=el('who'),list=el('providers')
const zh={"GP": "全科醫生", "Breast care nurse": "乳腺專科護士", "Gynaecological surgeon": "婦科外科醫生", "Lymphoedema therapist": "淋巴水腫治療師", "Oncology physiotherapist": "腫瘤物理治療師", "Exercise physiologist": "運動生理學家", "Psychologist or counsellor": "心理醫生或諮詢師", "Fertility specialist": "生育專科醫生", "Menopause specialist": "更年期專科醫生", "Dietitian": "營養師", "Breast surgeon": "乳腺外科醫生", "Gynaecological oncologist": "婦科腫瘤醫生", "General surgeon": "普通外科醫生", "Plastic surgeon": "整形外科醫生", "Medical oncologist": "腫瘤內科醫生", "Radiation oncologist": "放射腫瘤醫生", "Cancer genetic specialist": "癌症遺傳專科醫生", "Breast physician": "乳腺內科醫生", "Surgical oncologist": "腫瘤外科醫生", "MRI-guided breast biopsy": "磁共振引導下乳腺活檢"};const health='https://www.healthdirect.gov.au/australian-health-services'
const links={
 'GP':['可安排轉診，協調檢查和持續照護。',health],
 'Breast care nurse':['幫助瞭解診斷並安排就診。McGrath 護士提供免費支持。','https://www.mcgrathfoundation.com.au/get-support/find-a-nurse/'],
 'Gynaecological surgeon':['如與您的癌症風險有關，可諮詢卵巢或輸卵管手術。','https://integrate.ranzcog.edu.au/find-womens-health-doctor'],
 'Lymphoedema therapist':['評估腫脹並協助手術或放療後的康復。','https://www.lymphoedema.org.au/accreditation-nlpr/find-a-practitioner/'],
 'Oncology physiotherapist':['協助手術後手臂活動和恢復，請詢問乳癌康復經驗。',health],
 'Exercise physiologist':['結合治療、疲勞及恢復情況制定運動計劃。','https://www.essa.org.au/Web/Member-location-search.aspx'],
 'Psychologist or counsellor':['協助應對恐懼、家庭變化和治療後的生活。請詢問腫瘤諮詢經驗。','https://psychology.org.au/find-a-psychologist'],
 'Fertility specialist':['如有生育計劃，請在治療前諮詢生育力保存。',health],
 'Menopause specialist':['幫助應對治療引起的更年期症狀。','https://www.menopause.org.au/find-a-member/'],
 'Dietitian':['治療影響食慾或味覺時，可幫助安排飲食。','https://member.dietitiansaustralia.org.au/faapd']
}
const guide={'Breast surgeon':'討論切除腫瘤、保乳及重建方案。','Gynaecological oncologist':'討論遺傳性癌症風險相關手術，包括卵巢和輸卵管手術。','General surgeon':'這些普外科醫生列於乳癌團隊中。請確認提供哪些乳腺手術。','Plastic surgeon':'討論乳房重建的時間、費用和可選手術。','Medical oncologist':'討論藥物、第二診療意見和臨牀試驗。','Radiation oncologist':'討論放療、往返次數與自費費用。','Cancer genetic specialist':'討論遺傳風險以及基因檢測是否有幫助。','Breast physician':'討論乳房症狀、檢查結果及隨訪。','Surgical oncologist':'討論治療癌症的手術。'}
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
 const rating=r?'<a class="rating" aria-label="Read '+r.count+' Doctify reviews for '+safe(d.name)+', rated '+r.score.toFixed(2)+' out of 5" rel="noreferrer" href="'+safe(r.url)+'"><b>★ '+r.score.toFixed(2)+'/5</b> · '+r.count+' 則 Doctify 評價</a>':''
 const note=n?'<details class="note"><summary>BCNA · '+safe(n.kind)+'</summary><div><b>未經覈實的英文摘要</b><p>'+safe(n.text)+'</p>'+(n.thread?'未覈實原始回覆。':'原始討論不可用。')+'</div></details>':''
 return '<tr><th scope="row">'+safe(d.name)+'<div class="loc">'+safe(d.locations.map(textLoc).join(' · '))+'</div></th>'+
 '<td><span title="'+(v?'Listing matched on '+safe(d.verifiedBy.join(' and ')):'No confirmed second source')+'" class="tag '+(v?'yes':'')+'">'+(v?'✓ 已覈實':'未覈實')+'</span></td>'+
 '<td class="feedback">'+(rating+note||'<span class="loc">Eva 暫無評價</span>')+'</td>'+
 '<td class="sources"><span>來源</span>'+sources+'</td></tr>'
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
  el('totalcare').textContent=match?'已確認1傢俬立機構，尚未確認公立機構。':'當前搜索未找到已確認的機構。'
  return
 }
 if(service){
  el('totalcare').textContent='可在全國名錄中按地點搜索。'
  list.innerHTML='<h2>'+safe(zh[k]||k)+'</h2><p>'+service[0]+'</p><a href="'+service[1]+'">打開服務查詢網站 ↗</a>'
  return
 }
 const found=rows.filter(d=>(!k||d.roles.includes(k))&&(!status.value||checked(d)===(status.value==='Verified'))&&(!rated.checked||d.review)&&(!community.checked||d.community)&&d.locations.some(l=>(!area.value||l[1]===area.value)&&q.split(' ').every(w=>norm(d.name+' '+(d.aliases||'')+' '+textLoc(l)+' '+d.roles.join(' ')).includes(w))))
 el('totalcare').textContent=found.length+' 位專科醫生'+' · '+found.filter(checked).length+' 位經兩個來源核實'
 if(!found.length){
  list.innerHTML='<p>沒有匹配項，請減少篩選條件或<a href="'+health+'">搜索 Healthdirect ↗</a>.</p>'
  return
 }
 for(const job of Object.keys(guide)){
  const group=found.filter(d=>(k||d.roles[0])===job)
  if(!group.length)continue
  const block=document.createElement('div')
  block.className='specialty'
  block.innerHTML='<h2>'+zh[job]+' <small>'+group.length+'</small></h2><p>'+guide[job]+'</p><table aria-label="'+safe(job)+' listings"><thead><tr><th>專科醫生</th><th>名錄狀態</th><th>評價與討論</th><th>來源</th></tr></thead><tbody></tbody></table>'
  const ul=block.querySelector('tbody'),btn=document.createElement('button')
  let shown=0
  function more(){
   const next=group.slice(shown,shown+(shown||k||found.length<=20?15:4))
   ul.insertAdjacentHTML('beforeend',next.map(line).join(''))
   shown+=next.length
   btn.hidden=shown>=group.length
   btn.textContent='查看更多 '+zh[job].toLowerCase()+' ('+(group.length-shown)+' 位待顯示)'
  }
  btn.onclick=()=>{const i=shown;more();ul.children[i].querySelector('a').focus({preventScroll:true})}
  block.append(btn);more();list.append(block)
 }
}
for(const s of ['ACT','NSW','NT','QLD','SA','TAS','VIC','WA'])area.add(new Option(s,s))
for(const [label,options] of [['Specialists',Object.keys(guide)],['Tests',[test]],['Care and support',Object.keys(links)]]){
 const g=document.createElement('optgroup');g.label={"Specialists": "專科醫生", "Tests": "檢查", "Care and support": "醫療和支持"}[label]
 for(const name of options)g.append(new Option(zh[name]||name,name))
 role.append(g)
}
role.onchange=()=>{if(role.value!==test&&/\b(mri|biopsy|biopsies)\b/.test(norm(query.value)))query.value='';render()}
area.onchange=status.onchange=community.onchange=rated.onchange=access.onchange=query.oninput=render
el('biopsy').onclick=()=>{role.value=test;query.value='';render();access.focus()}
el('resetcare').onclick=()=>{role.value=area.value=status.value=access.value=query.value='';community.checked=rated.checked=false;render()}
fetch('/care-data.json').then(r=>r.json()).then(data=>{rows=data.sort((a,b)=>Number(checked(b))-Number(checked(a))||Number(!!b.review)-Number(!!a.review)||Number(!!b.community)-Number(!!a.community));render()}).catch(()=>{el('totalcare').innerHTML='Listings unavailable. <a href="'+health+'">Search Healthdirect ↗</a>'})
})()
