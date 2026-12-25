// Use the same site overrides and removal rules as the patient finder.
const fs=require('fs'),source=fs.readFileSync('patient.js','utf8')
const a=JSON.parse(fs.readFileSync('au.json')),r=JSON.parse(fs.readFileSync('review.json'))
const sites=new Function('s',source.slice(source.indexOf('const localSites='),source.indexOf('// Wikimedia Commons'))+'\n'+fs.readFileSync('city-model.js','utf8')+'\n;applySiteSources(s);return s.sites.filter(l=>l.review.available).map(l=>({name:siteLabel(l),unnamed:unnamedSite(l)||undefined,hospital:!unnamedSite(l)&&areaFor(l)?`/hospitals/${hospitalSlug(displayFacility(l))}/`:undefined,city:l.city,state:l.state,source:l.local?.url}))')
const out=[]
for(const s of a.studies){
 const v=r[s.id],locations=sites(s)
 if(!locations.length||!v?.takeaways?.what||!v.takeaways.who||![v.date,v.previousDate].includes(s.updated))continue
 const {what,who,ask,participation}=v.takeaways
 out.push({id:s.id,name:v.title,title:s.title,category:v.breastCancerCategory==='New treatments'?v.breastCancerCategory:'General research',what,who,ask,participation,sponsor:s.sponsor,updated:s.updated,locations,registry:'https://clinicaltrials.gov/study/'+s.id})
}
console.log(JSON.stringify({asOf:a.asOf,studies:out}))
