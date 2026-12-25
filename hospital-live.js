const {slug,facility}=JSON.parse(document.getElementById('location-data').textContent)
const stampNode=document.getElementById('updated')
async function updateHospital(){
 let data=[],token='',expected
 do{
  const page=await retrieve(apiURL+',CentralContactPhone,CentralContactEMail,CentralContactRole,LocationContactPhone,LocationContactEMail,LocationContactRole,CentralContactPhoneExt,LocationContactPhoneExt'+(token?'&pageToken='+encodeURIComponent(token):''))
  expected??=page.totalCount
  data.push(...page.studies)
  token=page.nextPageToken
  if(data.length>5000)throw Error()
 }while(token)
 if(!expected||expected!==data.length)throw Error()
 const [notes]=await Promise.all([fetchNotes(),loadEvidence()])
 const rows=cityData(normalize(data),notes)[slug].filter(s=>s.sites.some(l=>l.name===facility))
 const list=document.getElementById('list')
 const markup=hospitalCards(rows,facility,contactData(data))
 const template=document.createElement('template')
 template.innerHTML=markup
 if(!list.isEqualNode(Object.assign(list.cloneNode(false),{innerHTML:markup})))list.replaceChildren(template.content)
 document.getElementById('count').textContent=totalText(rows.length)
 stampNode.textContent='Checked '+new Date().toLocaleDateString('en-AU')
}
updateHospital().catch(()=>stampNode.textContent+=' · Live update unavailable')
