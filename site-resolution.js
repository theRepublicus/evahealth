const reviewLabels={open:'Accepting enquiries',waitlist:'Waitlist only',paused:'Recruitment paused',closed:'Closed to recruitment',removed:'No longer participating'}
const authority=['coordinator','hospital','sponsor','directory','registry']
// Compare exact-site evidence. A dated local observation is not the effective
// date of the hospital decision. A reply must be later than the observation day
// in Sydney (strictly later for timestamped disagreements).
function resolveRecruitment(key,local,evidence,now=Date.now()){
 const day=86400000,sydney=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Australia/Sydney'}).format(t)
 const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d&&d<=sydney(now)
 const validAt=r=>Number.isFinite(r.at)&&r.at>0&&r.at<=now
 const rows=evidence.filter(r=>r&&r.key===key&&authority.includes(r.source)&&Object.hasOwn(reviewLabels,r.status))
 if(local?.status&&authority.includes(local.source)&&Object.hasOwn(reviewLabels,local.status))rows.push(local)
 const latest=authority.flatMap(source=>{
  const group=rows.filter(r=>r.source===source&&validAt(r))
  const at=Math.max(...group.map(r=>r.at))
  return group.filter(r=>r.at===at)
 })
 const best=latest[0],coordinator=latest.find(r=>r.source==='coordinator')
 const fresh=r=>r&&now-r.at<30*day
 // Undated negative evidence and tied, incompatible reports cannot safely reopen a site.
 const undatedNegative=rows.some(r=>r.status!=='open'&&(!Number.isFinite(r.at)||r.at<=0))
 const disagreement=coordinator&&latest.some(r=>r.status!==coordinator.status&&r.at>=coordinator.at)
 const afterObservation=!local?.conflict||(validDate(local.conflictObserved)&&coordinator&&sydney(coordinator.at)>local.conflictObserved)
 if(fresh(coordinator)&&afterObservation&&!disagreement&&!undatedNegative)
  return {label:reviewLabels[coordinator.status],note:'Coordinator confirmed · '+new Date(coordinator.at).toLocaleDateString('en-AU'),available:coordinator.status==='open',confirmed:true,at:coordinator.at}
 const unresolved=local?.conflict||undatedNegative||latest.some(r=>r.status!=='open')
 if(unresolved)return {label:'Conflicting reports',note:'The registry lists this location as recruiting. Ask Eva to check before travelling.',available:false,unresolved:true}
 if(fresh(best)&&best.source!=='registry'&&best.source!=='coordinator')
  return {label:({hospital:'Hospital',sponsor:'Sponsor or CRO',directory:'Local directory'})[best.source]+' lists as open',note:'Source checked · '+new Date(best.at).toLocaleDateString('en-AU'),available:true}
 return {label:'Listed as recruiting',note:'Registry listing · Places unconfirmed',available:true}
}
