"""Reviewed cancer service profiles. Recruitment always comes from Eva's study records."""
import json,re
from pathlib import Path
from html import escape as e
from urllib.parse import quote

names={'icon-cancer-centre':'Icon Cancer Centre','ramsay-health-care':'Ramsay Health Care','cancer-care-associates':'Cancer Care Associates','st-john-of-god':'St John of God Health Care','peter-mac':'Peter MacCallum Cancer Centre','epworth':'Epworth HealthCare','st-vincents':'St Vincent’s Health Australia','calvary':'Calvary','mater':'Mater Cancer Care','cabrini':'Cabrini','healthscope':'Healthscope hospital directory','nsw-health':'NSW cancer services','queensland-health':'Queensland cancer services','victorian-cancer-services':'Victorian cancer services','wa-health':'WA cancer services','sa-health':'SA cancer services','tasmanian-health':'Tasmanian cancer services','nt-health':'Northern Territory cancer services','australian-capital-territory':'ACT cancer services'}
hub='/cancer-centres/'
def route(k):
    return '/'+k+'/' if k in ('genesiscare','icon-cancer-centre') else hub+k+'/'
def url(x):return '/hospitals/'+x['slug']+'/'
def records():return json.loads(Path('oncology-centres.json').read_text())
def clean(root):
    for slug in [x['slug'] for x in records()]+['icon-cancer-centre-kurralta-park']:
        (root/'hospitals'/slug/'index.html').unlink(missing_ok=True)

css="""<style>
.evaPanel,.evaCard{border:1px solid #e6ced7;border-radius:18px;padding:20px;overflow-wrap:anywhere;color:#371832;background:white}
.evaPanel{margin:22px 0;background:#fff3f5;line-height:1.55}.evaPanel p{margin:6px 0}.evaPanel a,.evaBack{font-weight:650;color:#881340;text-decoration:underline;text-underline-offset:4px}
.evaGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(255px,100%),1fr));gap:12px}
.evaCard{display:flex;flex-direction:column;gap:8px;text-decoration:none;line-height:1.35}
.evaCard small{font-size:15px;color:#8e1747;margin-top:auto}.evaCard span{font-size:15px;color:#67495a}
.evaCard:hover,.evaCard:focus-visible{background:#fff6f8;border-color:#972452}
.evaGroup[hidden],.evaCard[hidden]{display:none}.evaGroup h2{font-size:clamp(22px,4vw,32px)}
.evaPanel input{display:block;box-sizing:border-box;border:1px solid #916b7d;border-radius:12px;width:100%;padding:13px;font:inherit;margin:8px 0 12px;background:white}
</style>"""
search="""<div class="evaPanel"><label for="findCentre"><strong>Search by centre, suburb or postcode</strong></label><input id="findCentre" type="search" placeholder="Try Icon or 5037"><label><input style="display:inline;width:auto" type="checkbox" id="withStudies"> Only show centres with breast cancer study listings</label><p role="status" id="matches"></p></div>"""
script=r"""<script>
(()=>{
 const box=document.getElementById('findCentre'), only=document.getElementById('withStudies')
 const norm=s=>s.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ')
 function filter(){
  let n=0
  const words=norm(box.value).split(' ')
  for(const group of document.querySelectorAll('.evaGroup')){
   const before=n
   for(const card of group.querySelectorAll('.evaCard')){
    const text=norm(group.dataset.name+' '+card.innerText+' '+card.dataset.place)
    card.hidden=(only.checked&&!card.hasAttribute('data-listed'))||!words.every(w=>text.includes(w))
    if(!card.hidden)n++
   }
   group.hidden=before===n
  }
  document.getElementById('matches').textContent=n?n+(n===1?' location':' locations'):'No matching locations. Try another suburb or clear the filters.'
 }
 box.oninput=only.onchange=filter
 filter()
})()
</script>""".replace('card.innerText','card.textContent')

def publish_networks(root,page,pages,rows,states):
    data=records()
    assert len(set(map(url,data)))==len(data) and set(x['network'] for x in data)==names.keys()
    gc=[dict(x,network='genesiscare',slug='genesiscare-'+k,name='GenesisCare '+x['name'],postcode=x['address'][-4:]) for k,x in json.loads(Path('genesis-centres.json').read_text()).items()]
    listed={l.get('hospital') for s in rows for l in s['locations']}
    def card(x):
        path=url(x)
        label='Opening planned' if x.get('planned') else 'View study listings' if path in listed else 'Centre details'
        tag=' data-listed' if path in listed else ''
        return f'<a class="evaCard"{tag} href="{path}" data-place="{e(x["address"])}"><strong>{e(x["name"])}</strong> <span>{x["state"]} · {x["postcode"]}</span> <small>{label} →</small></a>'
    for key in [None,*names]:
        path=route(key) if key else hub
        label=names[key] if key else 'Australian cancer centres'
        entries=[x for x in data if x['network']==key] if key else data+gc
        back=f'<a class="evaBack" href="{hub}">← All cancer centres</a>' if key else ''
        body=css+back+f'<p>Find contacts, directions and breast cancer study listings across {len(entries)} locations. Eva is an independent directory. Check with the study team before travelling.</p>'+search
        groups=states if key else dict(names,genesiscare='GenesisCare')
        for k,v in groups.items():
            parts=[x for x in entries if x['state' if key else 'network']==k]
            if not parts:continue
            heading=e(v) if key else f'<a href="{route(k)}">{e(v)} →</a>'
            body+=f'<section class="evaGroup" data-name="{e(label+" "+v)}"><h2>{heading}</h2><div class="evaGrid">'+''.join(card(x) for x in sorted(parts,key=lambda x:(x['state'],x['name'])))+'</div></section>'
        page(path,label+' | Breast cancer trials and locations | Eva','Find '+label+' by suburb or postcode. Check contact details, directions and breast cancer clinical trial listings in Australia.',label,body+script,{'@type':'CollectionPage'})
    for x in data:
        path=url(x);file=root/path.strip('/')/'index.html'
        k=x['network'];st=x['state'];addr=x['address'];name=x['name'];phone=x['phone']
        dial=re.sub(r'\D','',phone)
        assert (x['planned'] or len(dial)==10) and st in states and x['source'].startswith('https://')
        about={'@type':'Place','name':name,'address':addr,'url':x['source']}
        if phone:about['telephone']=phone
        call=f'<a href="tel:{dial}">{e(phone)}</a>' if phone else '<strong>Opening planned</strong>'
        maps='https://www.google.com/maps/search/?api=1&amp;query='+quote(addr+', Australia')
        back=f'<a class="evaBack" href="{route(k)}">← {e(names[k])}</a>'
        directions='' if x['planned'] else f' · <a href="{maps}">Directions ↗</a>'
        detail=f"""<div class="evaPanel"><p>{e(addr)}</p><p>{call}{directions}</p><p>{e(' · '.join(x['services']))}</p><p><a href="{e(x['source'])}">Official location information ↗</a></p><small>Directory checked 29 December 2026</small></div>"""
        if path in listed:
            assert not x['planned']
            doc=file.read_text()
            title=name+' – breast cancer trials in '+st+' | Eva'
            doc=re.sub('<title>.*?</title>','<title>'+e(title)+'</title>',doc,count=1)
            doc=re.sub('<h1>.*?</h1>','<h1>'+e(name)+'</h1>',doc,count=1)
            anchor='<h2>Breast cancer trials</h2>'
            assert anchor in doc,path
            doc=doc.replace('</head>',css+'</head>').replace(anchor,back+detail+anchor)
            doc=doc.replace('<a href="https://clinicaltrials.gov/">ClinicalTrials.gov</a>','<a href="/sources/">Study sources</a>')
            def schema(m):
                obj=json.loads(m[1]);obj.update(name=title,about=about)
                return '<script type="application/ld+json">'+json.dumps(obj,ensure_ascii=False)+'</script>'
            file.write_text(re.sub(r'<script type="application/ld\+json">(.*?)</script>',schema,doc,count=1))
            pages[path]=title
        else:
            target='/studies/'+st.lower()+'/'
            if target not in pages:target='/studies/'
            status='Icon lists this centre as coming soon. Check the opening date with Icon before planning a visit.' if x['planned'] else 'Eva has no current breast cancer study listing at this location. Ask the centre about local trials or a referral.'
            body=css+f'<div data-centre-only>{back}{detail}<h2>Breast cancer trials in {states[st]}</h2><p>{status}</p><a class="cta" href="{target}">Browse studies →</a></div>'
            others=sorted([y for y in data+gc if y['state']==st and url(y) in listed],key=lambda y:(y['network']!=k,y['name']))[:3]
            if others:body+=f'<h2>Centres with study listings in {st}</h2><div class="evaGrid">'+''.join(map(card,others))+'</div>'
            action='Opening information' if x['planned'] else 'Contact and directions'
            page(path,f'{name} | {action}, {st} | Eva',f'{action} for {name} in {st} {x["postcode"]}. Explore breast cancer clinical trials in {states[st]}.',name,body,{'about':about})
    for folder in ('studies','cities','genesiscare'):
        f=root/folder/'index.html'
        f.write_text(f.read_text().replace('</main>',f'<p style="padding:20px;text-align:center"><a href="{hub}">Browse Australian cancer centres by network or postcode →</a></p></main>',1))
