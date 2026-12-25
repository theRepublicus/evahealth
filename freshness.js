// Calendar days in Sydney. A registration date is not a recruitment update.
function evaFreshness(snapshot,updated,anz,now=new Date()){
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Australia/Sydney'}).format(now)
 const age=d=>{
  if(!/^\d{4}-\d\d-\d\d$/.test(d)||!Number.isFinite(Date.parse(d))||new Date(d).toISOString().slice(0,10)!==d||d>today)return Infinity
  return (Date.parse(today)-Date.parse(d))/86400000
 }
 if(age(snapshot)>7)return 'Registry refresh due'
 if(!anz&&age(updated)>90)return 'Study update due for review'
 return ''
}
