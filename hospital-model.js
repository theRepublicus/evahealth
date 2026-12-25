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
  const route=local?'Quote '+safe(s.id)+' when asking about openings.':'Ask for the coordinator at '+safe(facility)+' and quote '+safe(s.id)+'.'
  const block='<div class="contact">'+(info.length?'<strong>'+(local?'Local study team':'Main study team')+'</strong>'+info.join('<br>')+'<p class="route">'+route+'</p>':'<a href="/trial.html?id='+s.id+'">Check contact options</a>')+'</div>'
  return cityCard(s,i,facility).replace(/<p class="site">.*?<\/p>/s,()=>block)
 }).join('')||'<p>No trials are listed as open here right now. <a href="../../cities/">Try another location →</a></p>'
}
