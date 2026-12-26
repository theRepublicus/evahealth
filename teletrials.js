// Only reviewed, version-matched studies qualify. A regional site is not evidence of a teletrial.
// Satellite records require a named primary site and active satellite, with source and postcode.
let accessOnly=false
function accessFor(s){
 const record=window.evaAccess[s.id]
 return record && record.updated===s.updated && record.source && (record.remote||record.local||record.satellites?.length)?record:null
}
function visitLabel(a){
 return a.satellites?.length?'Teletrial available':a.local?'Local visits available':'Some visits by telehealth'
}
function visitBadge(s){
 const a=accessFor(s)
 return a?'<span class="visitBadge">'+visitLabel(a)+'</span>':''
}
function visitNotes(s){
 const a=accessFor(s)
 if(!a)return ''
 return [['By telehealth',a.remote],['At a local hospital',a.local],['At the clinic',a.onsite]].filter(x=>x[1]).map(([label,text])=>label+' · '+text).join('\n')
}
function visitSummary(s){
 const a=accessFor(s)
 return a?visitBadge(s)+'<ul>'+visitNotes(s).split('\n').map(line=>'<li>'+esc(line)+'</li>').join('')+'</ul><a href="'+esc(a.source)+'" target="_blank" rel="noopener">View study record →</a>':''
}
function localQuestion(s){
 const a=accessFor(s)
 if(!a)return ''
 return a.satellites?.length?'Which visits can I have at the satellite site?':a.local?'Which visits can I have locally?':'Which visits can I have by telehealth?'
}
function savedVisits(s){
 if(!accessFor(s))return ''
 return '<details class="listBrief closer"><summary>'+visitLabel(accessFor(s))+'</summary>'+visitSummary(s)+'<p>'+localQuestion(s)+'</p></details>'
}
function siteMap(s){
 return `<details ontoggle="if(this.open&&!this.querySelector('select'))drawVisitMap(this,'${s.id}')"><summary>View site map</summary></details>`
}
// The map sits in the site list when there are several sites to choose from.
function visitPanel(s){
 const single=ordered(s).length<2
 if(!accessFor(s)&&!single)return '<a class="help travelLink" href="/tools/travel-costs/">Estimate travel costs →</a>'
 return `<section class="sheet visitPanel"><h2>${accessFor(s)?"Travel and local visits":"Study locations"}</h2>
 ${visitSummary(s)}
 ${single?siteMap(s):''}
 ${accessFor(s)?'<details><summary>What to ask my doctor</summary><p>'+localQuestion(s)+'</p></details>':''}
 <a href="/tools/travel-costs/">Estimate travel costs →</a></section>`
}
// Public domain Natural Earth coastline, 1:110m. Positions are approximate, rendered locally.
function drawVisitMap(box,id){
 const s=findStudy(id), a=accessFor(s)
 const entries=s.sites.flatMap((l,i)=>namedLocation(l)?[{label:siteText(l)+' · '+l.review.label,point:sitePoint(l),index:i}]:[])
 for(const sat of a?.satellites||[]){
  if(!s.sites.some(l=>namedLocation(l)&&siteLabel(l)===sat.primary))continue
  entries.push({label:sat.name+' · Satellite of '+sat.primary,point:postalPoints[sat.postcode],sat})
 }
 if(!entries.length){
  box.textContent='No hospital to map. Ask the study team to confirm the location before travelling.'
  return
 }
 const xy=([lat,lon])=>[(lon-110)*8,(-lat-8)*9]
 const dot=(point,colour,r)=>{const [x,y]=xy(point);return `<circle cx="${x}" cy="${y}" r="${r}" stroke="white" stroke-width="2" fill="${colour}"/>`}
 const home=postalPoints[originCode()]
 box.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" viewBox="0 0 368 342"><path fill="#f5dfd3" d="M302,295 306,296 307,307 304,310 303,317 301,314 295,321 293,320 288,320 283,312 282,306 278,298 278,294 283,295 291,298 295,297 302,295ZM129,218 121,223 114,225 112,229 109,233 102,233 97,234 90,232 85,233 79,234 74,239 72,238 68,241 64,244 58,243 53,243 45,237 40,236 40,231 44,229 46,227 45,224 46,218 46,213 41,203 40,198 40,193 37,187 37,185 33,181 32,174 28,167 27,163 30,167 28,159 31,161 34,165 34,160 30,153 29,150 27,147 28,142 30,140 31,136 30,130 33,124 34,131 37,124 44,121 48,118 54,114 57,114 60,115 66,111 71,110 72,108 74,108 78,108 87,105 91,101 93,96 98,92 98,88 99,83 104,76 107,83 111,82 108,77 111,73 114,75 115,68 119,64 121,60 125,59 125,56 129,57 129,55 133,54 137,52 142,56 147,62 152,62 157,63 155,58 159,51 163,48 161,46 165,41 170,38 174,39 181,37 180,32 175,29 179,28 184,30 188,34 195,36 197,35 202,38 207,36 210,36 212,35 216,39 213,44 210,48 208,48 209,52 206,56 203,60 204,63 210,68 217,71 221,74 226,79 229,79 233,82 234,84 242,87 247,84 249,79 250,75 251,71 254,63 253,59 253,56 252,51 253,45 255,43 253,40 255,35 257,30 257,27 260,24 262,28 263,34 265,35 265,39 268,44 269,49 268,52 271,59 277,56 279,59 283,63 282,67 284,75 285,79 287,80 289,88 289,93 291,99 300,103 305,108 311,112 310,114 314,119 317,129 321,127 324,131 326,130 327,139 333,145 337,148 343,155 345,163 345,168 345,173 349,181 348,189 347,193 345,201 345,206 343,213 340,221 334,225 331,232 328,237 326,245 323,249 321,256 320,262 320,265 315,268 306,268 299,272 295,275 291,279 284,275 279,274 280,269 276,271 269,277 262,275 257,273 253,273 245,270 240,265 238,258 237,253 233,250 225,249 228,244 226,237 222,244 215,245 219,240 220,235 223,231 222,224 216,232 211,235 208,242 202,238 202,234 197,227 193,224 194,222 184,216 178,216 171,211 156,212 146,216 137,219 129,218Z"/>
 ${entries.filter(x=>x.point).map(x=>dot(x.point,x.sat?'#00705f':'#47233f',5)).join('')}
 ${home?dot(home,'#bd1655',8):''}<g></g></svg>
 <small>Approximate areas · Purple for trial sites${a?.satellites?.length?', green for satellites':''}${home?', pink for your postcode':''}.</small>
 <label>Explore sites<select>${entries.map((x,i)=>`<option value="${i}" ${s.sites[x.index]===selected(s)?'selected':''}>${esc(x.label)}</option>`).join('')}</select></label><div class="mapChoice" aria-live="polite"></div>`)
 const select=box.querySelector('select')
 select.onchange=()=>{
  const x=entries[select.selectedIndex]
  box.querySelector('svg g').innerHTML=x.point?dot(x.point,x.sat?'#00705f':'#47233f',10):''
  box.querySelector('.mapChoice').innerHTML=(x.point?'':'Map position unavailable. ')+esc(x.label)+(x.sat?` <a href="${esc(x.sat.source)}">Satellite details →</a>`:` <button class="help" onclick="chooseSite('${id}',${x.index})">Choose this site →</button>`)
 }
 select.onchange()
}
function showRemote(){
 const candidates=all.filter(s=>accessFor(s)&&!bad(s))
 const type=candidates.find(s=>s.type===choices[category])?.type||candidates[0]?.type
 if(!type){toast('No confirmed remote or local visits match your answers.');return}
 accessOnly=true;category=choices.indexOf(type);term='';locationFilter='';siteFilter='';limOnly=false;limit=9
 if(originCode())answers[5]=4
 chosen.clear();persist();browse();scrollTo(0,0)
}
