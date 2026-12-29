// Only individually reviewed basket protocols can bypass the condition label.
const reviewedBaskets=new Set(['NCT06824155'])
const apiURL='https://clinicaltrials.gov/api/v2/studies?query.term=AREA%5BConditionSearch%5D%28Breast%20Cancer%29%20OR%20'+[...reviewedBaskets].join('%20OR%20')+'&query.locn=Australia&filter.overallStatus=RECRUITING&pageSize=100&countTotal=true&fields=NCTId,OrgStudyId,SecondaryId,BriefTitle,Condition,OverallStatus,LastUpdatePostDate,LocationFacility,LocationCity,LocationState,LocationZip,LocationCountry,LocationStatus,StudyType,Phase,DesignPrimaryPurpose,MinimumAge,MaximumAge,Sex,EligibilityCriteria,BriefSummary,LeadSponsorName,StartDate,StartDateType'
const regions={'New South Wales':'NSW',Queensland:'QLD',Victoria:'VIC',Tasmania:'TAS','South Australia':'SA','Western Australia':'WA','Australian Capital Territory':'ACT','Northern Territory':'NT'}
function region(l){
 if(regions[l.state])return regions[l.state]
 let p=Number(String(l.zip||'').replace(/^[A-Z]+ */,'') )
 if(p>=2600&&p<=2618||p>=2900&&p<=2920)return 'ACT'
 if(p>=800&&p<900)return 'NT'
 if(p>=2000&&p<8000)return ['NSW','VIC','QLD','SA','WA','TAS'][Math.floor(p/1000)-2]
 return ({Sydney:'NSW',Adelaide:'SA',Blacktown:'NSW',Concord:'NSW','South Brisbane':'QLD',Nedlands:'WA',Perth:'WA'})[l.city]||''
}
function study(s){
 if(s.statusModule?.overallStatus!=='RECRUITING')return
 const sites=(s.contactsLocationsModule?.locations||[]).filter(l=>l.country==='Australia'&&l.status==='RECRUITING')
 const conditions=s.conditionsModule?.conditions||[]
 const breast=/\b(breast|mammary|tnbc|dcis)\b/i
 if(!sites.length||(!conditions.some(c=>breast.test(c))&&!reviewedBaskets.has(s.identificationModule.nctId)))return
 const {nctId:id,briefTitle:title}=s.identificationModule
 if(!/^NCT\d{8}$/.test(id)||!title)return
 const d=s.designModule||{},e=s.eligibilityModule||{},years=x=>/^\d+ Years?$/i.test(x)?parseInt(x):null
 return {id,title,aliases:[s.identificationModule.orgStudyIdInfo,...(s.identificationModule.secondaryIdInfos||[])].flatMap(a=>((a?.id||'').toUpperCase().match(/\bACTRN[\s-]*[0-9]{14}\b/g)||[]).map(v=>v.replace(/[\s-]/g,''))),start:s.statusModule.startDateStruct,updated:s.statusModule.lastUpdatePostDateStruct?.date||'',conditions,summary:s.descriptionModule?.briefSummary||'',criteria:e.eligibilityCriteria||'',age:[years(e.minimumAge),years(e.maximumAge)],sex:e.sex,sponsor:s.sponsorCollaboratorsModule?.leadSponsor?.name||'',phase:(d.phases||[]).filter(x=>x!=='NA').map(x=>x.replace('EARLY_PHASE','Early phase ').replace('PHASE','Phase ')).join(' / ')||(d.studyType==='OBSERVATIONAL'?'Observational':'Interventional'),type:d.designInfo?.primaryPurpose==='TREATMENT'?'New treatments':'General research',sites:sites.map(l=>({name:l.facility||'Study site',city:l.city||'',zip:l.zip||'',state:region(l)}))}
}
function normalize(data){
 const rows=data.map(d=>study(d.protocolSection)).filter(Boolean)
 return Array.from(new Map(rows.map(r=>[r.id,r])).values())
}
async function retrieve(url){
 const res=await fetch(url,{signal:AbortSignal.timeout(16000),referrerPolicy:'no-referrer',...(url.startsWith('./')?{}:{credentials:'omit',cache:'no-store'})})
 if(!res.ok)throw Error('Registry unavailable')
 return res.json()
}
async function refreshRegistry(){
 let all=[],token='',expected
 do{
 const page=await retrieve(apiURL+(token?'&pageToken='+encodeURIComponent(token):''))
 expected??=page.totalCount
 all.push(...page.studies);token=page.nextPageToken
 if(all.length>5000)throw Error('Unexpected response')
 }while(token)
 if(expected!==all.length)throw Error('Incomplete response')
 return normalize(all)
}
