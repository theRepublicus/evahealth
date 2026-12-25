// A watch is a private snapshot of one search. Compare only settled results.
const watchKey='eva.searchUpdates.v1'
let reviewFeedReady=false,anzFeedReady=false
function watches(){
 try{
  const rows=JSON.parse(localStorage.getItem(evaAccount.deviceKey(watchKey))||'[]')
  return Array.isArray(rows)?rows.filter(w=>w?.query?.answers&&typeof w.query.term==='string'&&(!w.query.answers[4]||typeof w.query.answers[4]!=='string'||Object.hasOwn(postalPoints,w.query.answers[4]))&&w.seen&&typeof w.seen==='object'&&choices[w.query.category]).slice(0,10):[]
 }catch{return []}
}
function writeWatches(rows){
 try{
  if(rows.length)localStorage.setItem(evaAccount.deviceKey(watchKey),JSON.stringify(rows))
  else localStorage.removeItem(evaAccount.deviceKey(watchKey))
  return true
 }catch{popup('<h2>Couldn’t save changes</h2><p>Check browser storage settings and try again.</p>');return false}
}
function currentQuery(){
 return {category,term:term.trim(),locationFilter,siteFilter,accessOnly,limOnly,answers:{...answers}}
}
function watchName(q){
 return [choices[q.category],q.term,q.siteFilter,q.locationFilter,q.answers[4]>0?q.answers[4]:'',Number.isFinite(distances[q.answers[5]])?distances[q.answers[5]]+' km':'',q.accessOnly?'Remote or local':'',q.limOnly?'Verified only':'',Object.keys(q.answers).some(i=>i!=4&&i!=5)?'Health answers':''].filter(Boolean).join(' · ')
}
function watchSnapshot(q){
 const code=typeof q.answers[4]==='string'?q.answers[4]:''
 const km=code?(distances[q.answers[5]]??Infinity):Infinity
 const matches={}
 for(const s of all){
  if(s.type!==choices[q.category]||bad(s,q.answers)||(q.accessOnly&&!accessFor(s)))continue
  const sites=searchSites(s,s.sites,q.term).filter(l=>
   (!q.locationFilter||l.state===q.locationFilter)&&(!q.siteFilter||facility(l)===q.siteFilter)&&
   (!code||siteKm(l,code)<=km)&&(!(code||q.locationFilter||q.siteFilter)||(!unnamedSite(l)&&cardCity(l)&&l.state)||(isANZ(s.id)&&!q.siteFilter)))
  const bySite={}
  for(const l of sites){
   if(q.limOnly&&!verifiedSite(s,l)&&!l.review.confirmed)continue
   bySite[l.key]=l.review.confirmed?(l.review.available?'open':'closed'):l.review.available?'listed':'disputed'
  }
  if(Object.keys(bySite).length)matches[s.id]=bySite
 }
 return matches
}
function watchChanges(w,now){
 const changes=[]
 for(const [id,locations] of Object.entries(now)){
  const before=w.seen[id]
  for(const [key,status] of Object.entries(locations)){
   const old=before?.[key]
   if(old===status)continue
   const study=findStudy(id),site=study.sites.find(l=>l.key===key)
   let label=''
   if(status==='open'&&reviewFeedReady)label=old==='closed'?'Recruitment reopened':'Site confirmed open'
   else if(status==='closed'&&reviewFeedReady&&old)label=site.review.label
   else if(status==='listed'&&!old&&(isANZ(id)?anzFeedReady:live))label=before?'New location listed':'New match'
   if(label){
    changes.push({id,key,label,site,study})
    if(!before)break
   }
  }
 }
 return changes
}
function saveSearch(){
 const query=currentQuery(),rows=watches()
 if(!ready||checking)return
 if(rows.some(w=>JSON.stringify(w.query)===JSON.stringify(query)))return shortlist()
 if(rows.length>=10)return toast('Remove a saved search before adding another.')
 popup(`<h2>Save this search?</h2><p>${esc(watchName(query))}</p>
 <p>Eva checks for new matches and hospital updates when you return. Look under Saved.</p>
 <p>Your search, postcode and any health answers stay in this browser. Anyone using it can see them. Clearing filters keeps saved searches.</p>
 <button class="primary" id="confirmWatch">Save on this browser</button>`)
 $('#confirmWatch').onclick=()=>{
  if(writeWatches([...rows,{query,seen:watchSnapshot(query)}])){modal.close();draw();toast('Search saved. Check Saved for updates.')}
 }
}
function manageWatch(i,action){
 const rows=watches(),w=rows[i]
 if(!w)return draw()
 if(action==='remove'){
  if(!confirm('Delete this saved search and its alerts?'))return
  rows.splice(i,1)
 }else if(action==='read'){
  const current=watchSnapshot(w.query)
  for(const [id,sites] of Object.entries(current)){
   if(!(isANZ(id)?anzFeedReady:live)&&!w.seen[id]&&!Object.values(sites).includes('open'))continue
   const previous=w.seen[id]??={}
   for(const [key,status] of Object.entries(sites)){
    if(status==='listed'&&!(isANZ(id)?anzFeedReady:live))continue
    if(!reviewFeedReady&&(status==='open'||status==='closed'||previous[key]==='closed'||previous[key]==='open'))continue
    previous[key]=status
   }
  }
 }else{
  const q=w.query
  category=q.category;sortBy='match';term=q.term;locationFilter=q.locationFilter;siteFilter=q.siteFilter
  accessOnly=q.accessOnly;limOnly=q.limOnly;answers={...q.answers};chosen.clear();lastInline=null;limit=9
  browse();return
 }
 if(writeWatches(rows))draw()
}
function watchPanel(){
 const rows=watches()
 if(!rows.length||section!=='saved')return ''
 return '<section class="watchPanel"><h2>Saved searches</h2>'+rows.map((w,i)=>{
  const changes=checking?[]:watchChanges(w,watchSnapshot(w.query))
  const incomplete=!live||!reviewFeedReady||!anzFeedReady
  return `<article><strong>${esc(watchName(w.query))}</strong>
  <p>${checking?'Checking for updates…':(changes.length?'Updates since your last review. ':'')+(incomplete?'Some sources are unavailable. Check again later.':changes.length?'':'No new updates')}</p>
  ${changes.map(c=>`<button class="changeLink" data-study-id="${c.id}" data-site-key="${esc(c.key)}" onclick="openWatchUpdate(this)"><b>${esc(c.label)} · ${esc(siteLabel(c.site))}</b><br>${esc(c.study.name)} →</button>`).join('')}
  <div><button onclick="manageWatch(${i},'open')">View results</button>
  ${changes.length?'<button onclick="manageWatch('+i+',&quot;read&quot;)">Mark as read</button>':''}
  <button onclick="manageWatch(${i},'remove')">Delete search</button></div></article>`
 }).join('')+'</section>'
}
function openWatchUpdate(button){
 const s=findStudy(button.dataset.studyId),l=s?.sites.find(site=>site.key===button.dataset.siteKey)
 if(!l)return draw()
 chosen.set(s.id,l);fixedSites.set(s.id,l);openTrial(s.id)
}
addEventListener('storage',e=>{if(e.key===watchKey&&mode==='list')draw()})
