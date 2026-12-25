"""Render the source directory and plain-language evidence report from reviewed snapshots."""
from html import escape as e
from pathlib import Path
import json,re,shutil
topics={'screening':'Symptoms & screening','diagnosis':'Just diagnosed','treatment':'Treatment','advanced':'Cancer that has spread (stage 4)','support':'Talk to someone','costs':'Money & travel','life':'Daily life','family':'Family & carers','trials':'Clinical trials','language':'Translated information','first':'First Nations support','access':'Access to services','local':'Local services'}
def build_resources(page,write,root,base):
 shutil.copy('library.css',root)
 shutil.copytree('source-marks',root/'source-marks')
 data=json.loads(Path('resource-data.json').read_text())
 data['topics']=topics
 rows=data['resources']
 report=json.loads(Path('frontier-data.json').read_text())
 assert len(set(r['url'] for r in rows))==len(rows)
 assert all(r['url'].startswith('https://') and set(r['tags'])<=topics.keys() for r in rows)
 common='<link rel="stylesheet" href="/library.css">'
 reportURL='/research/state-of-breast-cancer/'
 body=common+'''<p class="lead">Find Australian services for yourself or someone you care about.</p>
 <div class="call"><strong>Want to talk?</strong> <span>Cancer Council <a href="tel:131120">13 11 20</a></span> <span>BCNA <a href="tel:1800500258">1800 500 258</a></span></div>
 <small><a href="https://www.tisnational.gov.au/en/Who/We-speak-your-language/TIS-Multilingual-support">Interpreter help</a> · Opening hours vary. <a href="https://www.bcna.org.au/helpline/">BCNA hours and callbacks</a>.</small>
 <div id="controls" hidden><div class="lookup"><input type="search" placeholder="Try “travel”, “nurse” or “NSW”" aria-label="Search resources" id="findResource" autocomplete="off"><select aria-label="Jump to a topic" id="resourceTopic"><option value="">All topics</option>'''+''.join(f'<option value="{k}">{e(t)}</option>' for k,t in topics.items())+'''</select></div>
 <div class="guideBar"><span id="found" role="status"></span><button type="button" id="resetResources">Clear filters</button></div></div>
 <div class="services">'''
 schema=[]
 for i,r in enumerate(rows):
  org=e(r['org'])
  mark=r.get('logo')
  if mark:assert (root/'source-marks'/mark).is_file()
  img=f'<img loading="lazy" alt="" width="95" height="42" src="/source-marks/{e(mark)}">' if mark else ''
  phone=r.get('phone')
  number=''.join(c for c in phone if c.isdigit()) if phone else ''
  call=f'<a href="tel:{number}">Call {e(phone)}</a>' if number else ''
  link=e(r['url'])
  text=e(r['title'])
  body+=f'''<article data-priority="{e(r.get('priority',''))}" data-tags="{' '.join(r['tags'])}" data-words="{e(r['keywords'])}">
  <div class="by">{img}<span>{org}</span></div><h2>{text}</h2><p>{e(r['desc'])}</p>
  <div class="visit"><a aria-label="{text} — {org}" href="{link}">Read more →</a>{call}</div></article>'''
  schema.append({'@type':'ListItem','position':i+1,'name':r['title']+' — '+r['org'],'url':r['url']})
 body+='''</div><button class="cta" id="moreResources" hidden>Show more</button>
 <p id="noResources" hidden>Try one word or clear the filters. For help finding a service, call Cancer Council on <a href="tel:131120">13 11 20</a>.</p>
 <div class="nextRead"><a href="/research/state-of-breast-cancer/">Where breast cancer treatment is heading →</a><a href="/tools/appointment-questions/">Prepare for an appointment →</a><a href="/tools/travel-costs/">Estimate travel costs →</a></div>
 <details><summary>How we chose these resources</summary><p>Eva selected Australian patient information, advocacy groups and practical services. We checked source pages on 23 December 2026 and wrote short summaries. This directory is selective and has no paid placements. Check service areas, eligibility and fees with the provider.</p>
 <p>Names and logos identify sources. They belong to their owners and do not imply a partnership or endorsement. This guide has not been independently clinically reviewed.</p><a href="resources.json">Directory data (JSON)</a></details>
 <script src="resources.js" defer></script>'''
 write('/resources/resources.json',json.dumps(data,ensure_ascii=False,indent=2))
 shutil.copy('resources.js',root/'resources')
 page('/resources/','Breast cancer support and patient resources in Australia | Eva','Find breast cancer nurses, peer support, financial assistance, treatment information and advocacy groups across Australia.','Breast cancer support and resources',body,{'@type':'CollectionPage','mainEntity':{'@type':'ItemList','itemListElement':schema}})
 title=report['title']
 sections=report['sections']
 ids=['diagnosis','hormone-sensitive','her2-positive','her2-low','triple-negative','radiation','access']
 assert len(ids)==len(sections)
 body=common+f'''<div class="reader"><p class="lead">{e(report['summary'])}</p><small>Australia · Sources checked 23 December 2026 · No independent clinical review</small>
 <eva-explorer single="8"></eva-explorer><script defer src="/explore.js"></script><details id="topics" tabindex="-1"><summary>All research topics</summary><ol>'''+''.join(f'<li><a href="#{key}">{e(s["heading"])}</a></li>' for key,s in zip(ids,sections))+'''</ol></details>'''
 links=set()
 for key,s in zip(ids,sections):
  s['url']=base+reportURL+'#'+key
  body+=f'<section id="{key}"><h2>{e(s["heading"])}</h2><p class="answer">{e(s["summary"])}</p>'
  for paragraph in s['body']:
   text=e(paragraph)
   for prefix in ('Treatment used today','What researchers are testing','Trial result'):
    if text.startswith(prefix+'. '):text='<strong>'+prefix+'</strong> · '+text[len(prefix)+2:]
   for nct in set(re.findall('NCT[0-9]{8}',text)):
    path='/studies/'+nct.lower()+'/'
    if (root/path.strip('/')/'index.html').is_file():text=text.replace(nct,f'<a href="{path}">{nct}</a>')
   body+='<p>'+text+'</p>'
  body+='<details><summary>View sources</summary><div class="citations">'
  for ref in s['sources']:
   assert ref['url'].startswith('https://')
   links.add(ref['url'])
   body+=f'<a href="{e(ref["url"])}">{e(ref["name"])} →</a>'
  body+='</div></details><a href="#topics">Back to topics ↑</a></section>'
 body+='<h2 id="questions">Questions for my cancer team</h2><ul>'+''.join('<li>'+e(q)+'</li>' for q in report['questions'])+'</ul>'
 body+='''<div class="nextRead"><a href="/tools/appointment-questions/">Make a question list →</a><a href="/resources/">Find support →</a><a href="/studies/">Explore Australian studies →</a></div>
 <p>Download the report in <a href="report.md">Markdown</a> or <a href="report.json">JSON</a>.</p></div>'''
 page(reportURL,title+' | Eva',report['summary'],title,body,{'@type':'Article','headline':title,'datePublished':report['dateChecked'],'author':{'@type':'Organization','name':'Eva Health','url':base+'/'},'citation':sorted(links),'inLanguage':'en-AU','hasPart':[{'@type':'WebPageElement','name':s['heading'],'url':s['url'],'description':s['summary']} for s in sections]})
 write(reportURL+'report.json',json.dumps(report,ensure_ascii=False,indent=2))
 md=['# '+title, 'Australia · 23 December 2026 · No independent clinical review', report['summary']]
 for section in sections:
  md+=['## '+section['heading'],section['summary'],*section['body'],'### Sources','\n'.join('- ['+r['name']+']('+r['url']+')' for r in section['sources'])]
 md+=['## Questions for my cancer team','\n'.join('- '+q for q in report['questions'])]
 write(reportURL+'report.md','\n\n'.join(md)+'\n')
