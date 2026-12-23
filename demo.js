// The public prototype stores only browser-local demo data.
const EvaDemo=(()=>{
 const directory={
  "NCT07173751": {
    "id": -1,
    "name": "Adding a new drug to chemotherapy for triple-negative cancer",
    "city": "Kinghorn Cancer Centre · Darlinghurst",
    "r": {},
    "nct": "NCT07173751",
    "short": "ROSETTA Breast-01",
    "goal": 8,
    "verified": true
  },
  "NCT04947189": {
    "id": -2,
    "name": "Adding medicines to chemotherapy for triple-negative breast cancer",
    "city": "Kinghorn Cancer Centre · Darlinghurst",
    "r": {},
    "nct": "NCT04947189",
    "short": "Seviteronel with chemotherapy",
    "goal": 5,
    "verified": true
  },
  "NCT06926920": {
    "id": -3,
    "name": "Changing the dose and timing of treatment",
    "city": "Kinghorn Cancer Centre · Darlinghurst",
    "r": {},
    "nct": "NCT06926920",
    "short": "Sacituzumab dosing",
    "goal": 6,
    "verified": true
  },
  "NCT06784193": {
    "id": -4,
    "name": "First tests of a new drug in people with advanced cancer",
    "city": "Kinghorn Cancer Centre · Darlinghurst",
    "r": {},
    "nct": "NCT06784193",
    "short": "OP-3136",
    "goal": 4,
    "verified": true
  },
  "NCT06435429": {
    "id": -5,
    "name": "What comes next after treatment for HER2-positive cancer?",
    "city": "Kinghorn Cancer Centre · Darlinghurst",
    "r": {},
    "nct": "NCT06435429",
    "short": "Zanidatamab vs trastuzumab",
    "goal": 6,
    "verified": false
  },
  "NCT06533332": {
    "id": -6,
    "name": "Testing a medicine when earlier treatments haven’t worked",
    "city": "Kinghorn Cancer Centre · Darlinghurst",
    "r": {},
    "nct": "NCT06533332",
    "short": "ERX-315",
    "goal": 5,
    "verified": false
  }
}
 const key='eva.connected.v1'
 const samples=[
['Amelia Chen',4,0,0,[1,2,-1,0,0,1,0],'Hi, I’m interested in this study. I’m not sure about my HER2 result. Where can I find it?'],
['Grace Patel',2,0,0,[2,1,1,0,1,0,0],'I’d like to know more about the exercises and how often I’d visit the clinic.'],
['Olivia Martin',6,1,1,[0,1,1,-1,1,1,0],'I’d like to discuss the treatment schedule with my specialist.'],
['Hannah Wilson',8,0,1,[2,1,1,0,0,0,0],'I’m interested in joining the online survey.'],
['Alex Nguyen',4,2,2,[1,2,0,0,0,1,0],'I’d like to take part. Could you let me know the next steps?'],
['Ruby Davies',1,1,3,[1,1,0,1,1,1,0],'Could you tell me how long the walking sessions are?'],
['Priya Shah',6,3,4,[0,1,1,1,1,1,0],'Thanks for explaining the screening appointment.'],
['Kate Walker',2,4,6,[2,1,1,0,0,0,0],'Thank you for sending the study information.'],
['Zoe Wright',1,2,7,[1,2,1,0,1,1,0],'I’m interested in the walking programme.'],
['Isla Harris',4,1,8,[1,-1,0,1,0,1,0],'I’d like to check the stage with my doctor before proceeding.'],
['Maya Ellis',8,4,10,[2,1,0,1,0,0,0],'I’m happy to take part in the survey.'],
['Lily Brooks',6,6,12,[0,1,1,1,1,1,0],'I’ve decided to withdraw my interest. Thank you.']]

 const now=Date.now()
 function seed(){return samples.map(([name,trial,stage,days,a,body],id)=>{
 const time=now-(days*1440+id*29+22)*60000,history=[{stage:0,time}],chat=[{body,time,out:false}]
 if(stage)history.push({stage,time:time+1800000})
 if([2,3,4].includes(stage))chat.push({time:time+2400000,out:true,body:id===4?'Hi Alex, would you like to arrange a short call to discuss the study visits? Let me know a day and time that suits you.':'Thanks for getting in touch. We can talk through the study and any questions on a call.'})
 if(id===4)chat.push({time:now-480000,out:false,body:'Tuesday morning works for me. Could we speak at 10 am?'})
 return {id,name,trial,time,history,chat,a,stage,unread:[0,1,4].includes(id),patientUnread:false}
 })}
 const size=samples.length
 function addExamples(rows){
  const names=['Zara Evans','Mia Tran','Leah Young','Alice Chen','Olivia Jones','Eva Moore','Ivy Harris','Lena King','Lucy Grant','Jade Foster','Lily Park','Molly Lee']
  const indices=[0,1,2,3,4,5,0,2,3,4,0,4]
  names.forEach((name,i)=>{
   const id=40+i
   if(rows[id])return
   const n=indices[i],t=Object.values(directory)[n],time=now-(i+1)*7200000,stage=[0,0,1,1,2,3,2,4,1,3,1,4][i]
   const body=['Could we discuss what visits would involve?','I would like to learn more about this trial.','Can my oncologist send you my reports?'][i%3]
   const history=[{stage:0,time}]
   if(stage)history.push({stage,time:time+3600000})
   const fields=[['Age',(36+i*2)+' years'],['Breast cancer stage','Metastatic (stage 4)'],['HER2 status',n===4?'HER2-positive':n===5?'I’m not sure':'HER2-negative'],['Hormone receptors',n<3?'Negative (ER− and PR−)':n===5?'I’m not sure':'Positive (ER+ or PR+)'],['Postcode',['2010','2000','2021'][i%3]],['Travel distance','25 km']]
   rows[id]={id,trial:t.id,nct:t.nct,example:true,name,email:'patient'+id+'@example.com',fields,time,history,chat:[{body,time,out:false}],stage,unread:!stage,patientUnread:false}
  })
  return rows
 }
 let fallback=addExamples(seed())
 function get(){try{return JSON.parse(localStorage.getItem(key))||fallback}catch{return fallback}}
 function write(rows){fallback=rows;try{localStorage.setItem(key,JSON.stringify(rows));return true}catch{return false}}
 function change(id,fn){
 const rows=get(),r=rows[id];if(!r)return false
 fn(r);return write(rows)
 }
 function add(trial,name,email,a,body,interest){
 const rows=get(),id=size+trial,time=Date.now()
 const r=rows[id]||{id,trial,time,history:[],chat:[],stage:-1,patientUnread:false}
 if(interest&&r.stage<0){r.stage=0;r.history.push({stage:0,time});r.time=time}
 r.name=name;r.email=email;if(a)r.a=a
 r.chat.push({body,out:false,time});r.unread=true;rows[id]=r
 return write(rows)
 }
 function register(nct,name,email,fields,body,checks){
  const t=directory[nct]
  if(!t)return false
  const rows=get(),id=31-t.id,time=Date.now()
  if(rows[id])return rows[id].nct===nct
  rows[id]={id,trial:t.id,nct,name,email,fields,checks,time,history:[{stage:0,time}],chat:[{body,time,out:false}],stage:0,unread:true,patientUnread:false}
  try{localStorage.setItem(key,JSON.stringify(rows));fallback=rows;return true}catch{return false}
 }
 function removeRegistration(id){const rows=get();if(rows[id]?.nct){rows[id]=null;return write(rows)}}
 function send(id,body,out){return change(id,r=>{r.chat.push({body,out,time:Date.now()});r.unread=!out;r.patientUnread=out})}
 function update(id,stage){return change(id,r=>{r.stage=stage;r.history.push({stage,time:Date.now()});r.changed=true})}
 function listen(fn){
 addEventListener('storage',e=>{if(!e.key||e.key===key)fn()})
 addEventListener('pageshow',e=>{if(e.persisted)fn()})
 }
 function visible(id){try{let t=JSON.parse(localStorage.getItem('eva.management.1')||'[]').find(t=>t.id===id);return !t||t.status===1}catch{return true}}
 if(!write(addExamples(get())))addEventListener('DOMContentLoaded',()=>{const n=document.querySelector('.demoNav strong');if(n)n.textContent='Enable browser storage to connect demo roles'})
 return {size,directory,register,removeRegistration,getAll:get,get:()=>get().map(r=>r?.nct?null:r),change,add,send,update,listen,visible,clearPatient:()=>write(get().map(r=>r&&(r.id<size||r.example)?r:null)),reset:()=>write(addExamples(seed()))}
})()

// A single illustration family for patient cards, the study library and previews.
function studyIllustration(index,research=false){
 const k=Math.abs(index)%4
 const [sky,haze,hill,front,petal,sun]=[
 ['#ffe5ad','#fac67d','#ef8764','#942f56','#ffdee2','#fffae5'],
 ['#ffdbce','#fba78e','#d95f70','#812e52','#fff1c6','#ffad39'],
 ['#e6dcf5','#b59adc','#866597','#4a305e','#ffbfcb','#fff2bd'],
 ['#d3eced','#86c8c0','#438b91','#255669','#fff4d5','#ffcd64']
 ][research?[2,3,1,0][k]:k]
 const daisy=(x,y,size)=>`<g transform="translate(${x} ${y}) scale(${size})"><path d="M1 12Q-7 57 3 96" fill="none" stroke="${front}" stroke-width="4"/><path fill="${front}" d="M-2 57Q-39 48-37 24Q-8 29-2 57M-1 49Q5 15 32 18Q30 43-1 49"/>${Array.from({length:10},(_,j)=>`<ellipse rx="8" ry="19" cy="-17" fill="${petal}" transform="rotate(${36*j})"/>`).join('')}<circle r="10" fill="#fc993d"/></g>`
 const book=`<g transform="translate(190 76)"><path fill="${front}" d="M-69-28Q-26-32 0-17Q26-32 69-28L72 37Q24 29 0 46Q-24 29-72 37Z"/><path fill="#ffe8b8" d="M-63-34Q-28-34 0-20Q28-34 63-34L65 30Q23 27 0 40Q-23 27-65 30Z"/><path fill="#fffaf1" d="M0-21Q-24-43-56-42L-56 22Q-24 22 0 39Z"/><path fill="#fff" d="M0-21Q24-43 56-42L56 22Q24 22 0 39Z"/><path fill="none" stroke="${haze}" stroke-width="3" stroke-linecap="round" d="M-44-22Q-23-20-12-12M-44-9Q-23-7-12 1M-44 4Q-23 6-12 14M44-22Q23-20 12-12M44-9Q23-7 12 1M44 4Q23 6 12 14"/><path fill="#d14b69" d="M31-38L31-5L38-12L45-9L45-41Z"/></g>`
 const x=[201,186,173,203][k],y=[72,69,63,61][k]
 const light=`<circle cx="${x}" cy="${y}" r="44" fill="${sun}"/>${k>1?Array.from({length:11},(_,j)=>`<path stroke="${sun}" stroke-linecap="round" stroke-width="4" transform="translate(${x} ${y}) rotate(${j*18-90})" d="M0-52V-60"/>`).join(''):''}`
 return `<svg class="land" aria-hidden="true" viewBox="0 0 380 152" preserveAspectRatio="xMidYMid slice"><path fill="${sky}" d="M0 0H380V152H0Z"/>${research?'':light}
 <g transform="${k%2?'translate(380 0) scale(-1 1)':''}"><path fill="${haze}" d="M0 77Q49 37 149 87T380 54V152H0Z"/><path fill="${hill}" d="M0 136C115 153 226 38 380 94V152H0Z"/><path fill="${front}" d="M0 96Q95 85 201 134T380 105V152H0Z"/></g>
 ${research?book:''}${daisy(84,79,1.04)}${daisy(30,110,.64)}${daisy(295,115,.76)}${daisy(354,77,1)}
 <g fill="#fff">${[[120,41],[270,52],[107,16],[248,19],[174,15]].map(([a,b],j)=>`<path transform="translate(${a} ${b}) scale(${j<2?.9:.55})" d="M0-13Q1 0 10 0Q1 1 0 13Q-1 1-10 0Q-1-1 0-13"/>`).join('')}</g></svg>`
}
