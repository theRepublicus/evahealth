const assert=require('node:assert/strict'),fs=require('node:fs')
const resolve=new Function(fs.readFileSync('site-resolution.js','utf8')+';return resolveRecruitment')()
const now=Date.parse('2027-01-02T12:00:00+11:00'),old=Date.parse('2026-12-30T12:00:00+11:00'),hold=Date.parse('2027-01-01T12:00:00+11:00'),fresh=now-1000
const key='NCT00000001|Test|Sydney|2000',r=(status,at,source='coordinator')=>({key,status,at,source})
const local={conflict:true,conflictObserved:'2027-01-01'}
for(const evidence of [[r('open',old)],[r('open',hold)],[r('open',fresh),r('paused',fresh,'hospital')],[r('open',fresh),r('paused',null,'hospital')],[r('open',fresh),r('paused',fresh)],[]]){
 const a=resolve(key,local,evidence,now);assert(a.unresolved&&!a.available&&!a.confirmed,JSON.stringify(a))
}
for(const observed of [undefined,'bad','2027-02-30','2028-01-01'])assert(resolve(key,{conflict:true,conflictObserved:observed},[r('open',fresh)],now).unresolved)
for(const status of ['open','paused','waitlist']){
 const a=resolve(key,local,[r('paused',hold,'hospital'),r(status,fresh)],now);assert(a.confirmed);assert.equal(a.available,status==='open')
}
assert(resolve(key,null,[r('open',old),r('paused',hold,'hospital')],now).unresolved)
assert(resolve(key,null,[r('open',old),r('paused',old,'hospital')],now).unresolved)
assert(resolve(key,null,[r('open',old)],now).confirmed)
assert(resolve(key+'other',null,[r('paused',hold,'hospital')],now).available)
assert(resolve(key,local,[r('open',fresh)],now+30*86400000).unresolved)
console.log('exact-site review ordering passed')
