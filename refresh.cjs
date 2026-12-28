// Run in the source directory. Fetch all pages before replacing the snapshot.
const fs=require('fs'),{execFileSync}=require('child_process')
const code=fs.readFileSync('registry.js','utf8')
const load=new Function('request',code+';retrieve=request;return refreshRegistry()')
load(async url=>JSON.parse(execFileSync('curl',['--retry','2','--max-time','45','-fsSL',url],{maxBuffer:30000000}))).then(studies=>{
 if(!studies.length)throw Error('No studies. Check registry before rebuilding')
 const asOf=new Intl.DateTimeFormat('sv-SE',{timeZone:'Australia/Sydney'}).format(new Date())
 const reviews=JSON.parse(fs.readFileSync('review.json'))
 const ids=new Set(studies.map(s=>s.id))
 const prior=JSON.parse(fs.readFileSync('au.json')).studies
 console.log('Removed from results',prior.filter(s=>!ids.has(s.id)).map(s=>s.id))
 console.log('Review before publishing',studies.filter(s=>![reviews[s.id]?.date,reviews[s.id]?.previousDate].includes(s.updated)).map(s=>s.id))
 fs.writeFileSync('au.next',JSON.stringify({asOf,source:'ClinicalTrials.gov',studies}))
 fs.renameSync('au.next','au.json')
 const guides=JSON.parse(fs.readFileSync('study-guides.json'))
 console.log('Study guides to write or recheck',studies.filter(s=>guides[s.id]?.date!==s.updated).map(s=>s.id))
 // Every registry scan also reads the hospital groups' own trial pages.
 return require('./hospital-sources.cjs').check()
}).then(r=>{if(r.failed.length)process.exitCode=1})
