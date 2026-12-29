from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin,urlparse
from xml.etree import ElementTree
import json
root=Path('public')
base='https://evahealth.com.au'
pages={item.text.removeprefix(base) for item in ElementTree.parse(root/'sitemap.xml').iterfind('.//{*}loc')}
def file(p):return root/(p.lstrip('/')+('index.html' if p.endswith('/') else ''))
class Links(HTMLParser):
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if t=='link' and a.get('rel')=='canonical':assert a['href']==base+path
  if t=='meta' and a.get('name')=='robots':assert 'noindex' not in a['content']
  if t=='script' and a.get('type')=='application/ld+json':self.schema=True
  if t=='a' and a.get('href'):
   u=urlparse(urljoin(base+path,a['href']))
   if u.netloc=='evahealth.com.au':
    assert file(u.path).is_file(),u
    if u.path in pages and not (u.path==path and u.fragment):edges[path].add(u.path)
 def handle_data(self,d):
  if getattr(self,'schema',False):
   self.schema=False
   assert json.loads(d)['url']==base+path
   self.valid=True
edges={p:set() for p in pages}
titles=set()
for path in pages:
 raw=file(path).read_text()
 assert raw.count('rel="canonical"')==1
 titles.add(raw.split('<title>')[1].split('</title>')[0])
 parser=Links()
 parser.feed(raw)
 assert parser.valid
assert len(titles)==len(pages)
seen={'/'}
for _ in range(6):seen.update(set.union(*(edges[p] for p in seen)))
assert seen==pages,pages-seen
records=json.loads((root/'studies.json').read_text())['studies']
for s in records:
 p=s['url'].removeprefix(base)
 assert p in pages and s['registry'] in file(p).read_text() and s['locations']
 hospitals={l['hospital'] for l in s['locations'] if l.get('hospital')}
 assert hospitals=={h for h in edges[p] if h.startswith('/hospitals/')},p
 assert hospitals=={h for h in pages if h.startswith('/hospitals/') and p in edges[h]},p
 related={t for t in edges[p] if t.startswith('/studies/nct')}
 assert p not in related and len(related)==min(3,sum(t['category']==s['category'] for t in records)-1),p
import networks
parents={networks.url(x):networks.route(x['network']) for x in networks.records()}
for h in pages:
 if h.startswith('/hospitals/') and 'data-centre-only' in file(h).read_text():
  parent='/genesiscare/' if h.startswith('/hospitals/genesiscare-') else parents[h]
  assert parent in edges[h] and h in edges[parent] and not any(t.startswith('/studies/nct') for t in edges[h]) and any(t.startswith('/studies/') for t in edges[h])
  assert not any(l.get('hospital')==h for s in records for l in s['locations'])
 elif h.startswith('/hospitals/'):
  assert any(t.startswith('/studies/nct') for t in edges[h]),h
assert 'noindex' in (root/'team.html').read_text()[:800]
for f in ('finder','trials','saved','recommended','quiz','trial'):assert 'noindex' in (root/(f+'.html')).read_text()[:800]
print(len(pages),'reachable unique URLs with canonical tags, unique titles and parsed JSON-LD;',len(records),'linked records')

# Google checks the source markup for the homepage verification tag.
home=file('/').read_text()
assert home.count('name="google-site-verification"') == 1
assert home.index('<head>') < home.index('<meta name="google-site-verification"') < home.index('</head>') < home.index('<body>')

# Check nested pages and redirects, even if excluded from the sitemap.
class Icons(HTMLParser):
 def __init__(self,page):
  super().__init__()
  self.url=base+'/'+page.relative_to(root).as_posix()
  self.links=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='link' and a.get('rel') in ('icon','apple-touch-icon'):
   self.links.append((a['rel'],urljoin(self.url,a['href'])))
expected=[('icon',base+'/favicon.png'),('icon',base+'/favicon.svg'),('apple-touch-icon',base+'/apple-touch-icon.png')]
for _,asset in expected:
 assert file(urlparse(asset).path).stat().st_size>0,asset
for page in root.rglob('*.html'):
 icons=Icons(page)
 icons.feed(page.read_text().split('</head>',1)[0].split('<body',1)[0])
 assert sorted(icons.links)==sorted(expected),(page,icons.links)

# Independent research library and forum language integrity cannot disappear on rebuild.
import re,hashlib,base64
evidence='/research/treatment-evidence/'
assert evidence in pages and all(evidence in edges[p] for p in ('/research/','/treatments/'))
langhash=base64.b64encode(hashlib.sha256((root/'language.js').read_bytes()).digest()).decode()
for shell in [root/'404.html',*sorted((root/'community').rglob('*.html')),*sorted((root/'c').rglob('*.html'))]:
 assert re.search(r'src="/language.js\?v=[^"]+" integrity="sha256-([^"]+)"',shell.read_text())[1]==langhash,shell
