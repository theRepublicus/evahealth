(()=>{
 const root=document.querySelector('#nearby'),get=id=>document.getElementById(id)
 if(!root)return
 const words={
 label:['Enter your postcode','输入邮编','輸入郵遞區號'],
 find:['Find clinics','查找地点','尋找地點'],
 help:['Find clinics and mobile van stops. Geoscience Australia loads map tiles for the area you search.','查找固定筛查点和流动筛查车。Geoscience Australia 将载入该地区的地图。','尋找固定篩查點和流動篩查車。Geoscience Australia 將載入該地區的地圖。'],
 all:['All','全部','全部'],fixed:['Clinics','固定筛查点','固定篩查點'],mobile:['Mobile vans','流动筛查车','流動篩查車'],
 van:['Mobile stop','流动筛查点','流動篩查點'],clinic:['Clinic','固定筛查点','固定篩查點'],
 note:['Approximate straight-line distances from the postcode centre. Mobile stops are periodic. Confirm the date, location and eligibility before travelling.','距离为从邮编区域中心算起的直线估算值。筛查车定期到访。出发前请确认日期、地点和参加条件。','距離為從郵遞區號區域中心算起的直線估算值。篩查車定期到訪。出發前請確認日期、地點和參加條件。'],
 area:['Area estimate only','仅为地区估算','僅為地區估算'],
 blocks:['Screening is offered in scheduled blocks. Confirm the next appointment before travelling.','筛查分时段开放。出发前请确认下一次预约时间。','篩查分時段開放。出發前請確認下一次預約時間。'],
 book:['Book via BreastScreen','前往英文预约网站','前往英文預約網站'],call:['Call','致电','致電'],
 dates:['Check visits','查看到访信息（英文）','查看到訪資訊（英文）'],site:['Site details','地点信息（英文）','地點資訊（英文）'],
 more:['Show more locations','显示更多地点','顯示更多地點'],
 invalid:['Enter a listed four-digit Australian postcode or choose your state below.','请输入有效的澳大利亚四位邮编，或在下方选择州或领地。','請輸入有效的澳洲四位郵遞區號，或在下方選擇州或領地。'],
 fail:['Map unavailable. Use the booking links below.','地图暂时无法使用，请使用下方预约链接。','地圖暫時無法使用，請使用下方預約連結。'],
 nearest:['Nearest listed locations','附近列出的筛查点','附近列出的篩查點'],
 far:['No nearby listing within 100 km. Check your state service below for closer options.','100 公里内未找到地点，请向下方当地机构查询。','100 公里內未找到地點，請向下方當地機構查詢。'],
 origin:['Postcode centre','邮编区域中心','郵遞區號區域中心'],
 coverage:['Partial coverage. Mobile stops mapped in NSW, VIC, QLD, SA and WA. Check other visits with your service.','仅涵盖部分地点。流动筛查点覆盖 NSW、VIC、QLD、SA 和 WA。其他地区请致电查询。','僅涵蓋部分地點。流動篩查點涵蓋 NSW、VIC、QLD、SA 和 WA。其他地區請致電查詢。'],
 albury:['Victorian postcodes cannot use the NSW online booking system. Call the Albury clinic for booking.','维州邮编不能使用新州在线预约系统。请致电 Albury 筛查点预约。','維州郵遞區號不能使用新州網上預約系統。請致電 Albury 篩查點預約。'],
 nswHelp:['BreastScreen NSW language help','新州乳房筛查简体中文信息','新州乳房篩查繁體中文資訊'],
 interpreter:['Interpreter: call TIS National 13 14 50','口译预约协助：致电 TIS National 13 14 50','口譯預約協助：致電 TIS National 13 14 50'],
 ask:['You can ask “When is the next screening appointment at this location?”','电话预约时可以说：“When is the next screening appointment at this location?”（这里下一次可预约的筛查是什么时候？）','電話預約時可以說：「When is the next screening appointment at this location?」（這裡下一次可預約的篩查是甚麼時候？）']
 }
 const tr=k=>words[k][({'zh-Hans':1,'zh-Hant':2})[document.documentElement.lang]||0]
 let markers=[],legs,towns,labels,map,layer,origin,db,mode='all',limit=5,seq=0,under=false
 const el=(p,tag,txt,cls='')=>{const a=document.createElement(tag);a.textContent=txt;a.className=cls;p.append(a);return a}
 function distance([a,b],row){
  const r=Math.PI/180
  return 12742*Math.asin(Math.min(1,Math.sqrt(Math.sin((row[3]-a)*r/2)**2+Math.cos(a*r)*Math.cos(row[3]*r)*Math.sin((row[4]-b)*r/2)**2)))
 }
 function drawTowns(){
   if(!towns||!map)return
   labels.clearLayers()
   const size=map.getSize(),used=[],bounds=map.getBounds()
   for(const [name,y,x] of towns){
    if(!bounds.contains([y,x]))continue
    const p=map.latLngToContainerPoint([y,x]),width=8*name.length+10
    if(p.x<width/2||p.x>size.x-width/2||p.y<18||p.y>size.y-28||used.some(([a,b])=>Math.abs(a-p.x)<135&&Math.abs(b-p.y)<43))continue
    used.push([p.x,p.y])
    const node=document.createElement('span');node.textContent=name
    L.marker([y,x],{keyboard:false,interactive:false,pane:'townLabels',icon:L.divIcon({className:'town',html:node,iconSize:[width,20]})}).addTo(labels)
   }
 }
 function fallback(){
  if(towns)return
  towns=[]
  fetch('/screening-map/towns.json').then(r=>r.json()).then(data=>{towns=data;drawTowns()}).catch(()=>{get('bsError').textContent=tr('fail')})
 }
 function separate(){
  if(!legs)return
  legs.clearLayers()
  const used=[map.latLngToLayerPoint(origin)]
  markers.forEach(([marker,point])=>{
   const p=map.latLngToLayerPoint(point)
   let target=p
   for(let j=0;j<64&&used.some(a=>a.distanceTo(target)<36);j++){
    const r=37+Math.floor(j/8)*35
    target=p.add([r*Math.cos(j*Math.PI/4),r*Math.sin(j*Math.PI/4)])
    const v=map.layerPointToContainerPoint(target),size=map.getSize()
    if(v.x<18||v.y<18||v.x>size.x-18||v.y>size.y-30)target=p
   }
   used.push(target)
   const end=map.layerPointToLatLng(target)
   marker.setLatLng(end)
   if(target!==p){
    L.polyline([point,end],{weight:2,color:'#53233b',interactive:false}).addTo(legs)
    L.circleMarker(point,{radius:3,weight:1,color:'#53233b',interactive:false}).addTo(legs)
   }
  })
 }
 function render(){
  get('bsResults').hidden=!origin
  if(!origin)return
  const rows=db.sites.filter(s=>mode==='all'||s[5]===Number(mode==='mobile')).map(s=>({s,d:distance(origin,s)})).sort((a,b)=>a.d-b.d)
  const items=rows.slice(0,limit)
  get('bsSummary').textContent=rows[0].d>100?tr('far'):tr('nearest')+' · '+items.length
  get('bsMore').hidden=limit>=rows.length
  get('bsList').replaceChildren()
  get('bsMap').hidden=!window.L
  if(window.L){
   if(!map){
    map=L.map('bsMap',{scrollWheelZoom:false,attributionControl:false})
    L.control.attribution({prefix:false}).addTo(map)
    L.tileLayer('https://services.ga.gov.au/gis/rest/services/Topographic_Base_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:17,maxNativeZoom:13,attribution:'© <a href="https://services.ga.gov.au/gis/rest/services/Topographic_Base_Map/MapServer/">Geoscience Australia</a>'}).on('tileerror',fallback).addTo(map)
    map.createPane('townLabels').style.zIndex=350
    labels=L.layerGroup().addTo(map)
    map.on('moveend',drawTowns)
    L.control.scale({imperial:false}).addTo(map)
    layer=L.layerGroup().addTo(map);legs=L.layerGroup().addTo(map);map.on('zoomend',separate)
   }
   map.invalidateSize();layer.clearLayers();markers=[];if(!map._loaded)map.setView(origin,11,{animate:false})
   for(const km of [1,5,10,25,50,100,250])if(km<=items.at(-1).d*1.3)L.circle(origin,{radius:km*1000,color:'#275683',weight:1,dashArray:'4 5',fill:false,interactive:false}).addTo(layer)
   L.circleMarker(origin,{radius:7,weight:3,color:'white',fillColor:'#13478b',fillOpacity:1}).addTo(layer).bindTooltip(tr('origin'))
  }else get('bsError').textContent=tr('fail')
  const points=[origin]
  items.forEach(({s,d},i)=>{
   const [state,name,address,y,x,mobile,url,area,callOnly]=s,point=[y,x],n=i+1
   points.push(point)
   const card=el(get('bsList'),'div','','spot'),title=n+'. '+name
   el(card,'div',[tr(mobile?'van':'clinic'),state,(d<1?'<1':d.toFixed(d<10?1:0))+' km',area?tr('area'):''].filter(Boolean).join(' · '),'kind'+(mobile?' mobile':''))
   const button=el(card,map?'button':'strong',title,'locate')
   if(address)el(card,'p',address)
   // BreastScreenNT lists Alice Springs screening in blocks, rather than year-round:
   // https://nt.gov.au/wellbeing/cancer-services/breastscreennt
   if(state==='NT'&&name==='Eurilpa House')el(card,'p',tr('blocks'))
   if(map){
    const marker=L.marker(point,{title,alt:title,icon:L.divIcon({className:'marker'+(mobile?' van':''),html:String(n),iconSize:[34,34]})}).addTo(layer)
    markers.push([marker,point]);function select(fromMap){
     root.querySelectorAll('.chosen,.marker.active').forEach(a=>a.classList.remove('active','chosen'))
     card.classList.add('chosen');marker.setZIndexOffset(1200);marker.getElement().classList.add('active')
     if(fromMap){button.focus({preventScroll:true});card.scrollIntoView({block:'center'})}
     else{map.setView(point,area?13:16);get('bsMap').scrollIntoView({block:'center'});marker.getElement().focus({preventScroll:true})}
    }
    marker.on('click',()=>select(true));button.onclick=()=>select(false)
   }
   const opts=el(card,'div','','opts')
   const service=get('service'+state)
   function link(label,href,cls){const a=el(opts,'a',label,cls);a.href=href;a.rel='noreferrer'}
   const web=service.querySelector('.web'),phone=service.querySelector('.phone')
   const albury=state==='NSW'&&name==='Albury Wodonga'&&url.endsWith('/screening-clinics/albury/')
   const victorian=/^(?:3|8)\d{3}$/.test(get('bsPost').value.trim())
   if(albury&&victorian)el(card,'p',tr('albury'))
   if(web&&!callOnly&&!under&&!(albury&&victorian))link(tr('book'),web.href,'book')
   if(albury)link(tr('call')+' 02 5943 2600','tel:0259432600','')
   else link(tr('call')+' '+phone.textContent.replace(/[^0-9 ]/g,'').trim(),phone.href,'')
   if(state==='NSW'&&document.documentElement.lang.startsWith('zh')){
    link(tr('nswHelp'),'https://www.breastscreen.nsw.gov.au/chinese-'+(document.documentElement.lang==='zh-Hant'?'traditional':'simplified')+'/','')
    link(tr('interpreter'),'tel:131450','')
   }
   if(url)link(tr(mobile?'dates':'site'),url,'')
  })
  if(map){map.fitBounds(points,{padding:[36,36],maxZoom:14,animate:false});separate();drawTowns()}
 }
 function translate(){
  get('zhReview').hidden=!document.documentElement.lang.startsWith('zh')
  get('zhReview').textContent=document.documentElement.lang==='zh-Hant'?'中文初譯 · 待臨床審核':'中文初译 · 待临床审核'
  root.querySelectorAll('[data-word]').forEach(a=>a.textContent=tr(a.dataset.word))
  get('bsMap').setAttribute('aria-label',tr('nearest'))
  render()
 }
 new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 translate()
 root.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const code=get('bsPost').value.trim(),ticket=++seq
  get('bsError').textContent=''
  try{
   if(!db)db=await fetch('/screening-map/sites.json').then(r=>r.json())
   if(ticket!==seq)return
   origin=/^\d{4}$/.test(code)&&db.postcodes[code]
   limit=5
   if(!origin)get('bsError').textContent=tr('invalid')
   render()
  }catch{get('bsError').textContent=tr('fail')}
 }
 root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
   mode=b.dataset.mode;limit=5
   root.querySelectorAll('[data-mode]').forEach(a=>a.setAttribute('aria-pressed',String(a===b)));render()
 })
 get('bsMore').onclick=()=>{const index=limit;limit+=5;render();get('bsList').children[index]?.querySelector('button')?.focus()}
 document.querySelector('.ages').addEventListener('click',()=>{under=document.querySelector('.ages button').getAttribute('aria-pressed')==='true';render()})
})()
