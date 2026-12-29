// Compare Eva with trial pages published by hospital groups. refresh.cjs runs this after each registry scan.
// Run alone with: node hospital-sources.cjs
const fs=require('fs'),{execFile}=require('child_process')
const get=url=>new Promise((ok,no)=>execFile('curl',['--retry','2','--max-time','30','-fsSL','-A','Mozilla/5.0',url],{maxBuffer:30000000},(e,out)=>e?no(Error('Could not read '+url)):ok(out)))
const entities={amp:'&',lt:'<',gt:'>',quot:'"',nbsp:' ',apos:"'"}
const decode=s=>s.replace(/&#x([\da-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16))).replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).replace(/&(amp|lt|gt|quot|nbsp|apos);/g,(_,n)=>entities[n])
const clean=s=>decode(s.replace(/<[^>]+>/g,' ')).replace(/[\u200b\s]+/g,' ').trim()
const lines=h=>decode(h.replace(/<(script|style|svg|header|footer|nav)\b.*?<\/\1>/gs,'').replace(/<(br|\/p|\/div|\/li|\/h\d|\/td|\/tr)[^>]*>/g,'\n').replace(/<[^>]+>/g,'')).split('\n').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean)
// Say why a hospital's trial is missing. Most are not listed as recruiting for breast cancer in Australia.
async function why(id){
 if(!/^NCT/.test(id||''))return 'no registry number to check'
 const p=JSON.parse(await get('https://clinicaltrials.gov/api/v2/studies/'+id)).protocolSection
 const au=(p.contactsLocationsModule?.locations||[]).filter(l=>l.country==='Australia')
 return 'registry: '+p.statusModule.overallStatus+', '+au.filter(l=>l.status==='RECRUITING').length+' of '+au.length+' Australian sites recruiting, conditions: '+(p.conditionsModule?.conditions||[]).slice(0,4).join('; ')
}
async function each(items,fn,width=6){
 const out=[],queue=items.map((x,i)=>[x,i])
 await Promise.all(Array.from({length:width},async()=>{for(let next;next=queue.shift();)out[next[1]]=await fn(next[0])}))
 return out
}
const registryIds=text=>[...new Set((text.match(/NCT\d{8}|ACTRN\d{14}/g)||[]))]
async function icon(){
 const base='https://iconcancercentre.com.au'
 const rows=[]
 for(let page=1;page<20;page++){
  const html=await get(base+'/research/find-a-trial/?diagnosis=Breast+cancer&page='+page)
  const cards=html.match(/<a class="c-trial".*?<\/a>/gs)||[]
  const fresh=cards.map(card=>{
   const text=[...card.matchAll(/<p class="c-trial__text">(.*?)<\/p>/gs)].map(m=>clean(m[1]))
   return {group:'Icon',url:base+card.match(/href="([^"]+)"/)[1],name:clean(card.match(/c-trial__heading">(.*?)<\/p>/s)[1]),title:text[0],
    status:clean(card.match(/c-trial__tag-text">(.*?)<\/div>/s)?.[1]||''),
    locations:(text.find(x=>x.startsWith('Locations'))||'').replace(/^Locations\s*/,'').split(',').map(x=>x.trim()).filter(Boolean)}
  }).filter(r=>!rows.some(x=>x.url===r.url))
  if(!fresh.length)break
  rows.push(...fresh)
 }
 return each(rows,async r=>({...r,ids:registryIds(await get(r.url)),...sourceStatus(r.status)}))
}
async function genesis(){
 const base='https://www.genesiscare.com',directory=await get(base+'/au/clinical-trials-directory')
 const urls=[...new Set([...directory.matchAll(/href="([^"]*\/au\/clinical-trials\/listings\/[^"#?]+)"/g)].map(m=>new URL(m[1],base).href))]
 return (await each(urls,async url=>{
  const html=await get(url),text=lines(html)
  const at=x=>text.findIndex(t=>t.startsWith(x))
  // The status sits beside the page date. Some pages show a date without a status.
  const status=(text.find(t=>/^\D*\d{2} [A-Z][a-z]{2} \d{4}$/.test(t))||'').replace(/\s*\d.*$/,'')
  const from=at('GenesisCare Location(s)'),to=at('Principal Investigator')
  // Each location is a name, an address ending in Australia, then a phone number.
  const block=from<0?[]:text.slice(from+1,to<0?undefined:to)
  const centres=block.flatMap((t,i)=>{const zip=t.match(/, (\d{4}), Australia$/)?.[1];return zip&&i?[{name:block[i-1],zip}]:[]})
  const locations=centres.map(c=>c.name+' '+c.zip)
  // Retired trials return the search page.
  if(!registryIds(text.join('\n')).length&&from<0&&!status)return null
  return {group:'GenesisCare',url,name:clean(html.match(/<title>(.*?)<\/title>/s)?.[1]||'').replace(/^(Our )?Clinical trial:\s*/,'').replace(/\s*\|.*$/,''),
   title:decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1]||''),status,...sourceStatus(status),
   locations,ids:registryIds(text.join('\n')),disease:text[at('Disease')+1]||''}
 })).filter(Boolean)
}
const words=s=>new Set(s.toLowerCase().match(/[a-z0-9]{4,}/g)||[])
const alike=(a,b)=>{const x=words(a),y=words(b),both=[...x].filter(w=>y.has(w)).length;return both/Math.max(1,x.size+y.size-both)}
// A source listing must name the same facility. A postcode, suburb or shared
// word is not a hospital identity: Fiona Stanley and St John of God share 6150.
const normalName=(value,group)=>String(value||'').normalize('NFKD').toLowerCase()
 .replace(/\b(?:genesiscare|icon cancer centre)\b/g,'').replace(/\s+\d{4}$/,'')
 .replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+hospital$/,'')
const generic=new Set(['','hospital','cancer centre','medical centre','research site','study site','clinical trial site','research facility'])
function sameCentre(source,l,group){
 const text=String(source||'').replace(/\s+\d{4}$/,'')
 const aliases=[text,text.replace(/\([^)]*\)/g,''),...[...text.matchAll(/\(([^)]+)\)/g)].map(m=>m[1])]
 const facility=normalName(l.name,group)
 if(generic.has(facility))return false
 // Accept only the named facility or explicit alias on the study page.
 return aliases.some(name=>normalName(name,group)===facility)
}
function sourceStatus(status){
 const value=String(status||'').trim()
 const open=/^(?:open(?: for recruitment)?|recruiting|accepting participants|enrolling)$/i.test(value)
 const listed=!/closed|complete|suspend|coming|not yet|not recruiting|terminated|withdrawn/i.test(value)
 return {open,listed}
}
// Explicit protocol + registry row + hospital listing. Never reuse a suburb match.
const namedRows={
 'NCT07671092|Research Facility|St Leonards|':'St Leonards (North Shore Health Hub) 2065',
 'NCT06824155|GenesisCare Murdoch|Murdoch|6150':'St John of God Hospital, Murdoch 6150',
 'NCT06305962|GenesisCare Murdoch|Murdoch|6150':'St John of God Hospital, Murdoch 6150'
}
function linked(r,l,place){
 return sameCentre(place,l,r.group)||(r.group==='GenesisCare'&&namedRows[[r.study,l.name,l.city,l.zip].join('|')]===place)
}
async function check(){
 const load=f=>JSON.parse(fs.readFileSync(f)),file='hospital-sources.json'
 const own=[...load('au.json').studies,...load('anzctr.json').studies]
 const local=new Function(fs.readFileSync('real.js','utf8').match(/const siteStudies=\[.*?\n\]/s)[0]+';return siteStudies')()
 for(const s of local)if(!own.some(x=>x.id===s.id))own.push(s)
 const prior=fs.existsSync(file)?load(file).listings:[]
 const listings=[],failed=[]
 for(const [group,read] of [['Icon',icon],['GenesisCare',genesis]]){
  try{
   const rows=await read()
   // A redesign can leave a page that loads but lists nothing. Keep the last good copy.
   const before=prior.filter(p=>p.group===group).length
   if(!rows.length||rows.length<before/2)throw Error(group+' returned '+rows.length+' listings, '+before+' before')
   listings.push(...rows)
  }catch(e){failed.push(group+': '+e.message);listings.push(...prior.filter(p=>p.group===group))}
 }
 const report=[]
 for(const r of listings){
  const named=own.find(s=>[s.id,...(s.aliases||[])].some(id=>r.ids.includes(id)))
  // Trust a registry number on the page. Compare titles only when it has none.
  const match=named||(!r.ids.length&&own.find(s=>r.title.length>40&&alike(r.title,s.title)>=.7))||undefined
  r.study=match?.id
  // Eva links a hospital to this page only when the page names that hospital.
  if(match&&r.listed)r.sites=match.sites.filter(l=>r.locations.some(p=>linked(r,l,p))).map(l=>[l.name,l.city,l.zip].join('|'))
  const old=prior.find(p=>p.url===r.url)
  if(prior.length&&!old)report.push('NEW LISTING · '+r.group+' '+r.name+' · '+r.url)
  if(old&&old.status!==r.status)report.push('STATUS CHANGED · '+r.group+' '+r.name+' · '+old.status+' → '+r.status)
  const breast=r.group==='Icon'||/breast|basket|solid tumou?r/i.test(r.disease+' '+r.title+' '+r.name)
  if(old&&old.locations.join()!==r.locations.join())report.push('LOCATIONS CHANGED · '+r.group+' '+r.name+' · '+old.locations.join(', ')+' → '+r.locations.join(', '))
  if(!match){if(r.listed&&breast)report.push('NOT ON EVA · '+r.group+' '+r.name+' · '+r.ids.join(', ')+' · '+await why(r.ids[0]).catch(()=>'registry not checked')+' · '+r.url);continue}
  const mine=match.sites.filter(l=>new RegExp(r.group,'i').test(l.name))
  if(!r.open)report.push('SOURCE RECRUITMENT NOT ESTABLISHED · '+r.group+' '+r.name+' · '+match.id+' · '+(r.status||'status not stated'))
  const has=place=>match.sites.some(l=>linked(r,l,place))
  const missing=r.locations.filter(p=>!has(p))
  if(r.listed&&missing.length)report.push('SOURCE LOCATION NOT MATCHED · '+r.group+' '+r.name+' · '+match.id+' · '+missing.join(', '))
  const extra=mine.filter(l=>!r.locations.some(p=>linked(r,l,p)))
  if(r.listed&&r.locations.length&&extra.length)report.push('EVA LOCATION NOT MATCHED · '+r.group+' '+r.name+' · '+match.id+' · '+extra.map(l=>l.name+' '+l.zip).join(', '))
 }
 for(const p of prior)if(!listings.some(r=>r.url===p.url))report.push('LISTING REMOVED · '+p.group+' '+p.name+' · '+(p.study||'not on Eva'))
 listings.sort((a,b)=>a.url.localeCompare(b.url))
 fs.writeFileSync(file+'.next',JSON.stringify({asOf:new Intl.DateTimeFormat('sv-SE',{timeZone:'Australia/Sydney'}).format(new Date()),failed,listings},null,1)+'\n')
 fs.renameSync(file+'.next',file)
 console.log('Hospital listings checked: '+listings.length+', matched to Eva: '+listings.filter(r=>r.study).length)
 for(const f of failed)console.log('NOT CHECKED · '+f)
 console.log(report.length?report.join('\n'):'No differences found')
 return {report,failed}
}
module.exports={check,sameCentre,sourceStatus}
if(require.main===module)check().then(r=>{if(r.failed.length)process.exitCode=1})
