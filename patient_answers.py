"""Patient navigation and reproducible geographic analysis of Eva's NCT snapshot."""
from collections import Counter,defaultdict
from html import escape as esc,unescape
from pathlib import Path
import json,re

questions=[
('referral','Do I need a referral for a breast cancer trial?',
'Ask the team at your chosen hospital before arranging a referral. Give them the study ID and ask whether you can contact them directly or need your oncologist to refer you.',
'If you need a referral, ask who should receive it, which records to include and how to send them securely. Confirm the exact campus before booking travel.',
'Could you give my doctor the referral instructions and the name of the person who handles this study?', '/cities/','Find a local hospital'),
('eligibility','How do I find out if I can join a breast cancer trial?',
'The study team confirms eligibility. Use the quiz to find studies to discuss, then compare the study requirements with your diagnosis and treatment history.',
'Bring your pathology report and a list of treatments with dates. If a marker such as HER2 is unclear, ask your specialist before ruling yourself out.',
'Which parts of my report do you need to check, and would I need any more tests?', '/quiz.html','Start the guided quiz'),
('costs','What could it cost to take part in a breast cancer trial?',
'Ask the trial coordinator for a written breakdown of what the study covers and what you may need to pay. Include travel, parking, accommodation and time away from work.',
'Ask how often you would visit in the first month and how that changes later. Check whether expenses need approval in advance, which receipts to keep and when reimbursement is paid.',
'If I travel with a support person, which expenses can we claim and which would we pay ourselves?', '/tools/travel-costs/','Estimate travel costs'),
('contact','How do I contact a breast cancer trial team?',
'Open the hospital listing and look for the contact under the specific study. A local contact is linked to that site. A main study contact may coordinate several hospitals.',
'Quote the study ID and suburb. Ask whether this location is accepting enquiries and how to provide records securely. A hospital switchboard can help route your call.',
'I am asking about study [ID] at [hospital]. Is this site taking new participants, and who can explain the next step?', '/cities/','Choose a city'),
('metastatic','Where can I find trials for metastatic breast cancer?',
'Start with the guide for cancer that has spread, then check the locations and previous treatment requirements for each study with your oncologist.',
'Ask your care team to help list which treatments you have already received and when they changed. Check which hospital visits would be required before deciding whether to travel.',
'Does this study include people who have already had the treatments on my list?', '/guides/metastatic/','Explore metastatic breast cancer studies'),
('consent','Can I leave a breast cancer trial after joining?',
'Yes. Taking part is voluntary. If you want to leave, speak with the trial team about how to stop safely and what happens to your ongoing care.',
'Ask about follow-up appointments, the information already collected and who will look after you next. Talk to your treating doctor before changing any medicines.',
'If I leave, what follow-up would you recommend and what happens to my samples and information?', '/tools/appointment-questions/','Prepare for your appointment')]
report='/research/trial-footprint/'
hub='/questions/'
def publish(page,write,root,rows,stamp,pretty,states,base):
 def cards(skip=''):
  return '<div class="grid">'+''.join(f'<article><a href="{hub}{slug}/">{q}</a></article>' for slug,q,*_ in questions if slug!=skip)+'</div>'
 nav=f'<nav><a href="{hub}">Patient questions</a><a href="{report}">Australian trial report</a><a href="/studies/nsw/">NSW studies</a><a href="/guides/metastatic/">Metastatic breast cancer</a></nav>'
 page(hub,'Breast cancer trial questions in Australia | Eva','Find answers about referrals, costs, eligibility, consent and contacting an Australian trial team.','Questions about breast cancer trials',cards()+nav)
 for slug,q,a,detail,ask,link,label in questions:
  body=f'<p>{a}</p><a class="cta" href="{link}">{label} →</a><h2>Before you call</h2><p>{detail}</p><article><h3>Ask the team</h3><p>“{ask}”</p></article><p>Further reading · <a href="https://www.australianclinicaltrials.gov.au/participants/what-you-should-know">Australian Clinical Trials participant guide</a> · <a href="/sources/">How Eva checks listings</a></p><h2>More patient questions</h2>'+cards(slug)+nav
  page(hub+slug+'/',q+' | Eva',a,q,body)
 counts=Counter()
 bystate=defaultdict(set)
 sites=defaultdict(set)
 lines=['study_id,states,state_count,linked_facilities']
 for s in sorted(rows,key=lambda r:r['id']):
  regions=sorted({l['state'] for l in s['locations']})
  assert regions and set(regions)<=states.keys()
  counts[len(regions)]+=1
  for k in regions:bystate[k].add(s['id'])
  hospitals={l['hospital'] for l in s['locations'] if l.get('hospital')}
  for h in hospitals:sites[h].add(s['id'])
  lines.append(','.join([s['id'],'|'.join(regions),str(len(regions)),str(len(hospitals))]))
 n=len(rows)
 multi=n-counts[1]
 title='How widely are breast cancer trials distributed across Australia?'
 desc=f'{multi} of {n} breast cancer studies in Eva’s {pretty} ClinicalTrials.gov snapshot listed sites in more than one Australian state or territory.'
 body=f'<p>Eva Health research · <time datetime="{stamp}">{pretty}</time></p><h2>{multi/n:.0%} crossed state borders</h2><p>{desc} The other {counts[1]} listed sites in just one. A national study count alone cannot tell a patient how many options are nearby.</p><h2>States and territories per study</h2>'
 for k,v in sorted(counts.items()):
  body+=f'<p>{k} {"jurisdiction" if k==1 else "jurisdictions"} · <strong>{v} studies</strong></p><div style="background:#eee3e9;border-radius:10px"><div style="background:#14765c;height:12px;border-radius:10px;width:{v/max(counts.values()):.2f}%"></div></div>'
 body+='<h2>Where studies list sites</h2><p>A study can appear in several states. Select a state to explore its listings.</p><div class="grid">'
 for k,ids in sorted(bystate.items(),key=lambda x:-len(x[1])):
  body+=f'<article><a href="/studies/{k.lower()}/">{states[k]} · {len(ids)} studies</a></article>'
 body+=f'</div><h2>How we counted</h2><p>Eva counted each distinct NCT identifier once and each state or territory once per study, using the <a href="/studies.json">Australian directory snapshot</a>. The sample includes treatment and general research. We excluded separate ANZCTR records to avoid counting the same study twice. The figures describe this directory only. They cannot measure patient enrolment, current vacancies or travel distance.</p><p>Suggested citation · Eva Health, Australian breast cancer trial footprint, {pretty}.</p><a class="cta" href="{report}studies.csv">Download study data ↓</a> <a href="/sources/">Sources</a><h2>Find a hospital or research centre</h2><p>These {len(sites)} facility pages link to the studies in this analysis. Contact the team to check local openings.</p>'
 groups=defaultdict(list)
 for path,ids in sites.items():
  p=root/(path.strip('/'))/'index.html'
  h=p.read_text()
  name=re.search('<h1>(.*?)</h1>',h)[1]
  state=next(l['state'] for s in rows for l in s['locations'] if l.get('hospital')==path)
  groups[state].append(f'<li><a href="{path}">{name}</a> · {len(ids)}</li>')
  assert 'id="studies"' in h
  local='Local study team' in h
  main='Main study team' in h
  contact=('Use the local contact where listed. ' if local else '')+('For a main study contact, specify this hospital and ask to be connected to the local coordinator. ' if main else '')
  routes=[]
  for tag,label in [('Local study team','local'),('Main study team','central')]:
   count=h.count('<strong>'+tag+'</strong>')
   if count:routes.append(f'{count} with a {label} contact')
  note=f'Contact listings on {pretty} · '+', '.join(routes)+'. ' if routes else ''
  total=len(ids)
  listing=f'{total} breast cancer {"study lists" if total==1 else "studies list"} {name} in {state} in the {pretty} registry snapshot. This does not confirm an open place.'
  h=h.replace('<h2>Breast cancer trials</h2>',f'<h2>Breast cancer trials</h2><p>{listing} <a href="/sources/">How Eva checks sites</a></p>',1)
  hint=f'<aside class="wrap" data-eva-referral><h2>Enquiries at {name}</h2><p>{note}{contact}Ask whether this site is taking new participants and whether your oncologist needs to send a referral. Quote the study ID and confirm the campus before travelling.</p><p><a href="/questions/referral/">Referral questions</a> · <a href="/studies/{state.lower()}/">More studies in {state}</a> · <a href="{report}">Australian trial report</a></p></aside>'
  h=re.sub(r'<aside class="wrap" data-eva-referral>.*?</aside>','',h,flags=re.S)
  p.write_text(h.replace('<div class="band"><section class="wrap"><h2>Looking for more options?',hint+'<div class="band"><section class="wrap"><h2>Looking for more options?',1))
 for k,links in sorted(groups.items()):
  body+=f'<details><summary style="cursor:pointer;padding:12px 0">{states[k]} · {len(links)} centres</summary><ul>'+''.join(sorted(links))+'</ul></details>'
 write(report+'studies.csv','\n'.join(lines)+'\n')
 page(report,'Australian breast cancer trial locations and state coverage | Eva',desc,title,body+nav,{'@type':'Dataset','dateModified':stamp,'creator':{'@type':'Organization','name':'Eva Health'},'distribution':{'@type':'DataDownload','contentUrl':base+report+'studies.csv','encodingFormat':'text/csv'}})
 for path in ['guide','research','studies','guides/metastatic','studies/nsw']:
  p=root/path/'index.html'
  p.write_text(p.read_text().replace('</main>',nav+'</main>',1))
