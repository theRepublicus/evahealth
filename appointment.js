// English A4 handout for the treating clinician. Generate entirely in the browser.
async function appointmentPDF(studies,sites,shared,includeChecks){
 const {PDFDocument,StandardFonts,rgb,degrees}=PDFLib
 const doc=await PDFDocument.create()
 doc.setTitle('Breast cancer trials | Oncology appointment')
 const normal=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold)
 const W=595.28,H=841.89,p=doc.addPage([W,H])
 const ink=rgb(.20,.10,.19),berry=rgb(.63,.10,.30),green=rgb(.03,.36,.26),dim=rgb(.32,.29,.31)
 const clean=s=>String(s).replace(/[−‐‑]/g,'-').replace(/≥/g,'>=').replace(/≤/g,'<=').replace(/→/g,'to').replace(/\s+/g,' ').trim()
 const rows=studies.map(s=>{
  const site=sites.get(s.id)
  const {rows,failed,matches,conditional}=checkResults(s)
  const pending=rows.length-failed.length-matches.length
  const checks=rows.map(r=>{
   const [i,label,rule]=r
   const state=!includeChecks?'Review':matches.includes(r)?'Matches':failed.includes(r)?'Differs':conditional.includes(r)?'Review age':'Unconfirmed'
   const req=[0,1,2,3,84,85].includes(i)?label+': '+rule:rule
   return {req,state,answer:shared.has(i)?answerName(i):''}
  })
  if(!checks.length)checks.push({req:audience(s)||'Check full criteria with the study team.',state:'Review'})
  return {s,checks,site:site?unnamedSite(site)?siteLabel(site):[siteLabel(site),site.city,site.state].filter(Boolean).join(', '):'Site to confirm',
   totals:!rows.length?'Manual review':includeChecks?matches.length+' match / '+failed.length+' differ / '+pending+' to check':'Criteria only'}
 })
 function wrap(s,width,size,font=normal){
  const lines=[]
  let line=''
  for(let word of clean(s).split(' ')){
   if(line&&font.widthOfTextAtSize(line+' '+word,size)>width){lines.push(line);line=''}
   while(font.widthOfTextAtSize(word,size)>width){
    let i=word.length-1
    while(i>1&&font.widthOfTextAtSize(word.slice(0,i),size)>width)i--
    lines.push(word.slice(0,i));word=word.slice(i)
   }
   line+=(line?' ':'')+word
  }
  if(line)lines.push(line)
  return lines
 }
 const text=(s,x,y,size,font=normal,color=ink)=>p.drawText(clean(s),{x,y:H-y-size,size,font,color})
 const rect=(x,y,w,h,color)=>p.drawRectangle({x,y:H-y-h,width:w,height:h,color})
 const rule=(y,x=25)=>rect(x,y,570-x,.6,rgb(.85,.81,.83))
 function layout(size,draw){
  let y=121
  const dense=size<10, line=size*(dense?1.12:1.22)
  for(const [index,row] of rows.entries()){
   const y0=y
   let left=y+10
   function block(value,font,color,pt,space){
    for(const str of wrap(value,146,pt,font)){
     if(draw)text(str,33,left,pt,font,color)
     left+=pt*1.2
    }
    left+=space
   }
   if(draw)rect(25,y,165,row.height,index%2?rgb(.97,.955,.96):rgb(1,.96,.94))
   block(row.s.id,bold,berry,9,5)
   block(row.s.name,bold,ink,size+.6,5)
   block(row.site,normal,dim,size-.3,6)
   block(row.totals,bold,ink,8.8,2)
   y+=dense?5:9
   for(const [i,item] of row.checks.entries()){
    if(i&&draw&&!dense)rule(y-2,198)
    const req=wrap(item.req,250,size)
    const result=wrap(item.state+(item.answer?' · '+item.answer:''),103,size-.3,bold)
    if(draw){
     req.forEach((str,n)=>text(str,198,y+n*line,size))
     result.forEach((str,n)=>text(str,460,y+n*line,size-.3,bold,item.state==='Matches'?green:item.state==='Differs'?berry:dim))
    }
    y+=line*Math.max(req.length,result.length)+(dense?2:4)
   }
   y=Math.max(left,y)+6
   row.height=y-y0
   if(draw)rule(y)
  }
  return y
 }
 let size=11
 while(size>=9&&layout(size,false)>704)size-=.25
 if(size<9)throw Error('page-full')
 // Match the Eva flower in favicon.svg. Draw at print resolution without network requests.
 const wordmark=await doc.embedFont(StandardFonts.TimesRomanBold)
 function logo(x,centre,height){
  const unit=height/44, cx=x+height/2, cy=H-centre
  for(let i=0;i<8;i++){
   const angle=i*Math.PI/4
   p.drawEllipse({x:cx-11*unit*Math.sin(angle),y:cy+11*unit*Math.cos(angle),
    xScale:6.1*unit,yScale:11*unit,rotate:degrees(i*45),color:rgb(241/255,91/255,114/255)})
  }
  p.drawCircle({x:cx,y:cy,size:5*unit,color:rgb(1,191/255,100/255)})
  p.drawText('eva',{x:x+height*1.18,y:cy-height*.26,size:height*1.13,font:wordmark,color:ink})
 }
 logo(25,36,25)
 text('ONCOLOGY APPOINTMENT',109,31,9,bold,dim)
 text(new Date().toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric'}),460,31,10,normal,dim)
 text('Breast cancer trials to discuss',25,59,22,bold)
 rect(25,96,545,25,ink)
 for(const [label,x] of [['Study and site',33],['Key eligibility criteria',198],[includeChecks?'Answer check':'Review',460]])text(label,x,103,10,bold,rgb(1,1,1))
 let end=layout(size,true)
 const y=end+16
 text('For the treating team',25,y,11,bold,berry)
 const note=includeChecks?'Matches and differences reflect self-reported answers. Missing, unsure or conditional answers need review.':'The patient chose to share study criteria without individual match results.'
 text(note,25,y+18,9.8)
 text('These are selected criteria. Confirm full eligibility, local recruitment and referral requirements with the study team.',25,y+32,9.8)
 if(y<637){
  text('Notes and next steps',25,y+61,11,bold)
  for(let top=y+97;top<754;top+=26)rule(top)
 }
 rect(25,773,545,42,rgb(1,.92,.94))
 rect(25,773,4,42,berry)
 const footer='Compared on evahealth.com.au, a free comparison app for breast cancer clinical trials.'
 logo(40,794,19)
 const footerSize=Math.min(10.8,445/bold.widthOfTextAtSize(footer,1))
 text(footer,109,788,footerSize,bold,berry)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([await doc.save()],{type:'application/pdf'}))
 a.download='Eva-appointment.pdf';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
