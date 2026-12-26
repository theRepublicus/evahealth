"""Site-reported studies outside the Australian recruiting registry feed."""
import json,re

site='/hospitals/icon-cancer-centre-hobart/'
records=[
 ('NCT06909032','PUMA','Five radiotherapy visits after breast surgery',
  'Icon lists recruitment as open','The Hobart team confirmed participation on 26 December 2026. The older registry record still says recruitment has yet to start. Ask the team about places before travelling.',
  'The study compares two doses of radiation to the part of the breast where the tumour was removed. Both groups have five treatments. Researchers ask how treatment affects quality of life.',
  'People aged 50 or over after surgery for a small, hormone receptor-positive, HER2-negative ductal breast cancer or DCIS. Tumour grade, lymph nodes and surgical margins also matter.',
  'Is my pathology report suitable for the five-treatment study?', 'radiation radiotherapy partial breast irradiation DCIS VMAT'),
 ('NCT07106632','OPTIMA Young','Using a tumour test to guide chemotherapy decisions',
  'Hobart recruitment unconfirmed','The Hobart team confirmed participation. The study is recruiting internationally, but the registry does not list an Australian site. Ask whether Hobart is accepting new patients.',
  'Researchers compare standard care with using a test on tumour tissue to help decide whether to add chemotherapy to hormone therapy. Participants also complete quality-of-life questionnaires.',
  'Premenopausal women aged 35 or older with hormone receptor-positive, HER2-negative invasive breast cancer. The study has a 12-week window after surgery. Other criteria apply.',
  'Is Hobart accepting patients, and am I still within the time window after surgery?', 'hormone therapy genomic test chemotherapy Prosigna')]
def publish(root,pages,known):
    import shutil
    shutil.copytree("facilities",root/"facilities",dirs_exist_ok=True)
    rows=[]
    template=next((root/'studies').glob('nct*/index.html')).read_text()
    for id,name,title,status,note,what,who,ask,terms in records:
        if id in known: continue
        path='/studies/'+id.lower()+'/'
        heading=name+' · '+title
        full=heading+' | Eva'
        desc=f'{name} at Icon Cancer Centre Hobart. {status}. See who the trial is for and how to ask about places.'
        url='https://evahealth.com.au'+path
        graph={'@context':'https://schema.org','@type':'MedicalWebPage','name':heading,'description':desc,'url':url,'mainEntity':{'@type':'MedicalStudy','identifier':id,'name':name}}
        meta=f'<title>{full}</title><meta name="description" content="{desc}"><link rel="canonical" href="{url}"><meta property="og:title" content="{full}"><meta property="og:url" content="{url}"><script type="application/ld+json">{json.dumps(graph)}</script>'
        phone='tel:0362402600'
        source='<a href="https://iconcancercentre.com.au/research/find-a-trial/puma/">Icon’s PUMA listing ↗</a> · Verified with the site · 26 December 2026' if name=='PUMA' else 'Verified with the site · 26 December 2026'
        body=f"""<main><a href="{site}">← Icon Cancer Centre Hobart</a><h1>{heading}</h1>
        <div class="studyLabel">{status}</div><p>{note}</p>
        <div class="studyLinks"><a class="cta" href="{phone}">Call Icon Hobart · 03 6240 2600</a></div>
        <p class="recordNote">Ask reception for the research team and mention {name}.</p>
        <h2>What’s involved?</h2><p>{what}</p>
        <aside class="audience"><h2>Who is it for?</h2><p>{who}</p><small>Only the study team can confirm whether you can join.</small></aside>
        <h2>What to ask</h2><p>“{ask}”</p><p>Discuss the study with your oncologist.</p>
        <p class="recordNote">{id} · Checked 26 December 2026<br>{source}</p>
        <a href="/studies/tas/">See more studies in Tasmania →</a></main>"""
        html=re.sub(r'<title>.*?</script>',lambda m:meta,template,count=1,flags=re.S)
        html=re.sub(r'<main>.*?</main>',lambda m:body,html,count=1,flags=re.S)
        assert not set(re.findall(r'NCT[0-9]{8}',html.upper()))-{id}
        dest=root/path.strip('/')
        dest.mkdir(exist_ok=True)
        (dest/'index.html').write_text(html)
        pages[path]=full
        rows.append(dict(id=id,name=name,title=title,status=status,path=path,terms=terms))
    if not rows:return
    cards=''.join('<article><h3><a href="{path}">{name} · {title}</a></h3><p>{status}</p></article>'.format(**r) for r in rows)
    section=f'<section class="wrap" id="hobart-updates"><h2>From Icon Cancer Centre Hobart</h2><div class="grid">{cards}</div><small>Checked 26 December 2026 · Ask the team about current places.</small></section>'
    for route in ['studies','studies/tas',site.strip('/'),'cities/hobart']:
        file=root/route/'index.html'
        html=file.read_text()
        anchor='</h1>' if route.startswith('studies') else '</main>'
        assert anchor in html
        file.write_text(html.replace(anchor,anchor+section if anchor=='</h1>' else section+anchor,1))
    from pathlib import Path
    script=Path("hobart-search.js").read_text()
    for name in ['index','finder','trials','trial']:
        file=root/(name+'.html')
        file.write_text(file.read_text().replace('</head>','<script>'+script.replace('/*records*/[]',json.dumps(rows,ensure_ascii=False))+'</script></head>',1))
    for route in ['studies','studies/tas',site.strip('/'),'cities/hobart',*[r['path'].strip('/') for r in rows],'index.html','finder.html','trial.html','trials.html']:
        file=root/route if route.endswith('.html') else root/route/'index.html'
        file.write_text(file.read_text().replace('</body>','<script defer src="/facilities/live.js"></script></body>',1))
