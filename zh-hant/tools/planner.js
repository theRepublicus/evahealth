(()=>{
 const $=id=>document.getElementById(id)
 const travel=$('travel'), root=travel||$('questionsPlan'), printButton=$('printPlan')
 const money=new Intl.NumberFormat('en-AU',{style:'currency',currency:'AUD'})
 const visual=document.createElement('div')
 visual.className='planMeter'
 visual.setAttribute('aria-hidden','true')
 ;(travel?$('breakdown'):$('count')).after(visual)
 function meter(percent,show){
  visual.hidden=!show
  visual.style.cssText='height:14px;margin:16px 0;border-radius:14px;background:linear-gradient(90deg,#982451 '+percent+'%,#f2c798 '+percent+'%)'
 }
 function calculate(){
  const invalid=[...root.querySelectorAll('input')].some(field=>!field.validity.valid)
  const value=id=>Number($(id).value)
  const fares=value('visits')*(Math.round(value('trip')*100)+Math.round(value('parking')*100))/100
  const stays=value('nights')*Math.round(value('hotel')*100)/100
  const missing=value('nights')&&!$('hotel').value?'請輸入每晚費用，免費請填0。':value('hotel')&&!value('nights')?'請輸入住宿晚數。':''
  const error=invalid||!Number.isSafeInteger(Math.round((fares+stays)*100))?'請檢查輸入。次數和晚數須爲整數，金額最多保留兩位小數。':missing
  $('total').textContent=error?'':money.format(fares+stays)
  $('breakdown').textContent=error||'交通與停車 '+money.format(fares)+' · 住宿 '+money.format(stays)
  meter(fares+stays?100*fares/(fares+stays):0,!error&&fares+stays>0)
  if(!error&&fares+stays>0)$('breakdown').innerHTML='<span style="color:#982451">●</span> 交通與停車 '+money.format(fares)+' · <span style="color:#ba7221">●</span> 住宿 '+money.format(stays)
  printButton.disabled=!!error
 }
 // Keep the selected list in reach on smaller screens without storing the choices.
 let review
 if(!travel){
  const plan=root.querySelector('.plan')
  plan.tabIndex=-1
  review=document.createElement('button')
  review.className='cta reviewPlan'
  review.type='button'
  review.hidden=true
  review.onclick=()=>{
   plan.focus({preventScroll:true})
   plan.scrollIntoView({block:'center'})
  }
  root.querySelector('.inputs').append(review)
 }
 function questions(){
  const selected=[...root.querySelectorAll('input:checked')]
  root.querySelector('ol').replaceChildren(...selected.map(box=>{
   const item=document.createElement('li')
   item.textContent=box.parentElement.textContent
   return item
  }))
  $('count').textContent=selected.length?'已選 '+selected.length+' 個問題':'請先選擇一個問題。'
  meter(100*selected.length/root.querySelectorAll('input[type=checkbox]').length,selected.length>0)
  review.hidden=!selected.length
  review.textContent=root.querySelector('.plan h2').textContent+' ('+selected.length+') ↓'
  printButton.disabled=!selected.length
 }
 if(travel&&location.hash==='#travel'){
  try{
   const key='eva.travel.preview'
   const [visits,trip]=JSON.parse(sessionStorage.getItem(key)||'[]')
   sessionStorage.removeItem(key)
   if(Number.isInteger(visits)&&visits>=1&&visits<=20&&Number.isInteger(trip)&&trip>=0&&trip<=200){
    $('visits').value=visits
    $('trip').value=trip
   }
  }catch{}
 }
 const update=travel?calculate:questions
 root.addEventListener('input',update)
 window.addEventListener('pageshow',update)
 printButton.onclick=()=>window.print()
 update()
})()
