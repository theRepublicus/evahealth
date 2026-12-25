// Loaded only when someone opens their selection. No patient data leaves the page.
;(()=>{
function column([id,key]){
 const s=findStudy(id)
 if(!s)return {id,name:'Study unavailable',missing:true}
 const site=s.sites.find(l=>l.key===key)
 const {matches,failed}=checkResults(s)
 const info=facts(s)
 const place=site?[siteLabel(site),site.city,site.state].filter(Boolean).join(' · '):key?'Selected site no longer listed':isANZ(id)?[...new Set(s.sites.map(l=>l.state).filter(Boolean))].join(', ')||'Hospital to confirm':'Hospital to confirm'
 const status=site?site.review.confirmed||!site.review.available?site.review.label:verifiedSite(s,site)?'Listing verified · Confirm places':'Confirm places with the team':'Ask which hospitals are open'
 const matched=matches.map(([i,k])=>(i===1?'Stage':k)+' · '+answerName(i))
 const questions=failed.map(([,k])=>k)
 return {id,name:s.name,place,nearby:site?siteText(site):place,status,plan:s.shortPlan,group:audience(s),visits:info[2][1],duration:info[3][1],
  participation:s.takeaways?.participation||s.shortPlan,
  match:matched.length?matched.join(' / '):'No matching answers yet',
  check:questions.length?'Review with the team · '+questions.join(', '):'Ask the team to check the full criteria.'}
}
window.showComparison=function(){
 const cols=Array.from(comparePicks,column)
 if(!cols.length){modal.close();return}
 const rows=[['Hospital','nearby'],['Availability','status'],['What it involves','participation'],['Who it’s for','group'],['Matches your answers','match'],['What to check','check'],['Visits','visits'],['Duration','duration']]
 popup(`<section class="compareSheet"><h2>${cols.length===1?'Selected study':'Compare studies'}</h2>
 <p>${cols.length===1?'Choose up to two more studies to compare.':'Only the study team can confirm eligibility.'}${originCode()?' Distances are straight-line estimates.':''}</p>
 ${cols.length===3?'<p class="swipeHint">Swipe across to see all 3 studies →</p>':''}
 <div class="comparisonScroll"  tabindex="0" role="region" aria-label="Study comparison">
 <table><thead><tr>${cols.map(c=>`<th scope="col"><button class="removePick" data-drop="${c.id}" aria-label="Remove ${esc(c.name)}">Remove</button>
 <strong>${esc(c.name)}</strong><small>${c.id}</small></th>`).join('')}</tr></thead>
 <tbody>${rows.map(([title,key])=>`<tr>${cols.map(c=>`<td><b>${title}</b>${esc(c[key]||'Unavailable')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
 <p class="reportHint">The one-page PDF includes these studies and locations. Your answers are left out.</p>
 <div class="reportActions"><button class="primary" id="comparePDF" ${cols.some(c=>c.missing)?'disabled':''}>Download oncologist report ↓</button>
 <button class="help" onclick="modal.close()">Back to studies</button></div><div id="reportNote" role="status"></div></section>`)
 modal.querySelectorAll('[data-drop]').forEach(b=>b.onclick=()=>{
  comparePicks.delete(b.dataset.drop);syncCompare();window.showComparison()
 })
 $('#comparePDF').onclick=async e=>{
  const button=e.currentTarget,note=$('#reportNote')
  button.disabled=true;note.textContent='Preparing your report…'
  try{
   if(!window.PDFLib)await new Promise((resolve,reject)=>{
    const js=document.createElement('script')
    js.src='./pdf-tools.js?v=e87d3927';js.onload=resolve;js.onerror=reject;document.head.append(js)
   })
   await report(cols)
   note.textContent='Report ready. Check your downloads.'
  }catch{note.textContent='Couldn’t create your PDF. Check your connection and retry.'}
  button.disabled=false
 }
}
async function report(cols){
 const {PDFDocument,StandardFonts,rgb}=window.PDFLib
 const doc=await PDFDocument.create(),page=doc.addPage([842,595])
 const regular=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold)
 const ink=rgb(.2,.1,.19),berry=rgb(.6,.1,.27),pale=rgb(.98,.94,.93)
 const width=778/cols.length
 const clean=t=>t.replace(/α/g,'alpha').replace(/β/g,'beta').replace(/μ/g,'micro').replace(/≈/g,'About ').replace(/≥/g,'>=').replace(/≤/g,'<=').replace(/\s+/g,' ').trim()
 function wrap(t,font,size){
  const lines=[]
  for(const word of clean(t).split(' ')){
   const next=(lines.at(-1)||'')+' '+word
   if(lines.length&&font.widthOfTextAtSize(next,size)<=width-22)lines[lines.length-1]=next
   else lines.push(word)
  }
  return lines
 }
 function label(t,x,y,size,font=regular,color=ink){page.drawText(t,{x,y,size,font,color})}
 label('eva   /   For my oncologist',32,549,23,bold,berry)
 label(new Date().toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric'}),686,552,12)
 const rows=[['','name'],['Study ID','id'],['Hospital','place'],['Availability','status'],['Study plan','plan'],['Who it’s for','group'],['Visits','visits'],['Duration','duration']]
 let size=12,layout
 do{
  layout=rows.map(([title,k])=>{
   const font=title?regular:bold
   const cells=cols.map(c=>wrap(c[k],font,size))
   return {title,font,cells,height:Math.max(...cells.map(a=>a.length))*size*1.2+(title?size+9:14)}
  })
  if(layout.reduce((sum,r)=>sum+r.height,0)<=425)break
  size-=.25
 }while(size>=9)
 if(size<9)throw Error('Report exceeds one page')
 let y=530
 for(const {title,font,cells,height} of layout){
  if(!title)page.drawRectangle({x:32,y:y-height,width:778,height,color:pale})
  cells.forEach((lines,i)=>{
   const x=43+i*width
   if(title)label(title,x,y-size-3,size-1,bold,berry)
   lines.forEach((line,j)=>label(line,x,y-(title?2*size+6:size+6)-j*size*1.2,size,font))
  })
  y-=height
 }
 label('Questions for my appointment',32,80,13,bold,berry)
 label('Which studies fit my treatment history? Is the hospital accepting referrals? What tests and travel would I need?',32,60,11)
 label('Eva Health   /   evahealth.com.au     ·     The study team confirms eligibility and openings. Check with the hospital before travelling.',32,29,10)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([await doc.save()],{type:'application/pdf'}))
 a.download='Eva-oncologist-report.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
})()
