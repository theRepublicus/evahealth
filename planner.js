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
  const missing=value('nights')&&!$('hotel').value?'Enter a nightly cost, including 0 for a free stay.':value('hotel')&&!value('nights')?'Enter the number of nights away.':''
  const error=invalid||!Number.isSafeInteger(Math.round((fares+stays)*100))?'Check your entries. Use whole visits and nights, and costs to two decimal places.':missing
  $('total').textContent=error?'':money.format(fares+stays)
  $('breakdown').textContent=error||'Travel and parking '+money.format(fares)+' · Accommodation '+money.format(stays)
  meter(fares+stays?100*fares/(fares+stays):0,!error&&fares+stays>0)
  if(!error&&fares+stays>0)$('breakdown').innerHTML='<span style="color:#982451">●</span> Travel and parking '+money.format(fares)+' · <span style="color:#ba7221">●</span> Accommodation '+money.format(stays)
  printButton.disabled=!!error
 }
 function questions(){
  const selected=[...root.querySelectorAll('input:checked')]
  root.querySelector('ol').replaceChildren(...selected.map(box=>{
   const item=document.createElement('li')
   item.textContent=box.parentElement.textContent
   return item
  }))
  $('count').textContent=selected.length?selected.length+(selected.length===1?' question':' questions')+' selected':'Choose a question to start.'
  meter(100*selected.length/root.querySelectorAll('input[type=checkbox]').length,selected.length>0)
  printButton.disabled=!selected.length
 }
 const update=travel?calculate:questions
 root.addEventListener('input',update)
 window.addEventListener('pageshow',update)
 printButton.onclick=()=>window.print()
 update()
})()
