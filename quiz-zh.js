(()=>{
 const trad=document.documentElement.lang==='zh-Hant'
 const t=(a,b)=>trad?b:a
 const questions=[
 [t('您想在哪个地区查找？','您想在哪個地區尋找？'),[...region.options].slice(1).map(o=>[o.value,o.textContent])],
 [t('参加研究的人几岁？','參加研究的人幾歲？'),null],
 [t('医生如何描述病情？','醫生如何描述病情？'),[['D',t('导管原位癌（DCIS）','導管原位癌（DCIS）')],['E',t('早期浸润性','早期浸潤性')],['L','局部晚期'],['M',t('已转移（第4期）','已轉移（第4期）')]]],
 ['HER2 '+t('检测结果是什么？','檢測結果是甚麼？'),[['+',t('阳性','陽性')],['-',t('阴性','陰性')]]],
 [t('激素受体（ER / PR）结果是什么？','荷爾蒙受體（ER / PR）結果是甚麼？'),[['h',t('阳性','陽性')],['n',t('阴性','陰性')]]]
 ]
 const start=get('guided'),box=get('quizbox'),rows=[...items],answers=[]
 let step=0
 function button(text,click){
 const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=click;return b
 }
 function show(){
 box.replaceChildren()
 const [title,choices]=questions[step]
 const h=document.createElement('h3');h.textContent=(step+1)+' / 5　'+title;h.tabIndex=-1
 const progress=document.createElement('progress');progress.value=step+1;progress.max=5;progress.setAttribute('aria-label',title)
 box.append(progress,h)
 if(choices)choices.forEach(([value,label])=>box.append(button(label,()=>next(value))))
 else{
 const age=document.createElement('input');age.type='number';age.min=0;age.max=120;age.required=true;age.step=1;age.inputMode='numeric';age.autocomplete='off';age.setAttribute('aria-label',title);age.value=answers[1]??''
 const submit=()=>{if(age.reportValidity())next(+age.value)}
 age.onkeydown=e=>{if(e.key==='Enter')submit()}
 box.append(age,button('下一步',submit))
 }
 box.append(button(t('不确定，跳过','不確定，跳過'),()=>next(null)))
 if(step)box.append(button('上一步',()=>{step--;show()}))
 box.append(button(t('取消','取消'),()=>{box.replaceChildren();start.focus()}))
 h.focus({preventScroll:true});box.scrollIntoView({block:'nearest'})
 }
 function next(v){
 answers[step++]=v
 if(step<questions.length)return show()
 box.replaceChildren()
 const [place,age,...markers]=answers
 const labels=[t('病情阶段','病情階段'),'HER2',t('激素受体','荷爾蒙受體')]
 function score(row){
 const {rule,age:range,conditional}=JSON.parse(row.dataset.quiz)
 let matched=[],check=[]
 if(place){(row.dataset.area.split(' ').includes(place)?matched:check).push(place)}
 if(age!==null&&range.some(x=>x!==null)){
 const ok=(!conditional||age>=18)&&(range[0]===null||age>=range[0])&&(range[1]===null||age<=range[1])
 ;(ok?matched:check).push(t('年龄','年齡'))
 }
 markers.forEach((m,j)=>{if(m&&[/[DELM]/,/[+-]/,/[hn]/][j].test(rule))(rule.includes(m)?matched:check).push(labels[j])})
 const reason=row.querySelector('.reason')
 reason.textContent=[matched.length?t('相符：','相符：')+matched.join('、'):'',check.length?t('需核对：','需核對：')+check.join('、'):''].filter(Boolean).join(' · ')||t('相关资料不足，请咨询研究团队','相關資料不足，請諮詢研究團隊')
 reason.hidden=false
 return (place&&matched.includes(place)?20:0)+matched.length-5*check.length
 }
 const sorted=rows.map(row=>[row,score(row)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])
 get('results').replaceChildren(...sorted)
 items.splice(0,items.length,...sorted)
 region.value=term.value='';limit=6
 get('ranked').hidden=false;draw();get('ranked').focus()
 }
 start.onclick=()=>{step=0;show()}
 get('resetQuiz').onclick=()=>{
 answers.length=0;get('ranked').hidden=true;get('results').replaceChildren(...rows);items.splice(0,items.length,...rows)
 rows.forEach(row=>{row.querySelector('.reason').hidden=true})
 box.replaceChildren();get('clear').click();start.focus()
 }
})()
