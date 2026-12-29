"""A single profile per GenesisCare address, reusing Eva's live study cards."""
import json,re
from pathlib import Path
from html import escape as e
from urllib.parse import quote

def publish_centres(root,page,pages,rows,states):
    centres=json.loads(Path('genesis-centres.json').read_text())
    assert len({c['address'] for c in centres.values()})==len(centres)
    url=lambda k:'/hospitals/genesiscare-'+k+'/'
    hub='/genesiscare/'
    def trials(k):
        return [s for s in rows if any(l.get('hospital')==url(k) for l in s['locations'])]
    def link(k):
        c=centres[k];n=len(trials(k))
        status=(f'{n} listed '+('study' if n==1 else 'studies')) if n else 'Centre details'
        return f'<a class="gcitem" href="{url(k)}"><strong>{e(c["name"])}</strong><span>{e(c["suburb"])} · {c["address"][-4:]}</span><small>{status} →</small></a>'
    css="""<style>
    .gcbox,.gcitem{border:1px solid #e8d5db;background:#fff;border-radius:20px;padding:22px;overflow-wrap:anywhere}
    .gcbox{background:#faeef0;margin:24px 0;line-height:1.5}.gcbox p{margin:8px 0}.gcbox a,.gcback{color:#871942;font-weight:650;text-decoration:underline;text-underline-offset:4px}
    .gcgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(245px,100%),1fr));gap:14px}
    .gcitem{display:flex;flex-direction:column;gap:7px;text-decoration:none;color:#351c32}.gcitem:hover,.gcitem:focus-visible{border-color:#971744;background:#fff5f7}
    .gcitem span{font-size:15px;color:#644d60}.gcitem small{margin-top:auto;padding-top:9px;font-size:15px;color:#941543;font-weight:650}
    .gcsearch{font:inherit;display:block;width:100%;padding:14px 18px;margin-top:8px;border-radius:15px;border:1px solid #916b7d;background:white}
    .gcgroup[hidden],.gcitem[hidden]{display:none}.gcgroup{scroll-margin-top:8em}.gctabs{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}.gctabs a{padding:9px 16px;background:#f9e5ec;border-radius:25px;text-decoration:none}
    </style>"""
    order=sorted(centres,key=lambda k:centres[k]['name'])
    regions=[state for state in states if any(c['state']==state for c in centres.values())]
    body=css+f'<p>Find contact details, directions and breast cancer study listings for {len(centres)} GenesisCare centres. Eva is an independent directory. Ask the study team about places before travelling.</p>'
    body+='<label for="gcfilter"><strong>Search by suburb, centre or postcode</strong></label><input class="gcsearch" type="search" id="gcfilter" placeholder="Try St Leonards or 2065"><div class="gctabs">'+''.join(f'<a href="#gc{st}">{st}</a>' for st in regions)+'</div><p id="gcresult" role="status"></p>'
    for st in regions:
        body+=f'<section class="gcgroup" id="gc{st}"><h2>{states[st]}</h2><div class="gcgrid">'+''.join(link(k) for k in order if centres[k]['state']==st)+'</div></section>'
    body+=r"""<script>
    const field=document.getElementById('gcfilter')
    function filterCentres(){
      const words=field.value.toLowerCase().trim().split(/\s+/)
      let count=0
      for(const group of document.querySelectorAll('.gcgroup')){
        let any=false
        for(const item of group.querySelectorAll('.gcitem')){
          const text=('genesiscare '+group.id.slice(2)+' '+group.querySelector('h2').textContent+' '+item.textContent).toLowerCase()
          item.hidden=!words.every(w=>text.includes(w))
          if(!item.hidden){any=true;count++}
        }
        group.hidden=!any
      }
      document.getElementById('gcresult').textContent=count?(field.value?count+(count===1?' centre':' centres'):''):'No matching centre. Try a nearby suburb or clear your search.'
    }
    field.addEventListener('input',filterCentres)
    document.querySelectorAll('.gctabs a').forEach(a=>a.onclick=()=>{field.value='';filterCentres()})
    </script>"""
    page(hub,'GenesisCare Australia | Breast cancer trials by centre | Eva','Search GenesisCare centres by postcode or suburb. Find phone numbers, directions and breast cancer clinical trial listings across Australia.','GenesisCare centres and breast cancer trials',body,{'@type':'CollectionPage','mainEntity':{'@type':'ItemList','itemListElement':[{'@type':'ListItem','position':i,'url':'https://evahealth.com.au'+url(k)} for i,k in enumerate(order,1)]}})
    for k,c in centres.items():
        st=c['state'];place=c['suburb'];name='GenesisCare '+c['name'];addr=c['address']
        phone=c['phone'];dial=re.sub(r'\D','',phone);assert len(dial)==10
        source=c['url'];hours=' · Mon–Fri '+c['hours'] if c['hours'] else ''
        contact=f'<div class="gcbox"><p><strong>Centre reception</strong> · <a href="tel:{dial}">{phone}</a>{e(hours)}</p><p>{e(" · ".join(c["services"]))}</p><p><a href="{source}">Official centre information ↗</a> · <a href="{hub}">All GenesisCare centres</a></p><small>Centre details checked 29 December 2026. Check holiday hours before visiting.</small></div>'
        path=url(k);file=root/path.strip('/')/'index.html'
        about={'@type':'MedicalClinic','name':name,'telephone':phone,'url':source,'address':{'@type':'PostalAddress','streetAddress':addr.rsplit(', ',3)[0],'addressLocality':place,'addressRegion':st,'postalCode':addr[-4:],'addressCountry':'AU'}}
        if trials(k):
            assert file.exists(),k
            doc=file.read_text()
            doc=re.sub(r'<a href="[^"]+">Hospital website ↗</a>',f'<a href="{hub}">All GenesisCare centres →</a>',doc)
            contact=contact.replace(f'<strong>Centre reception</strong> · <a href="tel:{dial}">{phone}</a>', '<strong>Weekday hours</strong>' if hours else '').replace(' · Mon–Fri ', ' · ').replace(f' · <a href="{hub}">All GenesisCare centres</a>', '')
            doc=doc.replace('>Sydney, NSW<br>',f'>{e(place)}, NSW<br>')
            title=name+' – breast cancer trials in '+st+' | Eva'
            doc=re.sub('<title>.*?</title>','<title>'+e(title)+'</title>',doc,count=1)
            doc=re.sub('<h1>.*?</h1>','<h1>'+e(name)+'</h1>',doc,count=1)
            doc=doc.replace('</head>',css+'</head>').replace('<h2>Breast cancer trials</h2>',contact+'<h2>Breast cancer trials</h2>')
            doc=doc.replace('<a href="https://clinicaltrials.gov/">ClinicalTrials.gov</a>','<a href="/sources/">Study sources</a>')
            def schema(m):
                data=json.loads(m[1]);data.update(name=title,about=about)
                return '<script type="application/ld+json">'+json.dumps(data,ensure_ascii=False)+'</script>'
            doc=re.sub(r'<script type="application/ld\+json">(.*?)</script>',schema,doc,count=1)
            assert contact in doc
            file.write_text(doc);pages[path]=title
        else:
            area=states[st]
            body=css+f'<div data-centre-only><a class="gcback" href="{hub}">← GenesisCare centres</a><p>{e(addr)}</p><a class="cta" href="https://www.google.com/maps/search/?api=1&amp;query={quote(addr+", Australia")}">Get directions ↗</a>{contact}<h2>Breast cancer trials in {area}</h2><p>Eva has no current breast cancer trial listing for this centre. Call reception to ask whether the team can arrange a referral or local follow-up.</p><a class="cta" href="/studies/{st.lower()}/">Browse {st} studies →</a></div>'
            other=[j for j in order if centres[j]['state']==st and trials(j)]
            if other:body+=f'<h2>Centres with study listings in {st}</h2><div class="gcgrid">'+''.join(map(link,other))+'</div>'
            page(path,name+' | Contact and directions, '+st+' | Eva',f'Call {name} on {phone}. See services and directions in {place}, {st}, and explore breast cancer studies in {area}.',name,body,{'about':about})
    for folder in ['cities','studies']:
        p=root/folder/'index.html'
        p.write_text(p.read_text().replace('</main>','<div style="padding:24px;text-align:center"><a href="/genesiscare/">Find a GenesisCare centre by suburb or postcode →</a></div></main>',1))
