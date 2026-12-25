// Every finder screen has its own page. Old "#" links are still understood and move to the new address.
const pageOf={trials:'/trials.html',saved:'/saved.html',profile:'/profile.html',quiz:'/quiz.html',trial:'/trial.html'}
const trialUrl=id=>pageOf.trial+'?id='+id
const studyId=/^(?:NCT\d{8}|ACTRN\d{14})$/
function place(){
 const hash=location.hash.slice(1).split('~')[0],query=new URLSearchParams(location.search)
 const file=location.pathname.split('/').pop().replace(/\.html$/,'')
 if(studyId.test(hash))return {page:'trial',id:hash}
 if(hash==='results'||hash==='verified')return {page:'trials',verified:hash==='verified'}
 if(hash==='recommended'||file==='recommended')return {page:'saved'}
 if(['saved','profile','quiz'].includes(hash))return {page:hash}
 if(file==='trial'){
  const id=(query.get('id')||'').toUpperCase()
  return studyId.test(id)?{page:'trial',id}:{page:'trials'}
 }
 if(file==='trials'||file==='finder')return {page:hash==='home'?'home':'trials',verified:query.get('only')==='verified'}
 return {page:pageOf[file]?file:'home'}
}
const opened=place()
