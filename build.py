import json,re,subprocess,sys,html,shutil,os
from pathlib import Path
from datetime import date
os.chdir(Path(__file__).parent)
base='https://evahealth.com.au'
root=Path('public')
if root.exists():sys.exit('Build in a clean folder without a public directory.')
subprocess.run([sys.executable,'build_finder.py','--bundle-only'],check=True)
data=json.loads(subprocess.check_output(['node','prepare.cjs']))
rows=data['studies']
assert rows and len({s['id'] for s in rows})==len(rows)
stamp=data['asOf']
pretty=date.fromisoformat(stamp).strftime('%d %B %Y')
root.mkdir()
subprocess.run(['node','audit-sites.cjs'],check=True)
for asset in ['freshness.js','site-resolution.js','verification.js','verification.html','site-audit.json']:shutil.copy(asset,root)
for f in 'home-sections.css favicon.png favicon.svg apple-touch-icon.png directory.css au.json contacts.json review.json eva-rooftop.webp fraunces.ttf pdf-tools.js appointment.js interface.css illustrations.js eva-sunlight.webp report-guide.js team.html finder.html trials.html saved.html recommended.html profile.html quiz.html trial.html'.split():shutil.copy(f,root)
shutil.copytree('hospitals',root/'hospitals')
shutil.copytree('screening-map',root/'screening-map')
e=html.escape
shutil.copytree('hospital-images',root/'hospital-images')
shutil.copy('planner.css',root)
for asset in ['pathology.css','pathology.js']:shutil.copy(asset,root)
shutil.copy('planner.js',root)
shutil.copytree('institutions',root/'institutions')
shutil.copytree('fast',root/'fast')
shutil.copy('finder-app.js',root)
shutil.copy('next-steps.js',root)
pages={}
def write(path,body):
 p=root/path.lstrip('/')
 p.parent.mkdir(exist_ok=True,parents=True)
 p.write_text(body)
def url(s):return '/studies/'+s['id'].lower()+'/'
def head(path,title,desc,schema):
 pages[path]=title
 graph={'@context':'https://schema.org','@type':'WebPage','name':title,'description':desc,'url':base+path,'inLanguage':'en-AU',**schema}
 js=json.dumps(graph,ensure_ascii=False).replace('<',r'\u003c')
 return f'''<title>{e(title)}</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{base+path}"><meta property="og:url" content="{base+path}"><meta property="og:type" content="website"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{base}/eva-rooftop.webp"><link rel="alternate" type="application/json" href="/studies.json" title="Australian study directory"><script type="application/ld+json">{js}</script>'''
def page(path,title,desc,h,body,schema={}):
 write(path+'index.html',f'''<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><link rel="icon" sizes="32x32" href="/favicon.png"><link rel="icon" type="image/svg+xml" sizes="any" href="/favicon.svg"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer">{head(path,title,desc,schema)}<link rel="stylesheet" href="/directory.css"></head><body><header><a href="/"><span>✿</span> eva</a><a href="/studies/">All studies</a><a href="/guide/">Patient guide</a></header><main><h1>{e(h)}</h1>{body}</main><footer><a href="/">Find nearby trials</a><a href="/sources/">Sources and matching</a><a href="/studies/">Study directory</a></footer></body></html>''')
states={'NSW':'New South Wales','VIC':'Victoria','QLD':'Queensland','WA':'Western Australia','SA':'South Australia','TAS':'Tasmania','ACT':'Australian Capital Territory','NT':'Northern Territory'}
all_states=states
states={k:v for k,v in states.items() if any(l['state']==k for s in rows for l in s['locations'])}
def stateurl(k):return '/studies/'+k.lower()+'/'
nav='<nav>'+''.join(f'<a href="{stateurl(k)}">{v}</a>' for k,v in states.items())+'</nav>'
notice=f'<p class="recordNote">Recruiting in Australia as of {pretty} · ClinicalTrials.gov. Confirm places before travelling.</p>'
def collection(path,name,desc,selected,region=None):
 listing=[]
 body=f'<p>{e(desc)}</p><a class="cta" href="/">Search by postcode →</a>'+notice
 if region:
  locations={'VIC':['Melbourne','Geelong','Ballarat','Bendigo','Shepparton','Traralgon'],'NSW':['Sydney','Newcastle','Wollongong','Albury','Orange'],'QLD':['Brisbane','Gold Coast','Townsville','Cairns'],'SA':['Adelaide'],'WA':['Perth','Mandurah'],'TAS':['Hobart','Launceston']}.get(region,[])
  areas=[c for c in locations if any(l['city']==c and l['state']==region for s in selected for l in s['locations'])]
  local=', '.join(areas[:3])
  name+=f' ({region})'
  desc=f'Compare {len(selected)} breast cancer studies in {states[region]} ({region})'+(f', including {local}' if local else '')+'. See local sites and check who to contact.'
  body=f'<p>As of <time datetime="{stamp}">{pretty}</time>, Eva lists <strong>{len(selected)} breast cancer studies with sites in {states[region]}</strong> from ClinicalTrials.gov. Each study counts once, even if it has multiple sites.</p>'
  body+='<p>Recruitment can vary by hospital. Ask the study team about local openings and eligibility before travelling. <a href="/sources/">How Eva checks studies</a></p>'
  if areas:
   body+='<nav aria-label="Local trials">'+''.join(f'<a href="/cities/{c.lower().replace(" ","-")}/">{c}</a>' for c in areas)+'</nav>'
  body+='<a class="cta" href="/quiz.html">Find trials near me →</a>'
 if path=='/treatments/':
  count=len({l['hospital'] for s in selected for l in s['locations'] if l.get('hospital')})
  body+=f'<h2>Where can I find a breast cancer treatment trial?</h2><p>Eva lists {len(selected)} treatment studies across {count} linked Australian centres in this registry snapshot. <a href="/cities/">Choose your city</a> to find a centre, then ask which treatment groups are open there. Bring the study ID and your treatment history to your next appointment.</p><p><a href="/questions/referral/">Do I need a referral?</a> · <a href="/tools/appointment-questions/">Prepare questions</a></p>'
 if path=='/studies/': body+='<p><a href="/anzctr/">Browse all ANZCTR studies and past registrations →</a></p>'
 if not region:body+='<nav><a href=/treatments/>New treatments</a><a href=/research/>General research</a></nav><h2>Browse by state</h2>'+nav
 else:body+='<p><a href="/studies/">All Australian studies</a> · <a href="/anzctr/">Search ANZCTR separately</a></p>'
 for group in ['New treatments','General research']:
  studies=sorted((s for s in selected if s['category']==group),key=lambda s:s['name'])
  if not studies:continue
  body+=f'<h2>{group} ({len(studies)})</h2><div class="grid">'
  for s in studies:
   places=', '.join(sorted({l['city'] if region else l['state'] for l in s['locations'] if not region or l['state']==region}))
   body+=f'<article><h3><a href="{url(s)}">{e(s["name"])}</a></h3><small>{e(places)} · {s["id"]}</small>{e(s["who"])}</article>'
   listing.append({'@type':'ListItem','position':len(listing)+1,'url':base+url(s),'name':s['name']})
  body+='</div>'
 page(path,name+' | Eva',desc,name,body,{'@type':'CollectionPage','dateModified':stamp,'spatialCoverage':{'@type':'Place','name':states.get(region,'Australia')},'mainEntity':{'@type':'ItemList','numberOfItems':len(listing),'itemListElement':listing}})
for asset in ['anzctr.json','anzctr-catalogue.json']:shutil.copy(asset,root)
anz_data=json.loads(Path('anzctr.json').read_text())
anz_links=[]
for record in anz_data['studies']:
 n=record['id']
 assert re.fullmatch(r'ACTRN[0-9]+',n)
 path=url(record)
 assert path not in pages
 name=record.get('name') or record['title']
 overview=record.get('overview') or record['title']
 regions=', '.join(sorted({x['state'] for x in record['sites'] if x.get('state') and not x.get('stateConflict')}))
 body=f'<p><a href="/anzctr/">ANZCTR studies</a> · {n}</p><p>{e(overview)}</p>'
 for field,label in [('inclusion','Who might take part?'),('exclusion','What might rule someone out?')]:
  if record.get(field):body+=f'<h2>{label}</h2><p>{e(record[field])}</p>'
 body+='<h2>Study details</h2>'
 for label,value in [('Registered title',record['title']),('Sponsor',record.get('sponsor')),('Australian locations',regions),('Registry data as of',anz_data['asOf'])]:
  if value:body+=f'<p><strong>{label}</strong> · {e(value)}</p>'
 if record.get('locationEvidence'):
  body+='<p>ANZCTR registration date · '+e(record['registered'])+' · Last registry update · '+e(record['registryUpdated'])+'</p>'
  body+='<p>Named hospitals have a state discrepancy in the registry. Check the official registration before travelling. No hospital has confirmed recruitment with Eva for this record.</p>'
 body+=f'<p>Discuss this study with your oncologist. The study team can confirm eligibility and whether a local site is accepting participants.</p><div class="studyLinks"><a class="cta" href="/trial.html?id={n}">View study and check eligibility →</a><a href="https://www.anzctr.org.au/Trial/Registration/TrialReview.aspx?ACTRN={n}">Registry record</a></div>'
 page(path,name+' | '+n+' | Eva',overview,name,body)
 anz_links.append(f'<li><a href="{path}">{e(name)}</a></li>')
# Previously published ACTRN summaries that are now on review hold must not
# keep promising an active finder record at their old indexed address.
known_anz={k for k in json.loads(Path('translations/briefs.json').read_text()) if k.startswith('ACTRN')}
for record in json.loads(Path('anzctr-catalogue.json').read_text())['studies']:
 n=record['id']
 if n not in known_anz or record.get('current') or url(record) in pages:continue
 path=url(record)
 body=f'<p>{n} · The ANZCTR record is retained in Eva’s catalogue for review. The study is not in the current finder. This does not establish that recruitment has closed.</p><p>Registry status: {e(record["status"])}. Ask the study team about current availability before travelling.</p><p><a href="/anzctr/">Browse the ANZCTR catalogue</a> · <a href="https://www.anzctr.org.au/Trial/Registration/TrialReview.aspx?ACTRN={n}">Official registration</a></p>'
 page(path,n+' – registry review | Eva','Study retained for registry review; current local availability is not established.',record['title'],body)
 file=root/(path.lstrip('/')+'index.html')
 file.write_text(file.read_text().replace('</head>','<meta name="robots" content="noindex,follow"></head>',1))
 pages.pop(path)
anz_list='<details><summary>Current study summaries</summary><ul>'+''.join(anz_links)+'</ul></details>' if anz_links else ''
page('/anzctr/','Australian breast cancer studies on ANZCTR | Eva','Search Australian breast cancer research by registry status, trial ID, state and sponsor.','ANZCTR breast cancer studies',anz_list+Path('anzctr.inc').read_text(),{'@type':'CollectionPage'})
collection('/studies/', 'Breast cancer clinical trials in Australia','Find a study by postcode, state or type of research.',rows)
for k,v in states.items():
 sub=[s for s in rows if any(l['state']==k for l in s['locations'])]
 cities=sorted({l['city'] for s in sub for l in s['locations'] if l['state']==k})
 collection(stateurl(k),'Breast cancer clinical trials in '+v,'Find studies with sites in '+v+'. Locations include '+', '.join(cities[:4])+'. Open a study to see who can join.',sub,k)
# Weight distinctive terms (e.g. medicine names and receptor subtypes)
# above phrases common to most of the directory.
from collections import Counter
def topics(s):
 text=' '.join(s[k] for k in ('name','what','who')).lower()
 return set(re.findall(r'[a-z0-9]+(?:-[a-z0-9]+)*',text))-set(
  'a an the is in at of this with for to has and or by as after before are who it have had be can that on people study trial testing whether breast cancer new medicine'.split())
terms={s['id']:topics(s) for s in rows}
frequency=Counter(word for words in terms.values() for word in words)
def related(s):
 def score(t):
  overlap=terms[s['id']] & terms[t['id']]
  return sum(1/frequency[w] for w in sorted(overlap))
 candidates=[t for t in rows if t['category']==s['category'] and t['id']!=s['id']]
 return sorted(candidates,key=lambda t:(-score(t),t['id']))[:3]

access=json.loads(Path('access.json').read_text())
guides=json.loads(Path('study-guides.json').read_text())
(root/'study-guides').mkdir()
for key,guide in guides.items():write('/study-guides/'+key.lower()+'.json',json.dumps(guide,ensure_ascii=False,separators=(',',':')))
def points(items):return '<ul>'+''.join('<li>'+e(x)+'</li>' for x in items)+'</ul>'
for s in rows:
 n=s['id']
 record=access.get(n,{})
 travel=''
 if record.get('updated')==s['updated'] and record.get('source') and any(record.get(k) for k in ('remote','local','satellites')):
  travel=' '.join(e(record.get(k,'')) for k in ('remote','local','onsite'))+f' <a href="{e(record["source"])}">Study record</a>'
  for satellite in record['satellites']:
   travel+=f' <a href="{e(satellite["source"])}">{e(satellite["name"])} · Satellite of {e(satellite["primary"])}</a>'
 assert re.fullmatch('NCT[0-9]{8}',n)
 s['url']=base+url(s)
 guide=guides.get(n)
 about='<h2>What’s involved</h2><p>'+e(s["participation"])+'</p>'
 if guide and guide['date']==s['updated']:
  about='<h2>Study overview</h2><p>'+e(guide['overview'])+'</p><h2>What happens if you join</h2>'+points(guide['steps'])+'<h2>Who can take part</h2><h3>May be able to join</h3>'+points(guide['include'])+'<h3>May not be able to join</h3>'+points(guide['exclude'])+'<p class="recordNote">These are selected criteria. The study team checks the full list and any exceptions.</p>'
 body=f'''<div class="studyLabel">{s["category"]}</div><p class="studyIntro">{e(s["what"])}</p><aside class="audience"><h2>Who it’s for</h2><p>{e(s["who"].rstrip("."))}.</p><small>The study team makes the final decision.</small></aside>
 <div class="studyLinks"><a class="cta" href="/trial.html?id={n}">Could I join? →</a><a href="#locations">View locations ↓</a></div>
 {about}
 {('<h2>Visit options</h2><p>'+travel+'</p>') if travel else ''}
 <h2 id="locations">Australian locations</h2><p class="recordNote">Registry snapshot · {pretty}. Check local status in the <a href="/trial.html?id={n}">trial finder</a> before travelling.</p><ul>'''
 for l in sorted(s['locations'],key=lambda l:(l['state'],l['city'])):
  name=e(l['name'])
  if l.get('hospital'):name=f'<a href="{e(l["hospital"])}">{name}</a>'
  location=('Hospital unconfirmed' if l.get('unnamed') else name)+' · '+e(l['city'])
  body+=f'<li>{location}, <a href="{stateurl(l["state"])}">{l["state"]}</a>'+(' · <a href="'+e(l['source'])+'">Site source</a>' if l.get('source') else '')+'</li>'
 body+=f'''</ul><h2>Ask your cancer doctor</h2><p>{e(s["ask"])}</p><details class="recordDetail"><summary>Official study details · {n}</summary><p>{e(s["title"])}</p><p>Sponsor · {e(s["sponsor"])}</p><a href="{s["registry"]}">See the latest study rules on ClinicalTrials.gov ↗</a><small>{n} · Record updated {s["updated"]}</small></details>'''
 category='treatments' if s['category']=='New treatments' else 'research'
 body+='<h2>Related studies</h2><div class="grid">'
 for t in related(s):
  body+=f'<article><h3><a href="{url(t)}">{e(t["name"])}</a></h3><small>{t["id"]}</small>{e(t["who"])}</article>'
 body+=f'</div><p><a href="/{category}/">Browse all {s["category"].lower()} →</a></p>'
 page(url(s),s['name']+' | '+n+' | Eva',s['what']+' See Australian sites and criteria for '+n+'.',s['name'],body,{'@type':'MedicalWebPage','citation':s['registry'],'mainEntity':{'@type':'MedicalStudy','name':s['title'],'identifier':n,'sameAs':s['registry'],'description':s['what'],'studyLocation':[{'@type':'Place','name':l['name']+', '+l['city']+', '+l['state']} for l in s['locations']]}})
for category,path,desc in [('New treatments','treatments','Compare Australian breast cancer trials testing medicines or treatment combinations. Open a study to see who it is for, where visits take place and what to ask your oncologist.'),('General research','research','Find studies about scans, surgery, radiation and care. Some may change your treatment.')]:
 collection('/'+path+'/',category+' for breast cancer in Australia',desc,[s for s in rows if s['category']==category])
 # This independent, curated evidence library is not generated from recruitment records.
 # Keep its patient navigation in the shared build instead of losing manually added links.
 evidence_link='<p><a href="/research/treatment-evidence/">Explore breast cancer treatment research explained →</a></p>'
 target=root/path/'index.html'
 target.write_text(target.read_text().replace('</main>',evidence_link+'</main>',1))

page('/guide/','How to find a breast cancer clinical trial in Australia | Eva','Find nearby hospitals, understand eligibility checks and prepare questions about joining a breast cancer study.','How do I find a breast cancer trial?', '''<p>Answer a few questions to find studies to discuss with your doctor. If you’re unsure of a test result, choose “I’m not sure”.</p><a class="cta" href="/quiz.html">Start the guided quiz →</a>
<p style="margin-top:24px">Looking for a routine mammogram? <a href="/tools/breast-screening/">Find free breast screening in your state or territory</a>.</p><h2>Which studies should I look at?</h2><p>Choose <a href="/treatments/">new treatments</a> to see medicines and combinations being tested. Choose <a href="/research/">general research</a> for studies that may involve scans, surgery or how existing care is given. Ask what changes for you if you take part.</p>
<h2>What if I don’t know my HER2 status?</h2><p>Choose “I’m not sure” to keep your results. Look for HER2 in the lab report from your biopsy or surgery. Ask your care team to explain the final result if the report says 2+ or equivocal.</p>
<h2>Can I join if I match?</h2><p>Only the trial team can confirm. They may need your previous treatment dates, test results and other information. Save the study or bring its ACTRN or NCT number to your visit.</p>
<p><a href="/resources/">Find breast cancer support</a> · <a href="/research/state-of-breast-cancer/">Read about treatment research</a></p><h2>What should I ask?</h2><p><a href="/tools/appointment-questions/">Make a question list</a> or <a href="/tools/travel-costs/">estimate your travel costs</a>.</p><ul><li>Is the nearest hospital still accepting participants?</li><li>Which tests, treatments and visits would be extra?</li><li>What are the possible risks and alternatives?</li><li>Do I need a referral, and who pays for travel?</li></ul><p>Find the study team’s contact details on ClinicalTrials.gov.</p><p><a href="https://www.australianclinicaltrials.gov.au/">Australian Clinical Trials</a> · <a href="https://www.cancer.gov/types/breast/diagnosis/breast-cancer-biomarker-tests">HER2 information from the National Cancer Institute</a></p>''')
page('/sources/','How Eva checks breast cancer trials and hospital availability','Eva combines ANZCTR and ClinicalTrials.gov study records with Australian hospital listings, local trial directories and study team updates where available.','How Eva verifies trial locations',f'''
<style>
main:has(.checks){{max-width:760px}}.checks .intro{{font-size:1.17rem;line-height:1.55}}
.checks h2{{font:650 1.35rem/1.3 system-ui;letter-spacing:-.02em;margin:1.6em 0 .6em}}
.levels>div{{padding:16px 20px;border-radius:16px;background:#f1eef6;margin:10px 0}}
.levels>div:first-child{{background:#edf7f1;color:#164c3c}}.levels>div:nth-child(2){{background:#fff0e6}}
.levels p{{margin:4px 0 0;color:inherit}}.checks .checkedLink{{display:inline-block;background:#971d4c;color:white;font-weight:600;padding:12px 20px;border-radius:28px;text-decoration:none}}
.checks details{{border-top:1px solid #e4d8db;padding:0}}.checks summary{{cursor:pointer;padding:17px 0;font-weight:650;color:#861d45}}
.checks summary:focus-visible,.checks .checkedLink:focus-visible{{outline:3px solid #381c34;outline-offset:3px}}
</style><div class="checks">
<p class="intro">A tick means the team at that centre has confirmed the trial runs there. <strong>It doesn’t guarantee a place.</strong></p>
<h2>Is the trial open near me?</h2>
<div class="levels">
<div><strong>Recruitment confirmed</strong><p>The team was accepting new participants when we checked. Ask if places are still available.</p></div>
<div><strong>Participation confirmed</strong><p>The centre runs this trial. We haven’t confirmed whether it’s taking new participants.</p></div>
<div><strong>Registry listing</strong><p>The trial appears in a public register. We haven’t confirmed it with the local team yet.</p></div>
</div>
<p><a class="checkedLink" href="/trials.html?only=verified">Find trials at checked centres →</a></p>
<h2>Before you travel</h2>
<p>Open the trial, choose your centre and check the date beside its tick. Ask the team, “Are you still taking new participants, and do I need a referral?”</p>
<details><summary>Why do centres show different statuses?</summary><p>Each centre recruits separately. For example, a reply about <a href="/trial.html?id=NCT06909032">PUMA at Windsor Gardens</a> tells us nothing about places in Hobart.</p></details>
<details><summary>What do the homepage numbers mean?</summary><p>We count checks from the past 30 days. If one centre confirms three trials, that counts as one centre and three listings. Only listings where the team explicitly confirmed recruitment count as recruiting.</p><p>These numbers tell you how many listings we checked. They don’t tell you how many places are available.</p></details>
<details><summary>How can I report a change?</summary><p>Share the trial ID, centre and suburb in the <a href="/community/">Eva forum</a>. The forum is public. Leave out personal and medical details.</p></details>
<details><summary>Which sources does Eva check?</summary>
<h2>Where do the study records come from?</h2>
<p>Eva searches the <a href="/anzctr/">Australian New Zealand Clinical Trials Registry (ANZCTR)</a> and ClinicalTrials.gov for breast cancer studies with an Australian location listed as recruiting. We use the registry for study IDs, treatments and eligibility criteria. Some studies include several cancer types.</p>
<h2>How does Eva check individual hospitals?</h2>
<p>Where available, we compare the registry with Australian hospital and treatment centre listings, local trial directories and updates from study teams. These sources help identify unnamed sites and flag changes in recruitment.</p>
<p>Examples include <a href="https://www.petermac.org/">Peter MacCallum Cancer Centre</a>, <a href="https://www.genesiscare.com/au/clinical-trials/listings/rapid-2">GenesisCare</a>, <a href="https://bcrc-wa.com.au/open-clinical-trials/">Breast Cancer Research Centre – WA</a> and <a href="https://trials.cancervic.org.au/details/vctl_nct06726148">Cancer Council Victoria’s trial directory</a>.</p>
<p>We give priority to recent coordinator confirmations, followed by hospital, sponsor or contract research organisation, local directory and registry reports. We request reviews every 14 days for enrolled sites. Coordinator confirmations expire after 30 days. The finder excludes unresolved reports from open matches.</p>
<h2>What does the date mean?</h2>
<p>The <a href="/studies/">ClinicalTrials.gov directory</a> uses records saved on {pretty}. The finder checks for newer records when it loads. Hospitals update their information separately. A registry date cannot tell you whether a hospital has places today. Contact the study team before travelling.</p>
<h2>Does Eva include every Australian study?</h2>
<p>Some studies may be missing. We check <a href="https://www.anzctr.org.au/TrialSearch.aspx">ANZCTR</a> daily using the breast cancer category and the term “breast”. We keep Australian registrations with a breast cancer code or relevant condition or title. <a href="/anzctr/">All ANZCTR records</a> includes historical and upcoming research.</p>
<h2>How does Eva use ANZCTR data?</h2>
<p>We show the registration date and the date ANZCTR produced the export. Eva selects public study fields, shortens titles, summarises key eligibility criteria and study aims, groups studies by purpose and standardises dates and locations. We match postcodes by suburb when unambiguous. State-only listings do not identify a hospital. See the original record for full wording and contacts.</p>
<p>We compare registry and protocol IDs, titles and acronyms to avoid duplicate listings. Possible matches are held for review. The finder requires ethics approval, recruiting status and an Australian state or territory. We keep linked substudies and studies with past recruitment or completion dates in the catalogue. If no recruitment end is recorded, we keep registrations older than three years out of the finder until confirmed.</p>
</details>
<details><summary>How does matching work?</summary><h2>How should I read the percentage?</h2><p>A score of 40% means you meet 2 of 5 checks. It can’t tell you your chance of joining or how well treatment might work. Unknown answers leave a check open. A conflicting answer can remove a study from results.</p>
<h2>What is saved?</h2><p>Saved studies stay in this browser. Remembering answers is optional. Other people using this browser may see saved information.</p>
</details></div>
<p><a href="/studies.json">Download the public study directory (JSON)</a></p>''')
for asset in ['care-data.json','care.js','care.css']:shutil.copy(asset,root)
# Standalone patient tools also work without a saved profile.
for slug,title,description in [
 ('care-finder','Find your breast cancer care team','Search Australian breast cancer specialists by name, suburb or postcode and find nurses and allied health services.'),
 ('pathology-report','Read your breast cancer pathology report','Explore a sample breast cancer report. Learn what HER2, ER, PR, grade, lymph nodes, margins and stage mean.'),
 ('travel-costs','Estimate trial travel costs','Estimate the cost of travelling to a clinical trial in Australia, including transport, parking and overnight stays.'),
 ('appointment-questions','Questions for your trial visit','Build a printable list of questions for your cancer doctor about eligibility, treatment choices, risks, visits and costs.')]:
 body=Path(slug+'.inc').read_text()
 page('/tools/'+slug+'/',title+' | Eva',description,title,body)
home=Path('index.html').read_text()
metadata='<meta name="google-site-verification" content="GxI8U2J7UZjBO3RSmOK1_ZuJ-TR4UqdBWFrZwX8Vsv8" />'+head('/','Breast cancer clinical trials near you in Australia | Eva','Find breast cancer trials by postcode. Eva combines ANZCTR and ClinicalTrials.gov records with Australian hospital listings and study team updates where available.',{'@type':'WebSite','name':'Eva','alternateName':'Eva Health'})
home=re.sub('<meta name="robots"[^>]*><title>.*?</title>',lambda _:metadata,home,count=1)
home=home.replace('<footer>','<footer><a href="/studies/">Study directory</a><a href="/cities/">Cities</a><a href="/guide/">Patient guide</a><a href="/sources/">Sources</a>')
intro='<main><h1>Find breast cancer trials near you</h1><p>Explore Australian hospitals, check study requirements and save studies for your cancer doctor.</p><a href="/studies/">Browse all studies</a><p>Eva combines ANZCTR and ClinicalTrials.gov records with Australian hospital listings, local directories and study team updates where available. <a href="/sources/">How Eva checks trial information</a></p></main>'
home=re.sub('<main>.*?</main>',intro,home,count=1,flags=re.S)
directory=Path('landing.html').read_text().split('<!--DIRECTORY-->')[1]
mission=Path('landing.html').read_text().split('<section id="mission"',1)[1].split('</section>',1)[0]
home=home.replace('</main>','<section id="mission"'+mission+'</section>'+directory+'<a href="/explore/">Explore tools and research</a></main>',1)
write('index.html',home)
write('studies.json',json.dumps(data,ensure_ascii=False,indent=2))
import networks
networks.clean(root)
for old in (root/'hospitals').glob('genesiscare-*'):
 if old.is_dir():shutil.rmtree(old)
subprocess.run(['node','build_guides.cjs','--production'],check=True)
guides=sorted((root/'guides').glob('*/index.html'))
assert len(guides)==6
for guide in guides:
 pages['/guides/'+guide.parent.name+'/']=guide.read_text().split('<title>')[1].split('</title>')[0]
guide_links=Path('guide-links.html').read_text().replace('./guides/','/guides/').replace('./cities/','/cities/').replace('class="reading"','class="grid"')
p=root/'guide/index.html'
p.write_text(p.read_text().replace('</main>',guide_links+'</main>'))
# Keep no-result pages accessible from the map but out of the search index.
for city in list((root/'cities').rglob('index.html'))+list((root/'hospitals').glob('*/index.html')):
 html=city.read_text()
 if 'content="noindex' not in html:
  pages['/'+city.parent.relative_to(root).as_posix()+'/']=html.split('<title>')[1].split('</title>')[0]
from screening_enquiry import publish_enquiry
publish_enquiry(root,page)
from genesis import publish_centres
publish_centres(root,page,pages,rows,states)
networks.publish_networks(root,page,pages,rows,all_states)
from resource_pages import build_resources
build_resources(page,write,root,base)
from australian_tools import publish
publish(page,write,all_states,rows,stamp)
from browse import dropdown,explorer
explorer(root)
write('browse.js',dropdown())
page('/explore/','Explore Australian breast cancer tools and research | Eva','Compare Australian cancer statistics, explore clinical trial access and try practical tools for screening, appointments and costs.','Tools and research','<eva-explorer></eva-explorer>'+directory+'<script defer src="/explore.js"></script>')
# Reuse the patient app's flower on every public entry page.
flower=re.search(r'class="logo"[^>]*>(<svg.*?</svg>)',home)[1]
mast=f'''<header class="evaNav"><a class="evaLogo" href="/" aria-label="Eva trial finder">{flower}eva</a>
{Path('site-nav.html').read_text().strip()}</header>'''
for asset in ('public-nav.css',):
 shutil.copy(asset,root)
import hashlib
# Use the same definitions as the interactive finder.
terms=Path('patient.js').read_text().split('const patientTerms=')[1].split('let definitionId=')[0]
helpjs=dropdown()+'(()=>{const patientTerms='+terms+Path('word-help.js').read_text()+'\nenableWordHelp(document.querySelector("main"))})()'
helpjs+=";(()=>{let s=document.createElement('script');s.src='/language.js';document.head.append(s)})()"
(root/'public-words.js').write_text(helpjs)
wordversion=hashlib.sha256(helpjs.encode()).hexdigest()[:12]
from patient_answers import publish as publish_answers
publish_answers(page,write,root,rows,stamp,pretty,all_states,base)
for pagefile in root.glob('**/index.html'):
 if pagefile in (root/'index.html',root/'hospitals/index.html'):continue
 content=pagefile.read_text().replace('</head>',f'<script defer src="/public-words.js?v={wordversion}"></script></head>',1)
 original=re.search(r'<header[^>]*>.*?</header>',content,re.S)[0]
 extra=''.join(a for a in re.findall(r'<a [^>]+>[^<]+</a>',original) if 'saved.html' not in a and re.search(r'href="[^"]+"',a)[0] not in content.split('<footer>')[-1])
 content=content.replace(original,mast,1)
 closing='</div></footer>' if '<footer><div class="wrap">' in content else '</footer>'
 content=content.replace(closing,extra+Path('site-links.html').read_text().strip()+closing,1)
 # These tiny styles are cheaper inline than a chain of blocking requests.
 def critical_css(match):
  css=(pagefile.parent/match[1] if not match[1].startswith('/') else root/match[1][1:]).read_text()
  return '<style>'+css+'</style>'
 content=re.sub(r'<link rel="stylesheet" href="([^"]+)">',critical_css,content)
 content=content.replace('</head>','<style>'+Path('public-nav.css').read_text()+Path('site-nav.css').read_text()+Path('reading.css').read_text()+'</style></head>',1)
 content=content.replace('<meta charset="utf-8">','<meta charset="utf-8"><link rel="preload" as="font" type="font/woff2" href="/fast/fraunces.woff2" crossorigin>',1)
 # Avoid mixing a cached script with a newer data schema.
 def version_script(m):
  import hashlib
  version=hashlib.sha256((pagefile.parent/m[1]).read_bytes()).hexdigest()[:12]
  return '<script src="'+m[1]+'?v='+version+'" defer>'
 content=re.sub(r'<script src="([^"]+)" defer>',version_script,content)
 pagefile.write_text(content)
# The forum's pages have their own header. GitHub Pages serves deep links via 404.html.
shutil.copytree('community',root/'community')
# Reuse the finder footer without its inline handlers or the trial database.
forum=root/'community'
footer_pattern=r'<footer id="evaFooter">.*?</footer>'
footer=re.search(footer_pattern,Path('finder.template.html').read_text(),re.S)[0]
links={'homePage()':'/','browse()':'/trials.html','shortlist()':'/saved.html',
       'startQuiz()':'/quiz.html','about()':'/community/privacy',
       "homeSection('how')":'/#how',"homeSection('questions')":'/#questions'}
footer=re.sub(r'onclick="([^"]+)"',lambda m:'href="'+links[m[1]]+'"',footer)
footer=footer.replace('class="footSaved"', 'class="footSaved" hidden')
footer=footer.replace('="./' ,'="/').replace('<button','<a').replace('</button>','</a>')
shell=forum/'index.html'
footer=footer.replace('<img ', '<img loading="lazy" decoding="async" ')
template=Path('forum.template.html').read_text()
# Share the finder navigation without its inline home handler (forum CSP).
from languages import picker
finder_head=Path('finder.template.html').read_text().split('<header>',1)[1].split('</header>',1)[0]
logo=re.search(r'<button class="logo"[^>]*>(.*?)</button>',finder_head,re.S)[1]
navigation=finder_head[finder_head.index('<nav '):].replace('<!--LANGUAGE-->',picker('en'))
template=template.replace('<!--FINDER_HEADER-->',f'<a class="logo" href="/" aria-label="Eva home">{logo}</a>'+navigation)
support=re.search(footer_pattern,template,re.S)[0].split('>',1)[1].removesuffix('</footer>')
footer=footer.replace('<a href="/community/privacy">Data &amp; privacy</a>', '')
footer=footer.replace('style="display:flex;flex-wrap:wrap;gap:6px 14px"', 'class="stateLinks"')
footer=footer.replace('<div class="footLinks">',support.strip()+'<div class="footLinks">')
markup=re.sub(footer_pattern,lambda _:footer,template,flags=re.S)

# Extract the footer rules and retain their original responsive breakpoints.
rules=[]
media=''
for line in Path('journey.css').read_text().splitlines():
 line=line.strip()
 if line.startswith('@media') and not line.endswith('}'): media=line
 if line=='}': media=''
 if '#evaFooter' not in line or '.navigator' in line: continue
 if line.startswith('@media'):
  rules.append(line)
  continue
 selectors,style=line.split('{',1)
 selectors=','.join(s for s in selectors.replace(':is(a,button)','a').split(',') if '#evaFooter' in s)
 rule=selectors+'{'+style
 rule=rule.replace('body.home #evaFooter','body #evaFooter').replace('.closing button','.closing a')
 rules.append(media+rule+'}' if media else rule)
cssfile=forum/'app.css'
marker='/* Generated homepage footer */'
cssfile.write_text(cssfile.read_text().split(marker)[0].rstrip()+'\n'+marker+'\n'+
                   '\n'.join(rules).replace('EvaSerif','Fraunces').replace('var(--system)','var(--sys)')+'\n')
# Start the API while the rest of the response streams. Allow only the exact
# build-time script and style hashes. No patient data goes in either document.
import base64,hashlib
def digest(source):
 return "'sha256-"+base64.b64encode(hashlib.sha256(source.encode()).digest()).decode()+"'"
thread_ids=Path('forum-legacy-threads.txt').read_text().split()
assert all(re.fullmatch(r'[a-f0-9-]{36}',key) for key in thread_ids)
assert len(set(key[:8] for key in thread_ids))==len(thread_ids)
def compact_js(source):
 return subprocess.run(['node','node_modules/terser/bin/terser','--compress','--mangle'],input=source,text=True,capture_output=True,check=True).stdout
def bundle(fallback=False):
 boot=(forum/'theme.js').read_text()+(forum/'boot.js').read_text().replace('/*threadIds*/',json.dumps(thread_ids)[1:-1])
 app=dropdown(True)+';'+Path('forum-counts.js').read_text()+'\n'+(forum/'safety.js').read_text()+'\n'+(forum/'account.js').read_text()+'\n'+(forum/'app.js').read_text()
 app=re.sub(r'(?m)^[ \t]*//[^\n]*\n','',app)
 boot=re.sub(r'(?m)^[ \t]*//[^\n]*\n','',boot)
 css=re.sub(r'/\*.*?\*/','',cssfile.read_text()+Path('dropdown.css').read_text(),flags=re.S)
 page=markup
 if fallback:
  # Only run the forum on community URLs. Keep a plain error for other paths.
  app="if(location.pathname.startsWith('/community/')){document.body.replaceChildren(document.querySelector('template').content);(()=>{\n"+app+"\n})()}else{document.title='Page not found | Eva';"+dropdown(True)+"}"
  error='<main id="missing"><header><span class="verifyNav"></span></header><h1>We can’t find that page</h1><p>It may have moved.</p><a href="/">Go to Eva</a> · <a href="/community/">Community forum</a></main>'
  page=page.replace('<body>','<body>'+error+'<template>').replace('<!--APP-->','</template><!--APP-->')
  css+='\n#missing{max-width:38rem;margin:20vh auto;padding:24px}'
 app=compact_js(app)
 assert '</script' not in (boot+app).lower() and '</style' not in css.lower()
 page=page.replace("script-src 'self'",'script-src '+digest(boot)+' '+digest(app)).replace("style-src 'self'",'style-src '+digest(css))
 integrity=digest(app).strip("'")
 asset='fallback.js' if fallback else 'bundle.js'
 (forum/asset).write_text(app)
 script=f'<script src="/community/{asset}?v={hashlib.sha256(app.encode()).hexdigest()[:12]}" integrity="{integrity}"></script>'
 return page.replace('<!--BOOT-->','<script>'+boot+'</script>').replace('<!--CSS-->','<style>'+css+'</style>').replace('<!--APP-->',script)
shell.write_text(bundle())
# Pages resolves extensionless URLs to matching HTML files. All copies use
# the same shell and load live data. New links use /community/?t=<id>.
routes='conversations spaces new saved inbox edit search signin join guidelines comfort privacy review decisions help words questions mine'.split()
routes+=['s/'+key for key in 'new trials treatment spread after carers daily'.split()]
routes+=['t/'+key for key in thread_ids]
(root/'c').mkdir(exist_ok=True)
for key in thread_ids:
 shutil.copyfile(shell,root/'c'/(key[:8]+'.html'))
shutil.copyfile(shell,root/'c/index.html')
for route in routes:
 target=forum/(route+'.html')
 target.parent.mkdir(exist_ok=True)
 shutil.copyfile(shell,target)
(root/'404.html').write_text(bundle(True))

from languages import publish_languages
publish_languages(write,pages)
from chinese_tools import publish as publish_zh_tools
publish_zh_tools(root,pages,base,write)
from languages import forum_language
for folder in ("community","c"):
 for shellfile in (root/folder).rglob("*.html"):
  shellfile.write_text(forum_language(shellfile.read_text(),(root/"language.js").read_text()))
errorfile=root/"404.html"
errorfile.write_text(forum_language(errorfile.read_text(),(root/"language.js").read_text()))
from trial_links import publish_trial_links
publish_trial_links(root,rows)
from hobart_trials import publish as publish_hobart
publish_hobart(root,pages,{r["id"] for r in rows})
# Preserve the independent evidence page without modifying its clinical content.
evidence_path='/research/treatment-evidence/'
evidence_file=Path(evidence_path.lstrip('/')+'index.html')
evidence_html=evidence_file.read_text()
evidence_title=re.search(r'<title>(.*?)</title>',evidence_html)[1]
pages[evidence_path]=evidence_title
write(evidence_path+'index.html',evidence_html)
for old,new in [('north-shore','st-leonards'),('st-john-of-god-hospital','st-john-of-god-hospital-murdoch')]:
 dest='/hospitals/genesiscare-'+new+'/'
 icons=''.join(re.findall(r'<link rel="(?:icon|apple-touch-icon)"[^>]+>',(root/'studies/index.html').read_text()))
 write('hospitals/genesiscare-'+old+'/index.html',f'<!doctype html><html lang="en-AU"><head><meta charset="utf-8">{icons}<title>GenesisCare centre | Eva</title><link rel="canonical" href="{base}{dest}"><meta http-equiv="refresh" content="0;url={dest}"></head><body><a href="{dest}">View centre</a></body></html>')
dest='/hospitals/icon-cancer-centre-adelaide/'
write('hospitals/icon-cancer-centre-kurralta-park/index.html',f'<!doctype html><html lang="en-AU"><head><meta charset="utf-8">{icons}<title>Icon Adelaide | Eva</title><link rel="canonical" href="{base}{dest}"><meta http-equiv="refresh" content="0;url={dest}"></head><body><a href="{dest}">Icon Cancer Centre Adelaide</a></body></html>')
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{base+p}</loc>'+('<lastmod>2026-12-27</lastmod>' if p==evidence_path else '')+'</url>\n' for p in sorted(pages))+'</urlset>')
write('robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+base+'/sitemap.xml\n')
write('llms.txt',f'''# Eva Health
> Australian breast cancer study directory. Eva combines ANZCTR and ClinicalTrials.gov study records with Australian hospital listings, local trial directories and study team updates where available.

- [Australian cancer centres]({base}/cancer-centres/) includes contact-only locations. A listing does not imply local recruitment.

## Trial sources and dates
- [How Eva checks sources]({base}/sources/). Study sources include ClinicalTrials.gov and the Australian New Zealand Clinical Trials Registry (ANZCTR). See [ANZCTR catalogue]({base}/anzctr/) and [dated Australian registrations]({base}/anzctr-catalogue.json). Check the status and current flag before describing availability.
- Site names and recruitment checks can draw on Peter MacCallum Cancer Centre, GenesisCare, Breast Cancer Research Centre – WA, Cancer Council Victoria and coordinator or sponsor updates. Coverage varies by hospital.
- The ClinicalTrials.gov directory uses a registry snapshot dated {stamp}. The finder checks for newer records on load. This date does not confirm local recruitment or imply a fixed refresh schedule. Only study teams can confirm places and eligibility.

## Breast cancer trials by state
Count each study once per state. Do not sum state totals across Australia. Local openings and individual eligibility require confirmation by the study team.
{chr(10).join(f'- [{v} ({k})]({base}{stateurl(k)})' for k,v in states.items())}
- [Simplified Chinese]({base}/zh/) and [Traditional Chinese]({base}/zh-hant/) include translated briefs. Check each review label and compare with English.

## Public resources
- [Patient questions]({base}/questions/) · [Trial footprint]({base}/research/trial-footprint/) · [Study-level CSV]({base}/research/trial-footprint/studies.csv)
- [Australian support directory]({base}/resources/) · [Structured sources]({base}/resources/resources.json)
- [State of breast cancer treatment in Australia]({base}/research/state-of-breast-cancer/) · [Markdown]({base}/research/state-of-breast-cancer/report.md) · [JSON with section sources]({base}/research/state-of-breast-cancer/report.json)
- Use the dated source links for each claim. Check trial availability with the registry. Study results alone do not establish Australian approval, funding or individual suitability.
- [Study directory]({base}/studies/)
- [GenesisCare centres and breast cancer trials]({base}/genesiscare/)\n- [City and hospital directory]({base}/cities/)
- [Patient guide]({base}/guide/)
- [Scope and matching]({base}/sources/)
- [Public records with IDs, hospital locations, dates and source URLs]({base}/studies.json)
- [Triple-negative breast cancer]({base}/guides/triple-negative/)
- [HER2 status]({base}/guides/her2/)
- [Metastatic breast cancer]({base}/guides/metastatic/)
- [After surgery]({base}/guides/after-surgery/)
- [Travel]({base}/guides/travel/)
- [Referrals]({base}/guides/referrals/)
- [Sitemap]({base}/sitemap.xml)
''')
print(len(pages),'pages',len(rows),'studies')
