const fs=require('fs')
const read=p=>fs.readFileSync(p,'utf8')
module.exports=({prod,code,groups,areas,logo,notes,stamp,jsonCity})=>{
 const dir=prod?'public/hospitals':'hospitals'
 const db=JSON.parse(read('facilities.json')),contacts=JSON.parse(read('contacts.json'))
 const model=code+'\n'+read('hospital-model.js')
 const {safe,facilities,hospitalSlug,hospitalCards,phoneLink,totalText,studyIllustration}=new Function(model+';return {safe,facilities,hospitalSlug,hospitalCards,phoneLink,totalText,studyIllustration}')()
 fs.writeFileSync(dir+'/trials.js',model+'\n'+read('hospital-live.js'))
 fs.copyFileSync('hospital.css',dir+'/location.css')
 const seen=new Set()
 for(const a of areas)for(const l of facilities(groups[a.slug])){
  const name=l.name,slug=hospitalSlug(name),dest=dir+'/'+slug
  if(!slug||seen.has(slug))throw Error('Duplicate facility '+name)
  seen.add(slug)
  const rows=groups[a.slug].filter(s=>s.sites.some(x=>x.name===name))
  const {photo,w,h,url,addr,phone}=db[name]||{}
  const canonical='https://evahealth.com.au/hospitals/'+slug+'/'
  const title='Breast cancer trials at '+name
  const place=l.city+', '+a.state
  const description='Find recruiting breast cancer studies at '+name+' in '+place+'. Check who each study is for, see the location and contact the study team.'
  const schema={'@context':'https://schema.org','@type':'CollectionPage',name:title,url:canonical,description,inLanguage:'en-AU',about:{'@type':'Organization',name,url:url||undefined,address:{'@type':'PostalAddress',addressLocality:l.city,addressRegion:a.state,addressCountry:'AU'},telephone:phone||undefined},mainEntity:{'@type':'ItemList',itemListElement:rows.map((s,i)=>({'@type':'ListItem',position:i+1,name:s.name,url:'https://clinicaltrials.gov/study/'+s.id}))}}
  const folder=photo&&fs.existsSync('fast/'+photo)?'fast':'hospital-images'
  const image=photo?'<img fetchpriority="high" src="../../'+folder+'/'+photo+'" alt="'+safe(name)+'" width="'+w+'" height="'+h+'">':''
  const html=`<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><link rel="icon" sizes="32x32" href="/favicon.png"><link rel="icon" type="image/svg+xml" sizes="any" href="/favicon.svg"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
 ${prod?'':'<meta name="robots" content="noindex,follow">'}<title>${safe(title)} | Eva</title><meta name="description" content="${safe(description)}"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${safe(title)}"><meta property="og:url" content="${canonical}">${w>=1000?'<meta property="og:image" content="https://evahealth.com.au/hospital-images/'+photo+'">':''}
 <script type="application/ld+json">${jsonCity(schema)}</script><link rel="stylesheet" href="../../guides/style.css"><link rel="stylesheet" href="../location.css"><script defer src="../trials.js"></script></head>
 <body><header class="wrap"><a href="../../" class="logo" aria-label="Eva home">${logo}eva</a><nav><a href="../../cities/">All cities</a><a href="../../#saved" class="pill">♡ My trials</a></nav></header>
 <main><div class="hero"><div class="wrap"><div><a href="../../cities/${a.slug}/">← ${a.name} studies</a><h1>${safe(name)}</h1>
 <p>${safe(place)}${addr?'<br>'+safe(addr):''}<br><a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(name+' '+(addr||place)+' Australia')}">View map ↗</a>${phone?'<br>Reception · '+phoneLink(phone):''}</p>
 <div class="actions"><a class="pill" href="#studies">See studies &amp; contacts ↓</a>${url?'<a href="'+safe(url)+'">Site website ↗</a>':''}</div></div>
 <div class="scene">${w>=500?image:studyIllustration(a.art)+image}</div></div></div>
 <section id="studies" class="wrap"><h2>Recruiting breast cancer studies</h2><p>Contact the study team to check availability and eligibility before travelling.</p>
 <p class="note"><strong aria-live="polite" id="count">${totalText(rows.length)}</strong> · ClinicalTrials.gov · <span id="updated">Saved data from ${stamp}</span></p>
 <div class="grid" id="list">${hospitalCards(rows,name,contacts)}</div></section>
 <div class="band"><section class="wrap"><h2>Looking for more options?</h2><div class="links"><a href="../../cities/${a.slug}/">More in ${a.name} →</a><a href="../../">Search by postcode →</a><a href="../../guides/referrals/">How referrals work →</a></div></section></div></main>
 <footer><div class="wrap"><a href="../../">Eva trial finder</a><a href="../">Photo credits</a><a href="https://clinicaltrials.gov/">ClinicalTrials.gov</a></div></footer>
 <script type="application/json" id="location-data">${jsonCity({slug:a.slug,facility:name})}</script></body></html>`
  fs.mkdirSync(dest,{recursive:true})
  fs.writeFileSync(dest+'/index.html',html)
 }
 console.log(seen.size,'facility pages')
}
