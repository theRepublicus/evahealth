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
 return each(rows,async r=>({...r,ids:registryIds(await get(r.url)),open:/^open/i.test(r.status)}))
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
   title:decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1]||''),status,open:!/closed|complete|suspend|coming|not/i.test(status),
   locations,ids:registryIds(text.join('\n')),disease:text[at('Disease')+1]||''}
 })).filter(Boolean)
}
const words=s=>new Set(s.toLowerCase().match(/[a-z0-9]{4,}/g)||[])
const alike=(a,b)=>{const x=words(a),y=words(b),both=[...x].filter(w=>y.has(w)).length;return both/Math.max(1,x.size+y.size-both)}
// The registry has postcodes such as "SA 5000" and "50000", or a neighbouring postcode for the same suburb.
const place=/^(cancer|centre|hospital|private|university|genesiscare|icon|health|oncology|medical|radiation|haematology|terrace|south|north|sydney|melbourne|brisbane|perth|adelaide)$/
function sameCentre(source,l){
 const zip=source.match(/ (\d{4})$/)?.[1]
 if(!zip)return false
 if(String(l.zip).replace(/\D/g,'').slice(0,4)===zip)return true
 const named=(l.name+' '+l.city).toLowerCase()
 return [...words(source.replace(/\d+$/,''))].some(w=>!place.test(w)&&named.includes(w))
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
  if(match&&r.open)r.sites=match.sites.filter(l=>r.locations.includes(l.name)||new RegExp(r.group,'i').test(l.name)&&r.locations.some(p=>r.group==='Icon'?[...words(p)].some(w=>(l.name+' '+l.city).toLowerCase().includes(w)):sameCentre(p,l))).map(l=>[l.name,l.city,l.zip].join('|'))
  const old=prior.find(p=>p.url===r.url)
  if(prior.length&&!old)report.push('NEW LISTING · '+r.group+' '+r.name+' · '+r.url)
  if(old&&old.status!==r.status)report.push('STATUS CHANGED · '+r.group+' '+r.name+' · '+old.status+' → '+r.status)
  const breast=r.group==='Icon'||/breast/i.test(r.disease+' '+r.title)
  if(old&&old.locations.join()!==r.locations.join())report.push('LOCATIONS CHANGED · '+r.group+' '+r.name+' · '+old.locations.join(', ')+' → '+r.locations.join(', '))
  if(!match){if(r.open&&breast)report.push('NOT ON EVA · '+r.group+' '+r.name+' · '+r.ids.join(', ')+' · '+await why(r.ids[0]).catch(()=>'registry not checked')+' · '+r.url);continue}
  const mine=match.sites.filter(l=>new RegExp(r.group,'i').test(l.name))
  if(!r.open)report.push('SOURCE NOT RECRUITING · '+r.group+' '+r.name+' · '+match.id+' · '+r.status)
  const has=place=>match.sites.some(l=>{if(sameCentre(place,l))return true
   const p=[...words(place)].filter(w=>!/^(cancer|centre|hospital|private|university|genesiscare|icon)$/.test(w));return p.length&&p.every(w=>(l.name+' '+l.city).toLowerCase().includes(w))})
  const missing=r.locations.filter(p=>!has(p))
  if(r.open&&missing.length)report.push('LOCATION NOT ON EVA · '+r.group+' '+r.name+' · '+match.id+' · '+missing.join(', '))
  const extra=mine.filter(l=>r.group==='Icon'?!r.locations.some(p=>[...words(p)].some(w=>(l.name+' '+l.city).toLowerCase().includes(w))):!r.locations.some(p=>sameCentre(p,l)))
  if(r.open&&r.locations.length&&extra.length)report.push('ON EVA, NOT ON SOURCE · '+r.group+' '+r.name+' · '+match.id+' · '+extra.map(l=>l.name+' '+l.zip).join(', '))
 }
 for(const p of prior)if(!listings.some(r=>r.url===p.url))report.push('LISTING REMOVED · '+p.group+' '+p.name+' · '+(p.study||'not on Eva'))
 listings.sort((a,b)=>a.url.localeCompare(b.url))
 fs.writeFileSync(file+'.next',JSON.stringify({asOf:new Date().toISOString().slice(0,10),failed,listings},null,1)+'\n')
 fs.renameSync(file+'.next',file)
 console.log('Hospital listings checked: '+listings.length+', matched to Eva: '+listings.filter(r=>r.study).length)
 for(const f of failed)console.log('NOT CHECKED · '+f)
 console.log(report.length?report.join('\n'):'No differences found')
 return {report,failed}
}
module.exports={check}
if(require.main===module)check().then(r=>{if(r.failed.length)process.exitCode=1})
