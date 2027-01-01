import json
from pathlib import Path
from datetime import date
from html import escape as esc

def publish(page,write,states,rows,stamp):
    slugs=['breast-screening','breast-cancer-statistics','trial-access']
    names=['Find free breast screening','Compare breast cancer rates by age','Explore trial access by state']
    stats=json.loads(Path('incidence.json').read_text())
    anz=json.loads(Path('anzctr.json').read_text())
    updated=[json.loads(Path('screening-map/sites.json').read_text())['asOf'],stats['updated'],max(stamp,anz['asOf'])]
    style="""<style>
    main .au{max-width:790px;margin:auto}
    .au .panel{background:#f9e7e6;border-radius:22px;padding:clamp(16px,4vw,32px);margin:24px 0}
    .au label{display:block;font-weight:600;margin:10px 0}
    .au select,.au .cta{display:block;color:inherit;font:inherit;border:1px solid #aa818d;border-radius:12px;padding:13px;background:white;width:100%;margin:6px 0;min-height:48px}
    .au .cta{background:#66234a;color:white;text-decoration:none;text-align:center;width:fit-content;padding:12px 21px}
    .au output{display:block;font-size:1.2em;margin:16px 0}
    .au table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:clamp(14px,3vw,17px)}
    .au td[hidden]{display:none!important}
    .au td,.au th{padding:10px 4px;text-align:right;border-bottom:1px solid #eadcdf}
    .au th:first-child{text-align:left}
    .au i{display:block;background:#a23e62;height:6px;border-radius:6px;margin:6px 0 0 auto}
    .au details,.au .line{display:block;border-bottom:1px solid #eadcdf;padding:14px 0}
    .au summary{cursor:pointer;font-weight:600}
    .au .focus{background:#fae9e6}
    </style>"""
    def emit(i,title,h,desc,body,script,source):
        path='/tools/'+slugs[i]+'/'
        links=''.join(f'<a class="line" href="/tools/{s}/">{names[j]} →</a>' for j,s in enumerate(slugs) if j!=i)
        if i==1:
            body=body.replace('<div class="panel">','<eva-explorer single="6"></eva-explorer><script defer src="/explore.js"></script><div class="panel">',1)
        if i==2:
            body=body.replace('<h2>All studies by location</h2>','<eva-explorer single="7"></eva-explorer><script defer src="/explore.js"></script><details><summary>View full table and site counts</summary>').replace('</tbody></table>','</tbody></table></details>')
        day=date.fromisoformat(updated[i])
        def time_tag(value):
            value=date.fromisoformat(value)
            return f'<time datetime="{value}">{value.strftime("%d %B %Y").lstrip("0")}</time>'
        if i==2:
            body=f'<p style="font-size:16px;color:#70445a"><span>ClinicalTrials.gov snapshot</span> {time_tag(stamp)} · <span>ANZCTR export</span> {time_tag(anz["asOf"])}</p>'+body
        else:
            body=f'<p style="font-size:16px;color:#70445a">Last updated {time_tag(updated[i])}</p>'+body
        page(path,title+' | Eva Health',desc,h,style+'<div class="au">'+body+'<h2>Sources and method</h2>'+source+'<h2>More Australian tools</h2>'+links+'</div><script>(()=>{const q=s=>document.querySelector(".au "+s);'+script+'})()</script>',{'dateModified':updated[i],'mainEntity':{'@type':'WebApplication','name':h,'applicationCategory':'HealthApplication','operatingSystem':'Any','isAccessibleForFree':True}})
    base='https://www.health.gov.au/our-work/breastscreen-australia-program/having-a-breast-screen/'
    services=dict(NSW='book.breastscreen.nsw.gov.au/',VIC='bookings.breastscreen.org.au/',QLD='www.breastscreen.qld.gov.au/make-an-appointment',WA='www.breastscreen.health.wa.gov.au/Breast-screening/Making-an-appointment/Book-Online',SA='bookings.breastscreen.sa.gov.au/',ACT='www.canberrahealthservices.act.gov.au/services-and-clinics/services/breastscreen-act',NT='nt.gov.au/wellbeing/cancer-services/breastscreennt',TAS=None)
    from screening import finder
    body,script=finder(states,services)
    emit(0,'Breast screening near me | Clinics and mobile vans','Find free breast screening',
        'Enter an Australian postcode to compare nearby BreastScreen clinics and mobile screening stops by distance and find official booking links.',
        body,script,
        f'<p>Distances are estimates from postcode centres, not driving distances. The blue dot shows your search area. Round pins show clinics and square pins show mobile stops. Locality estimates are used for WA, ACT, NT and Tasmania. Listings include seasonal stops and do not confirm current availability.</p><p>Location directories · <a href="https://www.breastscreen.nsw.gov.au/screening-location/">NSW</a> · <a href="https://www.breastscreen.org.au/locations">VIC</a> · <a href="https://www.breastscreen.qld.gov.au/find-a-location">QLD</a> · <a href="https://www.breastscreen.sa.gov.au/our-locations">SA</a> · <a href="https://www.breastscreen.health.wa.gov.au/Waiting-times">WA</a> · <a href="https://{services["ACT"]}">ACT</a> · <a href="https://nt.gov.au/wellbeing/remote-health/breastscreen-bus">NT bus</a> · <a href="https://www.health.gov.au/contacts/breastscreen-tasmania">TAS</a>.</p><p>Postcode centres derived from <a href="https://www.geonames.org/">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>). Map © Commonwealth of Australia (<a href="https://services.ga.gov.au/gis/rest/services/Topographic_Base_Map/MapServer/">Geoscience Australia</a>) 2016, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p><p>Australian Government · <a href="{base}who-should-have-a-breast-screen">Screening guidelines</a> and <a href="{base}book-your-free-breastscreen-mammogram-appointment">national contact directory</a>. The service confirms eligibility and appointment times.</p>')
    actual,forecast=stats['Actual'],stats['Projections']
    year,projected=stats['observed'],stats['projected']
    ages=list(actual['ages'])
    opts=''.join(f'<option>{a.replace("-","–")}</option>' for a in ages)
    table='<table><thead><tr><th>Age</th><th>Cases</th><th>Per 100,000 women</th></tr></thead><tbody>'
    csv='age_years,year,type,new_cases,per_100000_women,source_url\n'
    maximum=max(r for d in (actual,forecast) for c,r in d['ages'].values())
    for a in ages:
        table+=f'<tr><th>{a.replace("-","–")}</th>'
        for k,y,d in [('Observed',year,actual),('Projected',projected,forecast)]:
            c,r=d['ages'][a]
            hide=' hidden' if k=='Projected' else ''
            table+=f'<td{hide}>{c:,}</td><td{hide}>{r:.1f}<i style="width:{100*r/maximum:.2f}%"></i></td>'
            csv+=f'{a},{y},{k},{c},{r},{stats["source"]}\n'
        table+='</tr>'
    write('/tools/'+slugs[1]+'/incidence.csv',csv)
    emit(1,'Breast cancer statistics by age in Australia','Breast cancer rates by age in Australia',
        f'Compare {year} recorded cases with {projected} projections for Australian women by age. Explore invasive breast cancer rates per 100,000 and download the data.',
        f"""<p>Australia recorded <strong>{actual['total']:,} new cases</strong> of invasive breast cancer in women in {year}. AIHW projects <strong>{forecast['total']:,} cases for {projected}</strong>. The projection is an estimate.</p>
        <div class="panel"><label>Data year<select id="series"><option>{year} · Observed</option><option>{projected} · Projected</option></select></label>
        <label>Compare ages<select id="first">{opts}</select></label><label>With ages<select id="second">{opts}</select></label><output aria-live="polite"></output></div>
        <h2 id="caption">{year} · Observed cases</h2>{table}</tbody></table><a class="cta" download href="incidence.csv">Download both years (CSV)</a>
        <h2>Why are recorded figures older?</h2><p>National registry records take time to compile and validate. AIHW uses projections for more recent years. The bars show new cases per 100,000 women in each age group over one year. They can’t predict your individual risk.</p>""",
        """const a=q('#first'),b=q('#second'),series=q('#series'),rows=[...document.querySelectorAll('.au tbody tr')];a.selectedIndex=8;b.selectedIndex=14;
        function compare(){let x=rows[a.selectedIndex],y=rows[b.selectedIndex],p=series.selectedIndex;
        q('#caption').textContent=series.value+' cases';
        rows.forEach(t=>{t.classList.toggle('focus',t===x||t===y);[...t.cells].forEach((c,i)=>{c.hidden=i>0&&Number(i>2)!==p})});
        const rate=t=>t.cells[2+2*p].textContent;
        q('output').textContent=x===y?'Choose two different groups.':series.value+' · '+rate(x)+' cases per 100,000 at '+a.value+' versus '+rate(y)+' at '+b.value+'. Absolute difference: '+Math.abs(rate(x)-rate(y)).toFixed(1)+' per 100,000.'}
        a.onchange=b.onchange=series.onchange=compare;compare();""",
        f'<p>Australian Institute of Health and Welfare, <a href="https://www.aihw.gov.au/reports/cancer/cancer-data-in-australia/data">Cancer data in Australia</a>, <a href="{esc(stats["source"])}">Book 1a, Table S1a.1 (Excel)</a>. Female breast cancer (C50), age-specific rates. Observed data through {year}.</p>')
    groups={k:{} for k in states}
    titles={}
    for study in rows+anz['studies']:
        sid=study['id']
        assert sid not in titles
        titles[sid]=esc(study['name'])
        for loc in study.get('locations',study.get('sites',[])):
            if loc['state'] in groups and not loc.get('stateConflict'):
                paths=groups[loc['state']].setdefault(sid,set())
                if loc.get('hospital'):paths.add(loc['hospital'])
    total=len(set().union(*groups.values()))
    csv='snapshot,state,study_id,hospital_page,coverage\n'
    summary='<table><thead><tr><th>Region</th><th>Studies</th><th>Site pages</th></tr></thead><tbody>'
    lists=''
    for k,studies in groups.items():
        n=len(studies)
        sites=len(set().union(*studies.values()))
        summary+=f'<tr><th><a href="#list{k}">{k}</a></th><td>{n}<i style="width:{100*n/max(1,total):.1f}%"></i></td><td>{sites}</td></tr>'
        lists+=f'<details id="list{k}"><summary>{states[k]} ({n})</summary>'
        for sid,paths in sorted(studies.items()):
            link='/trial.html?id='+sid if sid.startswith('ACTRN') else '/studies/'+sid.lower()+'/'
            label='' if paths else ' · State only'
            lists+=f'<a class="line" href="{link}">{titles[sid]} · {sid}{label}</a>'
            snapshot=anz['asOf'] if sid.startswith('ACTRN') else stamp
            if not paths:csv+=f'{snapshot},{k},{sid},,state only\n'
            for path in sorted(paths):
                csv+=f'{snapshot},{k},{sid},https://evahealth.com.au{path},linked facility\n'
        if not n:
            lists+='<p>No listed studies in this snapshot. There may be other local studies. <a href="/studies/">Explore national options</a>.</p>'
        lists+='</details>'
    write('/tools/'+slugs[2]+'/sites.csv',csv)
    emit(2,'Australian breast cancer trials by state','Breast cancer trials by state',
        'Compare Australian breast cancer studies by state and territory. Explore study lists, check hospital locations and download the underlying site data.',
        f"""<p>{total} studies list an Australian state or territory. ‘State only’ means Eva has no linked hospital for that study in that region. Ask the study team about places before travelling.</p>
        <div class="panel"><label>Find a study by title or registry ID<input type="search" style="display:block;width:100%;font:inherit;border:1px solid #aa818d;border-radius:12px;padding:12px;margin-top:8px" placeholder="Try surgery or HER2"></label><output aria-live="polite"></output></div>
        <h2>All studies by location</h2>{summary}</tbody></table><p>Select a region to see its studies. The table always shows the full snapshot.</p>{lists}
        <a class="cta" href="sites.csv" download>Download trial data (CSV)</a>""",
        """const lists=[...document.querySelectorAll('.au details[id]')],input=q('input');
        function filter(){const term=input.value.trim().toLowerCase(),ids=new Set();
        lists.forEach(d=>{let n=0;d.querySelectorAll('a.line').forEach(a=>{a.hidden=!a.textContent.toLowerCase().includes(term);a.style.display=a.hidden?'none':'block';if(!a.hidden){ids.add(a.href);n++}});
        d.open=!!term&&!!n;d.querySelector('summary').textContent=d.querySelector('summary').textContent.split(' (')[0]+' ('+n+')'});
        q('output').textContent=term?(ids.size?ids.size+' distinct studies listed below.':'No title or ID matches. Try a shorter term or clear the search.'):'';
        } input.oninput=filter;
        function show(d){input.value='';filter();d.open=true;d.scrollIntoView()}
        document.querySelectorAll('.au th a').forEach(a=>a.onclick=()=>show(q(a.hash)));
        lists.forEach(d=>{if('#'+d.id===location.hash)show(d)});""",
        f'<p><strong>Where the numbers come from</strong></p><p><a href="/studies.json">ClinicalTrials.gov via Eva</a> ({stamp}, {len(rows)} studies) and <a href="/anzctr/">ANZCTR</a> ({anz["asOf"]}, {len(anz["studies"])} additional studies after matching registrations).</p><p>We count each trial ID once per region and once across Australia. We count each linked centre once and leave out locations with no known state or territory.</p><p>Zero means we found no matching records. Ask the centre if it’s recruiting and whether you could take part.</p>')
