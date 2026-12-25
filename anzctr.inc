<p>Browse Australian breast cancer studies registered with ANZCTR, including past studies. <a href="/trials.html">Find recruiting studies across both registries →</a></p>
<div class="anzFields">
<label>Search<input type="search" id="anzSearch" placeholder="Title, sponsor or trial ID"></label>
<label>Recruitment<select id="anzStatus"><option value="">All records</option><option value="current">In the finder</option><option value="uncertain">Check with team</option></select></label>
<label>Location<select id="anzState"><option value="">All Australia</option></select></label></div>
<p role="status" id="anzTotal">Loading ANZCTR records…</p>
<p class="recordNote">Recruitment applies to the study as a whole. Ask the team about places at your hospital. <a href="/sources/">How we check studies</a></p>
<div id="anzCards" class="grid"></div>
<style>
.anzFields{display:grid;grid-template-columns:2fr 1fr 1fr;gap:14px;margin:24px 0 12px}
.anzFields label{display:grid;gap:6px;min-width:0;font-weight:600}
.anzFields input,.anzFields select{background:white;color:#381c34;font:inherit;font-weight:400;font-size:16px;min-width:0;box-sizing:border-box;width:100%;border:1px solid #d5d5df;border-radius:12px;padding:10px 12px;min-height:46px}
#anzCards article{min-width:0;overflow-wrap:anywhere}#anzCards small{display:block;margin:8px 0}#anzCards h3{font-size:18px;line-height:1.35}
@media(max-width:750px){.anzFields{grid-template-columns:1fr}}
</style>
<script>
(async()=>{
 const get=id=>document.getElementById('anz'+id)
 const q=get('Search'),status=get('Status'),state=get('State'),cards=get('Cards'),total=get('Total')
 try{
  const data=await (await fetch('/anzctr-catalogue.json',{cache:'no-cache'})).json()
  const rows=data.studies
  for(const v of [...new Set(rows.map(s=>s.status))].sort())status.add(new Option(v,v))
  for(const v of [...new Set(rows.flatMap(s=>s.states))].sort())state.add(new Option(v,v))
  q.value=new URLSearchParams(location.search).get('q')||''
  function render(){
   const term=q.value.trim().toLowerCase()
   const matches=rows.filter(s=>(!state.value||s.states.includes(state.value))&&
    (!status.value||(status.value==='current'?s.current:status.value==='uncertain'?s.status==='Recruiting'&&!s.current:s.status===status.value))&&
    [s.id,s.title,s.sponsor].join(' ').toLowerCase().includes(term))
   total.textContent=matches.length+' of '+rows.length+' records · ANZCTR export '+data.asOf
   cards.replaceChildren()
   for(const s of matches){
    const card=document.createElement('article')
    function add(tag,text,href){
     const node=document.createElement(tag)
     node.textContent=text
     if(href)node.href=href
     card.append(node)
    }
    const flag=s.status==='Recruiting'&&!s.current?'Recruiting · Check with team':s.status
    add('strong',flag)
    add('h3',s.title)
    add('small',(s.states.join(', ')||'Australia')+' · Registered '+s.registered)
    if(s.parent)add('small','Linked study · '+s.parent)
    if(s.status==='Recruiting'&&!s.current&&s.end)add('small','Expected recruitment end '+s.end)
    if(s.current)add('a','View study →','/trial.html?id='+s.id)
    add('small',s.sponsor)
    add('a',s.id+' ↗','https://www.anzctr.org.au/Trial/Registration/TrialReview.aspx?ACTRN='+s.id)
    cards.append(card)
   }
  }
  q.oninput=status.onchange=state.onchange=render
  render()
 }catch{total.textContent='ANZCTR records could not load. Please retry or visit ANZCTR directly.'}
})()
</script>
