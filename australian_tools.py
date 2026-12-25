from html import escape as esc

def publish(page,write,states,rows,stamp):
    slugs=['breast-screening','breast-cancer-statistics','trial-access']
    names=['Find free breast screening','Compare breast cancer rates by age','Explore trial access by state']
    style="""<style>
    main .au{max-width:790px;margin:auto}
    .au .panel{background:#f9e7e6;border-radius:22px;padding:clamp(16px,4vw,32px);margin:24px 0}
    .au label{display:block;font-weight:600;margin:10px 0}
    .au select,.au .cta{display:block;color:inherit;font:inherit;border:1px solid #aa818d;border-radius:12px;padding:13px;background:white;width:100%;margin:6px 0;min-height:48px}
    .au .cta{background:#66234a;color:white;text-decoration:none;text-align:center;width:fit-content;padding:12px 21px}
    .au output{display:block;font-size:1.2em;margin:16px 0}
    .au table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:clamp(14px,3vw,17px)}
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
        page(path,title+' | Eva Health',desc,h,style+'<div class="au">'+body+'<h2>Sources and method</h2>'+source+'<h2>More Australian tools</h2>'+links+'</div><script>(()=>{const q=s=>document.querySelector(".au "+s);'+script+'})()</script>',{'mainEntity':{'@type':'WebApplication','name':h,'applicationCategory':'HealthApplication','operatingSystem':'Any','isAccessibleForFree':True}})
    base='https://www.health.gov.au/our-work/breastscreen-australia-program/having-a-breast-screen/'
    services=dict(NSW='book.breastscreen.nsw.gov.au/',VIC='bookings.breastscreen.org.au/',QLD='www.breastscreen.qld.gov.au/make-an-appointment',WA='www.breastscreen.health.wa.gov.au/Breast-screening/Making-an-appointment/Book-Online',SA='bookings.breastscreen.sa.gov.au/',ACT='www.canberrahealthservices.act.gov.au/services-and-clinics/services/breastscreen-act',NT='nt.gov.au/wellbeing/cancer-services/breastscreennt',TAS='www.health.gov.au/our-work/breastscreen-australia-program/having-a-breast-screen/book-your-free-breastscreen-mammogram-appointment#breastscreen-tasmania')
    options=''.join(f'<option value="{k}">{v}</option>' for k,v in states.items())
    contacts=''
    for k,v in states.items():
        phone={'NT':'08 8922 6448','ACT':'02 6205 4444'}.get(k,'13 20 50')
        contacts+=f'<div class="line" id="service{k}"><a href="https://{services[k]}">BreastScreen {v}</a> · <a href="tel:{phone.replace(" ","")}">{phone}</a></div>'
    emit(0,'Free mammograms in Australia by age and state','When can I get a free mammogram?',
        'Check BreastScreen Australia age guidelines for routine mammograms and find booking contacts for every Australian state and territory.',
        f"""<p><strong>Found a lump or noticed a new breast change?</strong> See your GP promptly, even after a recent normal screen. Don’t wait for routine screening.</p>
        <div class="panel"><label>Age group<select id="age"><option>Choose age</option><option>Under 40</option><option>40–49</option><option>50–74</option><option>75 or older</option></select></label>
        <label>State or territory<select id="region"><option value="">Choose location</option>{options}</select></label>
        <output aria-live="polite"></output><div id="contact"></div></div>
        <h2>Who gets an invitation?</h2><p>BreastScreen Australia invites women aged 50–74 every two years. Women aged 40–49 and 75 or older without symptoms can also request a free screen. If you’ve had breast cancer or have a high inherited risk, ask your care team about your own follow-up plan.</p>
        <h2>BreastScreen booking contacts</h2>{contacts}""",
        """function refresh(){
        const a=q('#age').selectedIndex,r=q('#region').value;
        q('output').textContent=['Choose your age for routine screening guidance.','Routine BreastScreen starts at 40. Ask your GP about any concerns or family history.','Women without symptoms can request a free mammogram from age 40 without waiting for an invitation.','Women without symptoms are invited every two years. You can book directly if your invitation hasn’t arrived.','Women without symptoms can still request a free mammogram. Discuss continuing screening with your GP.'][a];
        q('#contact').innerHTML=r&&a!==1?q('#service'+r).innerHTML:'';
        }q('#age').onchange=q('#region').onchange=refresh;refresh();""",
        f'<p>Australian Government · <a href="{base}who-should-have-a-breast-screen">Screening guidelines</a> and <a href="{base}book-your-free-breastscreen-mammogram-appointment">national contact directory</a>. The service confirms eligibility and appointment times.</p>')
    ages=['40–44','45–49','50–54','55–59','60–64','65–69','70–74','75–79','80–84','85+']
    counts=[1085,1699,2119,2033,2392,2468,2528,1396,1139,1024]
    rates=[129.4,204.1,259.2,258.0,317.2,372.4,427.0,332.9,385.5,314.7]
    opts=''.join(f'<option>{a}</option>' for a in ages)
    table='<table><thead><tr><th>Age</th><th>Cases</th><th>Per 100,000 women</th></tr></thead><tbody>'
    csv='age_years,new_cases_2021,per_100000_women_2021,source\n'
    for a,c,r in zip(ages,counts,rates):
        table+=f'<tr><th>{a}</th><td>{c:,}</td><td>{r:.1f}<i style="width:{100*r/max(rates):.2f}%"></i></td></tr>'
        csv+=f'{a.replace("–","-")},{c},{r},AIHW BreastScreen Australia monitoring report 2025 A7.1\n'
    write('/tools/'+slugs[1]+'/incidence.csv',csv)
    emit(1,'Breast cancer statistics by age in Australia','Breast cancer rates by age in Australia',
        'Compare Australian invasive breast cancer diagnoses and rates per 100,000 women across ten age groups from 40 to 85+. Download the AIHW figures as CSV.',
        f"""<p>In 2021, Australian women had 18,853 new cases of invasive breast cancer across all ages. Among the groups below, the highest rate was at ages 70–74.</p>
        <div class="panel"><label>Compare ages<select id="first">{opts}</select></label><label>With ages<select id="second">{opts}</select></label><output aria-live="polite"></output></div>
        <h2>New cases in 2021</h2>{table}</tbody></table><a class="cta" download href="incidence.csv">Download age data (CSV)</a>
        <h2>How do I read the rate?</h2><p>Age groups differ in size. The bars show new cases for every 100,000 women in each group over one year. These population figures can’t predict your individual risk.</p>""",
        """const a=q('#first'),b=q('#second'),rows=[...document.querySelectorAll('.au tbody tr')];b.selectedIndex=6;
        function compare(){let x=rows[a.selectedIndex],y=rows[b.selectedIndex];
        rows.forEach(t=>t.classList.toggle('focus',t===x||t===y));
        const rate=t=>t.cells[2].textContent;
        q('output').textContent=x===y?'Choose two different groups.':rate(x)+' cases per 100,000 at '+a.value+' versus '+rate(y)+' at '+b.value+'. Absolute difference: '+Math.abs(rate(x)-rate(y)).toFixed(1)+' per 100,000.'}
        a.onchange=b.onchange=compare;compare();""",
        '<p>Australian Institute of Health and Welfare, <a href="https://www.aihw.gov.au/getmedia/24fb0319-2c95-4d6e-92d2-c9d87ead0e34/breastscreen-australia-monitoring-report-2025.pdf#page=84">BreastScreen Australia monitoring report 2025, Table A7.1</a>. Historical 2021 incidence, crude rates. The comparison covers women 40 and older. The national total includes younger women.</p>')
    groups={k:{} for k in states}
    for study in rows:
        for loc in study['locations']:
            if loc.get('hospital') and loc['state'] in groups:
                groups[loc['state']].setdefault(study['id'],set()).add(loc['hospital'])
    total=len(set().union(*groups.values()))
    titles={s['id']:esc(s['name']) for s in rows}
    csv='snapshot,state,study_id,hospital_page\n'
    summary='<table><thead><tr><th>Region</th><th>Studies</th><th>Site pages</th></tr></thead><tbody>'
    lists=''
    for k,studies in groups.items():
        n=len(studies)
        sites=len(set().union(*studies.values()))
        summary+=f'<tr><th><a href="#list{k}">{k}</a></th><td>{n}<i style="width:{100*n/max(1,total):.1f}%"></i></td><td>{sites}</td></tr>'
        lists+=f'<details id="list{k}"><summary>{states[k]} ({n})</summary>'
        for sid,paths in sorted(studies.items()):
            lists+=f'<a class="line" href="/studies/{sid.lower()}/">{titles[sid]} · {sid}</a>'
            for path in sorted(paths):
                csv+=f'{stamp},{k},{sid},https://evahealth.com.au{path}\n'
        if not n:
            lists+='<p>No linked sites in this snapshot. There may be other local studies. <a href="/studies/">Explore national options</a>.</p>'
        lists+='</details>'
    write('/tools/'+slugs[2]+'/sites.csv',csv)
    emit(2,'Australian breast cancer trials by state','Breast cancer trials by state',
        'Compare Australian breast cancer studies by state and territory. Explore study lists, check hospital locations and download the underlying site data.',
        f"""<p>On {stamp}, {total} of Eva’s {len(rows)} Australian studies had at least one linked hospital or research site. Ask the study team about places before travelling.</p>
        <div class="panel"><label>Find a study by title or registry ID<input type="search" style="display:block;width:100%;font:inherit;border:1px solid #aa818d;border-radius:12px;padding:12px;margin-top:8px" placeholder="Try surgery or HER2"></label><output aria-live="polite"></output></div>
        <h2>All studies by location</h2>{summary}</tbody></table><p>Select a region to see its studies. The table always shows the full snapshot.</p>{lists}
        <a class="cta" href="sites.csv" download>Download site data (CSV)</a>""",
        """const lists=[...document.querySelectorAll('.au details')],input=q('input');
        function filter(){const term=input.value.trim().toLowerCase(),ids=new Set();
        lists.forEach(d=>{let n=0;d.querySelectorAll('a.line').forEach(a=>{a.hidden=!a.textContent.toLowerCase().includes(term);a.style.display=a.hidden?'none':'block';if(!a.hidden){ids.add(a.href);n++}});
        d.open=!!term&&!!n;d.querySelector('summary').textContent=d.querySelector('summary').textContent.split(' (')[0]+' ('+n+')'});
        q('output').textContent=term?(ids.size?ids.size+' distinct studies listed below.':'No title or ID matches. Try a shorter term or clear the search.'):'';
        } input.oninput=filter;
        function show(d){input.value='';filter();d.open=true;d.scrollIntoView()}
        document.querySelectorAll('.au th a').forEach(a=>a.onclick=()=>show(q(a.hash)));
        lists.forEach(d=>{if('#'+d.id===location.hash)show(d)});""",
        f'<p>Eva Health, Australian breast cancer trial access snapshot, {stamp}. Based on the <a href="/studies.json">public study directory</a>. Each registry ID counts once per region and once nationally. Site counts use distinct linked facility pages. Unlinked locations are excluded. A zero means a gap in this dataset. Listings don’t confirm local recruitment or eligibility.</p>')
