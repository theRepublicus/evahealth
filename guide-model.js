// Shared by the HTML builder and the registry refresh. Never infer a patient's answers.
function guideStudies(rows,topic,notes){
 const output=[]
 for(const s of rows){
  applySiteSources(s)
  s.sites=s.sites.filter(l=>l.review.available)
  if(!s.sites.length)continue
  const v=notes[s.id],known=v&&s.updated&&[v.date,v.previousDate].includes(s.updated)
  const who=known?v.who:s.title,rule=known?v.rule:''
  const triple=/triple[- ]negative|\bTNBC\b/i.test(who)
  const positive=rule.includes('+')||/HER2[- ]positive/i.test(who)
  const negative=rule.includes('-')||/HER2[- ]negative/i.test(who)||triple
  const spread=rule.includes('M')||/\bmetastatic\b|has spread|have spread/i.test(who)
  const surgery=known&&['NCT05417516','NCT05866458','NCT05633654','NCT06393374','NCT05592938'].includes(s.id)||/after (?:breast[- ]conserving |breast )?surgery|after lumpectomy|post[- ]?mastectomy/i.test(who)
  if(!({'triple-negative':triple,her2:positive||negative,metastatic:spread,'after-surgery':surgery,travel:true,referrals:true})[topic])continue
  const sites=s.sites.map(l=>({name:siteLabel(l),city:l.city,state:l.state,verified:verifiedSite(s,l)})).sort((a,b)=>b.verified-a.verified)
  output.push({id:s.id,name:known?v.title:s.title,who:known?v.who:'Check the study groups with the hospital.',ask:known?v.ask:'Is this study open to people with my diagnosis?',sites,positive,negative,research:!known||!v.treatment,known})
 }
 return output.sort((a,b)=>b.sites[0].verified-a.sites[0].verified||Number(b.known)-Number(a.known)||a.name.localeCompare(b.name,'en'))
}
function safe(t){return String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function guideCard(s,topic,index,filter=''){
 const sites=s.sites.filter(l=>topic!=='travel'||!filter||l.state===filter)
 const site=sites[0]
 const published=publishedIds.includes(s.id)
 const finder='../../trial.html?id='+s.id
 const target=published?'/studies/'+s.id.toLowerCase()+'/':finder
 const check=published&&topic==='city'?`<a class="site-check" href="${finder}" aria-label="Could I join ${s.id} at ${safe(site.name)}?">Could I join? →</a>`:''
 const line=topic==='referrals'?s.ask:s.who
 return `<article data-id="${s.id}"><div class="cover">${studyIllustration(index,s.research)}</div><div class="copy"><small>${s.known?s.research?'General research':'New treatments':'Registry listing'} · ${s.id}</small><h3><a href="${target}">${safe(s.name)}</a></h3><p><strong>${topic==='referrals'?'Ask your cancer doctor':'Who it’s for'}</strong> · ${safe(line)}</p><p class="site">${safe(site.name)}<br>${safe([site.city,site.state].filter(Boolean).join(', '))}${sites.length>1?' · +'+(sites.length-1)+' more':''}</p><a class="open" href="${target}" aria-label="View study ${s.id}">View study →</a> ${check}</div></article>`
}
