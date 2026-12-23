function contactData(raw){
 const result={}
 for(const {protocolSection:p} of raw){
  const c=p.contactsLocationsModule||{}
  for(const l of c.locations||[]){
   if(l.country!=='Australia'||l.status!=='RECRUITING')continue
   const pick=list=>list?.find(x=>x.email||x.phone)
   const local=pick(l.contacts),team=local||pick(c.centralContacts)
   if(team){
    const key=encodeURIComponent(JSON.stringify([l.facility||'Study site',l.city||'',l.zip||'']))
    const {phone,email,phoneExt}=team
    result[p.identificationModule.nctId+key]={local:!!local,phone,email,phoneExt}
   }
  }
 }
 return result
}
function phoneLink(phone,ext){
 if(!phone)return ''
 let dial=phone.replace(/[^+0-9]/g,'').replace(/^\+?610?(?=[2378]\d{8}$)/,'+61')
 const number=/^(?:\+\d{7,15}|0[2378]\d{8}|1800\d{6})$/.test(dial)?'<a href="tel:'+dial+'">'+safe(phone)+'</a>':safe(phone)
 return number+(ext?' ext. '+safe(ext):'')
}
function hospitalCards(rows,facility,contacts){
 return rows.map((s,i)=>{
  const site=s.sites.find(l=>l.name===facility)
  const {local,phone,email,phoneExt}=contacts[s.id+site.key]||{}
  const info=[phoneLink(phone,phoneExt),email&&/^[^\s?]+@[^\s?]+$/.test(email)?'<a href="mailto:'+safe(email)+'">'+safe(email)+'</a>':''].filter(Boolean)
  const block='<div class="contact">'+(info.length?'<strong>'+(local?'Site contact':'Central study contact')+'</strong>'+info.join('<br>'):'<a href="https://clinicaltrials.gov/study/'+s.id+'#contacts-and-locations">Find study contacts ↗</a>')+'</div>'
  return cityCard(s,i,facility).replace(/<p class="site">.*?<\/p>/s,()=>block)
 }).join('')||'<p>No recruiting studies listed here right now. <a href="../../cities/">Explore other sites →</a></p>'
}
