// Only explicit follow-ups are stored. Dates are local calendar days.
const followKey='eva.followups.v1'
function planDay(offset=0){
 const d=new Date()
 d.setDate(d.getDate()+offset)
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
function followList(){
 try{
  const rows=JSON.parse(localStorage.getItem(followKey)||'[]')
  return rows.filter(r=>typeof r?.key==='string'&&[r.day,r.due].every(v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v))).sort((a,b)=>a.due.localeCompare(b.due))
 }catch{return []}
}
function planDate(day){
 return new Date(day+'T12:00:00').toLocaleDateString(document.documentElement.lang||'en-AU',{day:'numeric',month:'short',year:'numeric'})
}
function planLabel(due,status){
 if(status==='appointment')return `<span>Appointment</span> · ${planDate(due)}`
 if(status==='reply')return `<span>Reply received</span> · <span>Follow up</span> · ${planDate(due)}`
 return `<span>${due<=planDay()?'Follow up now':'Follow up'}</span> · ${planDate(due)}`
}
function contactPlan(s,l){
 if(!l?.key||unnamedSite(l))return ''
 const r=followList().find(x=>x.key===l.key)
 return `<details class="contactPlan"><summary>${r?planLabel(r.due,r.status):'Already contacted this hospital?'}</summary>
 <form onsubmit="saveFollow(event,'${s.id}',${s.sites.indexOf(l)})">
 <label>Contact date<input name="day" type="date" required max="${planDay()}" value="${r?.day||planDay()}"></label>
 <label><span>Progress</span><select name="status" onchange="this.form.querySelector('[data-due-label]').textContent=this.value==='appointment'?'Appointment date':'Follow-up date'">
 <option value="waiting">Waiting for a reply</option>
 <option value="reply" ${r?.status==='reply'?'selected':''}>Reply received</option>
 <option value="appointment" ${r?.status==='appointment'?'selected':''}>Appointment booked</option></select></label>
 <label><span data-due-label>${r?.status==='appointment'?'Appointment date':'Follow-up date'}</span><input name="due" type="date" required value="${r?.due||planDay(7)}"></label>
 <small>Saved in Profile on this device only. No notifications or messages are sent.</small>
 <div class="planActions"><button class="primary">Save follow-up</button>${r?`<button type="button" class="help" onclick="removeFollow('${s.id}',${s.sites.indexOf(l)})">Remove follow-up</button>`:''}</div>
 <span role="alert"></span></form>
 ${r?`<button type="button" class="help" onclick="followCalendar('${r.due}')">Add to calendar</button>`:''}</details>`
}
function followCalendar(day){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day))return
 const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 const date=day.replaceAll('-','')
 // Keep study, location, diagnosis and contact details out of shared calendars.
 const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Eva//Personal Reminder//EN','BEGIN:VEVENT',
 'UID:personal-'+date+'@evahealth.com.au','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+date,
 'SUMMARY:Personal reminder','CLASS:PRIVATE','TRANSP:TRANSPARENT','END:VEVENT','END:VCALENDAR',''].join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([body],{type:'text/calendar'}))
 a.download='personal-reminder.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function saveFollow(e,id,n){
 e.preventDefault()
 const f=e.target,{day,due,status}=Object.fromEntries(new FormData(f))
 if(due<day){f.querySelector('[role=alert]').textContent='Choose a follow-up date on or after the contact date.';return}
 const s=findStudy(id),l=s.sites[n]
 if(selected(s)!==l)return refreshSite(s)
 storeFollow(l.key,{key:l.key,day,due,status},s)
}
function removeFollow(id,n){
 const s=findStudy(id)
 storeFollow(s.sites[n].key,null,s)
}
function storeFollow(key,entry,s){
 const list=followList().filter(r=>r.key!==key)
 if(entry)list.push(entry)
 try{localStorage.setItem(followKey,JSON.stringify(list))}
 catch{return toast('Could not save changes on this device.')}
 if(mode==='detail'){
  refreshSite(s)
  $('.contactPlan summary')?.focus({preventScroll:true})
 }else profilePage()
 toast(entry?'Follow-up saved':'Follow-up removed')
}
function planSite(key){
 const s=findStudy(key.split('|')[0])
 return [s,s?.sites.find(l=>l.key===key)]
}
function openFollow(key){
 const [s,l]=planSite(key)
 if(!l)return profilePage()
 chosen.set(s.id,l);fixedSites.set(s.id,l)
 openTrial(s.id)
 $('#studySites')?.scrollIntoView({block:'center'})
}
function profilePlan(){
 const list=followList(),studies=[...saved].map(findStudy).filter(Boolean)
 if(!list.length&&!saved.size)return ''
 const unfinished=studies.find(s=>tests(s).some(([i])=>!(i in answers)))
 return `<section class="nextPlan"><h2>Your next steps</h2>
 <div class="planActions">
 ${saved.size?`<button class="help" onclick="shortlist()"><span>Saved trials</span> (${saved.size}) →</button>`:''}
 ${studies.length?`<button class="primary" onclick="brief([...saved].filter(findStudy),true)">Create appointment PDF</button>`:''}</div>
 ${list.map(({key,due,day,status})=>{
  const [s,l]=planSite(key)
  return `<div class="planRow" data-follow="${esc(key)}"><button ${l?'onclick="openFollow(this.parentElement.dataset.follow)"':'disabled'}>
  <strong>${planLabel(due,status)}</strong>${l?esc(siteLabel(l))+' · '+esc(l.city||''):'Site unavailable'}
  <small>${esc(s?.name||key.split('|')[0])}</small><small><span>Contacted</span> · ${planDate(day)}</small></button>
  <button class="help" onclick="storeFollow(this.parentElement.dataset.follow,null)">Remove follow-up</button></div>`
 }).join('')}
 ${unfinished?`<div class="planRow"><button onclick="openTrial('${unfinished.id}');document.getElementById('check').focus()"><strong>Review unanswered questions →</strong>${esc(unfinished.name)}</button></div>`:''}</section>`
}
function criteriaPrompt(s,row){
 if(!row)return ''
 const [i,label,requirement]=row
 return `<div class="nextPlan"><strong>Ask your study team</strong>
 <p>${esc(label)} · ${esc(requirement)}</p>
 <p>How does this requirement apply to me?</p>
 <button class="help" onclick="refine('${s.id}',${i})">Review my answer →</button></div>`
}
