const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync('patient.js','utf8'),snapshot=require('./au.json')
const api=new Function(src.slice(src.indexOf('const localSites='),src.indexOf('// Wikimedia'))+';return {applySiteSources,siteLabel,unnamedSite,resolveSite,set:r=>siteEvidence=r}')()
// Generate the tracker resolver from the same source used by the finder.
fs.writeFileSync('site-resolution.js',src.slice(src.indexOf('const reviewLabels='),src.indexOf('function resolveSite(')))
const rows=[]
for(const s of snapshot.studies){
 const count=s.sites.length
 api.applySiteSources(s)
 assert.equal(count,s.sites.length)
 for(const l of s.sites){
  const unknown=api.unnamedSite(l),name=api.siteLabel(l)
  const place=unknown?name:[name,name.includes(l.city)?'':l.city,l.state].filter(Boolean).join(', ')
  rows.push({key:l.key,study:s.id,site:place,state:l.state,unidentified:unknown,conflict:!!l.local?.conflict,...(l.local?.conflictObserved?{conflictObserved:l.local.conflictObserved}:{}),...(l.local?.status?{localEvidence:{source:l.local.source,status:l.local.status,at:l.local.at}}:{}),source:l.local?.url||'https://clinicaltrials.gov/study/'+s.id,updated:s.updated})
 }
}
assert.equal(new Set(rows.map(r=>r.key)).size,rows.length,'ambiguous site keys')
const missing=rows.filter(r=>r.unidentified||r.conflict)
const hidden=snapshot.studies.filter(s=>!rows.some(r=>r.study===s.id&&!missing.includes(r))).map(s=>s.id)
console.log({studies:snapshot.studies.length,locations:rows.length,unnamed:rows.filter(r=>r.unidentified).length,conflicts:rows.filter(r=>r.conflict).length,hidden})
fs.writeFileSync('site-audit.json',JSON.stringify({asOf:snapshot.asOf,hidden,rows},null,1)+'\n')
const l=snapshot.studies.flatMap(s=>s.sites).find(l=>l.local?.conflict)
if(l){
 const now=Date.parse(l.local.conflictObserved+'T12:00:00Z')+2*86400000,r={key:l.key,status:'open',source:'coordinator',at:now}
 assert(!l.review.available)
 api.set([r]);assert(api.resolveSite(l,now).confirmed)
 assert(!api.resolveSite(l,now+30*86400000).available)
 api.set([{...r,status:'paused'}]);assert(!api.resolveSite(l,now).available)
 api.set([{...r,key:'different'}]);assert(!api.resolveSite(l,now).available)
}
