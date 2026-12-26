const fs=require('fs'), read=f=>fs.readFileSync(f,'utf8'),topics=require('./topics.cjs')
const prod=process.argv.includes('--production'), root=prod?'public/guides':'guides'
const snapshot=JSON.parse(read('au.json')),reviews=JSON.parse(read('review.json'))
const notes=Object.fromEntries(Object.entries(reviews).map(([id,v])=>[id,{title:v.title,who:v.takeaways?.who,ask:v.takeaways?.ask,date:v.date,previousDate:v.previousDate,rule:v.rule||'',treatment:v.breastCancerCategory==='New treatments'}]))
const notesData=JSON.stringify(notes)
const revision=require('crypto').createHash('sha256').update(notesData).digest('hex').slice(0,16)
fs.writeFileSync(prod?'public/study-notes.json':'study-notes.json',notesData)
const patient=read('patient.js')
const publishedIds=prod?JSON.parse(read('public/studies.json')).studies.map(s=>s.id):[]
const shared=['const publishedIds='+JSON.stringify(publishedIds)+';',`const fetchNotes=()=>retrieve('./../../study-notes.json?v=${revision}')`,read('registry.js'),patient.slice(patient.indexOf('const localSites='),patient.indexOf('// Wikimedia Commons')),read('real.js').slice(read('real.js').indexOf('const siteChecks='),read('real.js').indexOf('let limOnly=')),patient.slice(patient.indexOf('function verifiedSite'),patient.indexOf('function verifiedFirst')),read(fs.existsSync('illustrations.js')?'illustrations.js':'demo.js').split('// A single illustration family')[1].split('\n').slice(1).join('\n'),read('guide-model.js')].join('\n')
const {safe,guideCard,guideStudies,studyIllustration}=new Function(shared+';return {safe,guideCard,guideStudies,studyIllustration}')()
const logo=read('finder.template.html').match(/class="logo"[^>]+>(<svg.*?<\/svg>)/)[1]
const path=t=>'/guides/'+t.slug+'/'
const links=(group,prefix)=>group.map(t=>`<a href="${prefix}${t.slug}/">${safe(t.short)} →</a>`).join('')
fs.mkdirSync(root,{recursive:true})
fs.writeFileSync(root+'/app.js',shared+'\n'+read('guide-live.js'))
fs.copyFileSync('guides.css',root+'/style.css')
const stamp=new Date(snapshot.asOf+'T00:00Z').toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
for(const t of topics){
 const rows=guideStudies(structuredClone(snapshot.studies),t.slug,notes)
 if(!rows.length)throw Error('No studies for '+t.slug)
 const title=t.title+' '+t.accent,canonical='https://evahealth.com.au'+path(t)
 const source=t.source||'https://www.cancer.gov/types/breast/diagnosis/breast-cancer-biomarker-tests'
 const ld={'@context':'https://schema.org','@type':'MedicalWebPage',name:title,url:canonical,description:t.intro,inLanguage:'en-AU',citation:[source,'https://clinicaltrials.gov/'],relatedLink:rows.slice(0,6).map(s=>'https://clinicaltrials.gov/study/'+s.id)}
 const filters=t.slug==='travel'?{'':'All locations',ACT:'ACT',NSW:'NSW',NT:'NT',QLD:'Queensland',SA:'South Australia',TAS:'Tasmania',VIC:'Victoria',WA:'Western Australia'}:t.slug==='her2'?{'':'All HER2 groups',positive:'HER2-positive',negative:'HER2-negative'}:null
 const json=x=>JSON.stringify(x).replaceAll('<','\\u003c')
 const html=`<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><link rel="icon" sizes="32x32" href="/favicon.png"><link rel="icon" type="image/svg+xml" sizes="any" href="/favicon.svg"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
 ${prod?'':'<meta name="robots" content="noindex,follow">'}<title>${safe(title)} | Eva Australia</title><meta name="description" content="${safe(t.intro)}"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${safe(title)}"><meta property="og:description" content="${safe(t.intro)}"><meta property="og:image" content="https://evahealth.com.au/eva-rooftop.webp"><meta property="og:url" content="${canonical}"><script type="application/ld+json">${json(ld)}</script>
 <link rel="stylesheet" href="../style.css"><script src="../app.js" defer></script></head>
 <body><header class="wrap"><a class="logo" href="../../" aria-label="Eva home">${logo}eva</a><nav><a href="#guides">Guides</a><a class="pill" href="../../saved.html">♡ My trials</a></nav></header>
 <main><div class="hero"><div class="wrap"><h1>${t.title} <em>${t.accent}</em></h1><p>${t.intro}</p><div class="actions"><a class="pill" href="#studies">See studies ↓</a>${['her2','triple-negative'].includes(t.slug)?'<a href="/tools/pathology-report/">Read a sample pathology report →</a>':'<a href="../../">Find trials near me</a>'}</div></div>${studyIllustration(t.art,t.slug==='referrals')}</div>
 <section class="wrap tips"><h2>${t.heading}</h2><p>${t.text}</p><div class="grid">${t.tips.map(([h,p],i)=>`<div class="tip"><span>0${i+1}</span><h3>${h}</h3><p>${p}</p></div>`).join('')}</div><div class="question"><strong>Ask your cancer doctor</strong> &nbsp; “${t.question}”</div></section>
 <div class="band"><section class="wrap" id="studies"><div class="bar"><h2>${t.list}</h2>${filters?`<select id="picker" aria-label="Filter studies by ${t.slug==='travel'?'location':'HER2 status'}">${Object.entries(filters).map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select>`:''}</div>
 <p>${t.note} Only the study team can say if you can join.</p>
 <p class="note"><strong id="count" aria-live="polite">${rows.length} studies</strong> · ClinicalTrials.gov · <span id="stamp">As of ${stamp}</span></p>
 <div class="grid" id="list">${rows.slice(0,6).map((s,i)=>guideCard(s,t.slug,i)).join('')}</div>
 <button id="more" ${rows.length<=6?'hidden':''}>Show ${Math.max(0,Math.min(6,rows.length-6))} more ↓</button>
 <noscript><p>Check for updates on ClinicalTrials.gov.</p>${rows.map(s=>`<p><a href="https://clinicaltrials.gov/study/${s.id}">${safe(s.name)} · ${s.id}</a></p>`).join('')}</noscript></section></div>
 <section id="guides" class="wrap"><h2>More patient guides</h2><div class="links">${links(topics.filter(i=>i!==t),'../')}<a href="../../trials.html">Browse all studies →</a></div><p class="note">Further reading · <a href="${source}">${t.label||'Tests that guide breast cancer treatment'}</a></p></section></main>
 <footer><div class="wrap"><a href="../../">Eva trial finder</a><a href="https://clinicaltrials.gov/">ClinicalTrials.gov</a><a href="../../team.html">Study coordinator →</a></div></footer>
 <script type="application/json" id="guide-data">${json({topic:t.slug,initial:rows})}</script></body></html>`
 fs.mkdirSync(root+'/'+t.slug,{recursive:true})
 fs.writeFileSync(root+'/'+t.slug+'/index.html',prod?html.replace(/<a href="[^"]*team.html">Study coordinator →<\/a>/g,''):html)
 console.log(t.slug,rows.length)
}
if(!prod)fs.writeFileSync('guide-links.html',`<section class="wrap" id="guides"><h2>Breast cancer trial guides</h2><div class="reading">${links(topics,'./guides/')}</div></section>`)

// Build city routes from the same snapshot and registry logic as the patient guides.
const cityRoot=prod?'public/cities':'cities'
let code=[shared,patient.slice(patient.indexOf('const hospitalPhotos='),patient.indexOf('function siteText')),read('city-model.js')].join('\n')
const {areas,cityData,siteButtons,cityCard,cityLinks,totalText}=new Function(code+';return {areas,cityData,siteButtons,cityCard,cityLinks,totalText}')()
const groups=cityData(structuredClone(snapshot.studies),notes)
code+='\nconst sitePages='+JSON.stringify([...new Set(Object.values(groups).flatMap(rows=>rows.flatMap(s=>s.sites.map(l=>l.name))))])
const counts=Object.fromEntries(areas.map(a=>[a.slug,groups[a.slug].length]))
fs.mkdirSync(cityRoot,{recursive:true})
fs.writeFileSync(cityRoot+'/app.js',code+'\n'+read('city-live.js'))
fs.copyFileSync('cities.css',cityRoot+'/style.css')
const jsonCity=x=>JSON.stringify(x).replaceAll('<','\\u003c')
for(const a of [null,...areas]){
 const slug=a?.slug||'',rows=groups[slug]||[],city=a?.name,up=slug?'../../':'../',assets=slug?'../':'./'
 const dest=cityRoot+(slug?'/'+slug:'')
 const canonical='https://evahealth.com.au/cities/'+(slug?slug+'/':'')
 const title='Breast cancer clinical trials '+(city?'in '+city:'by Australian city')
 const intro=city?(rows.length?`${rows.length} breast cancer ${rows.length===1?'study lists':'studies list'} a named site in ${city} as of ${stamp}. Choose a hospital to check contacts and ask about places.`:`No named breast cancer trial site in ${city} was matched on ${stamp}. Search by postcode for nearby options.`):'Choose a city to see local hospitals, research centres and breast cancer trials across Australia.'
 const header=`<header class="wrap"><a class="logo" href="${up}" aria-label="Eva home">${logo}eva</a><nav><a href="${up}guides/travel/">Travel guide</a><a class="pill" href="${up}saved.html">♡ My trials</a></nav></header>`
 const hero=`<div class="hero"><div class="wrap">${city?'<div class="citynav"><a href="../">All cities</a> &nbsp; / &nbsp; '+(['VIC','NSW','WA','SA','TAS','QLD'].includes(a.state)?'<a href="/studies/'+a.state.toLowerCase()+'/">'+a.state+' trials</a>':a.state)+'</div>':''}<h1>Breast cancer clinical trials <em>${city?'in '+city:'by city'}</em></h1><p>${intro}</p><div class="actions"><a id="jump" class="pill" href="${city?rows.length?'#studies':'#empty':'#browse'}">${city?rows.length?'See local studies':'Other options':'Choose a city'} ↓</a><a href="${up}">Find trials by postcode</a></div></div>${studyIllustration(a?.art??1)}</div>`
 const note=`<p class="note">ClinicalTrials.gov · <span id="updated">As of ${stamp}</span></p>`
 const body=city?`<div id="local" ${rows.length?'':'hidden'}><section class="wrap"><h2>Hospitals and research centres</h2>${note}<div id="sites">${siteButtons(rows)}</div><button id="allSites">Show all sites ↓</button></section>
 <div class="band"><section class="wrap" id="studies"><div class="bar"><h2>Studies listed in ${city}</h2><button hidden id="clear">All local sites</button></div>
 <div id="count" tabindex="-1" aria-live="polite">${totalText(rows.length)}</div><p>Call before travelling to check if you can join.</p>
 <div class="grid" id="cards">${rows.slice(0,6).map((s,i)=>cityCard(s,i,'')).join('')}</div><button id="expand" ${rows.length<=6?'hidden':''}>Show ${Math.max(0,Math.min(6,rows.length-6))} more ↓</button>
 <noscript>${rows.map(s=>`<p><a href="https://clinicaltrials.gov/study/${s.id}">${safe(s.name)} · ${s.id}</a></p>`).join('')}</noscript>
 </section></div></div>
 <section class="wrap" id="empty" ${rows.length?'hidden':''}><h2>No local studies listed right now</h2><small id="emptyDate">As of ${stamp}</small><p>Ask your care team about local trials or <a href="https://www.anzctr.org.au/">search Australian and New Zealand trials</a>.</p><nav><a class="pill" href="../">Check another city →</a><a href="../../trials.html">Browse all Australian trials</a></nav></section>
 <section class="wrap"><h2>Planning your visits</h2><p>Ask which visits need to happen at the trial hospital and whether you can have blood tests or scans closer to home. Check travel costs before booking.</p><div class="links"><a href="../../guides/travel/">Travel and accommodation →</a><a href="../../guides/referrals/">Asking for a referral →</a><a href="../">Other Australian cities →</a></div></section>`:
 `<section class="wrap" id="browse"><h2>Find your nearest centre</h2><p>Counts include named sites in each city and its surrounding suburbs. One study may appear in several cities.</p>${note}<div id="directory">${cityLinks(groups,'./')}</div></section>`
 const links=city?rows.map(s=>({name:s.name,url:'https://clinicaltrials.gov/study/'+s.id})):areas.map(t=>({name:t.name,url:canonical+t.slug+'/'}))
 const schema={'@context':'https://schema.org','@type':'CollectionPage',url:canonical,name:title,description:intro,inLanguage:'en-AU',mainEntity:{'@type':'ItemList',itemListElement:links.map((v,i)=>({'@type':'ListItem',position:i+1,...v}))}}
 fs.mkdirSync(dest,{recursive:true})
 const meta=prod&&(!city||rows.length)?'':'<meta name="robots" content="noindex,follow">'
 const html=`<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><link rel="icon" sizes="32x32" href="/favicon.png"><link rel="icon" type="image/svg+xml" sizes="any" href="/favicon.svg"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">${meta}<title>${title} | Eva</title><meta name="description" content="${intro}"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${title}"><meta property="og:url" content="${canonical}"><meta property="og:description" content="${intro}"><meta property="og:image" content="https://evahealth.com.au/eva-rooftop.webp"><script type="application/ld+json">${jsonCity(schema)}</script><link rel="stylesheet" href="${up}guides/style.css"><link rel="stylesheet" href="${assets}style.css"><script src="${assets}app.js" defer></script></head>
 <body>${header}<main>${hero}${body}</main><footer><div class="wrap"><a href="${up}">Eva trial finder</a><a href="${up}hospitals/">Photo credits</a><a href="https://clinicaltrials.gov/">ClinicalTrials.gov</a><a href="${up}team.html">Study coordinator →</a></div></footer>
 <script type="application/json" id="city-data">${jsonCity({slug,counts:slug?undefined:counts,initial:rows.map(s=>({...s,sites:s.sites.map(({image,...site})=>site)}))})}</script></body></html>`
 fs.writeFileSync(dest+'/index.html',prod?html.replace(/<a href="[^"]*team.html">Study coordinator →<\/a>/g,''):html)
}
if(!prod)fs.appendFileSync('guide-links.html','<section class="wrap" id="cities"><h2>Trials by city</h2><div class="reading">'+areas.slice(0,8).map(a=>'<a href="./cities/'+a.slug+'/">'+a.name+' →</a>').join('')+'<a href="./cities/">All Australian cities →</a></div></section>')
console.log(counts)

require('./build-hospitals.cjs')({prod,code,groups,areas,logo,notes,stamp,jsonCity})
