"""Build the offline review workbook. Never put raw drafts under the web root."""
import sys,json,html
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from cn_content import sources,load,valid
private=Path(sys.argv[1])
output=Path(sys.argv[2]).resolve()
assert not output.is_relative_to(Path.cwd())
table=load('translations/briefs')
docs=[]
for sid,src in sources():
 row=table[sid]
 assert valid(row,src)
 draft=json.loads((private/(sid+'.json')).read_text())
 assert draft['id']==sid
 assert set(x[0] for x in draft['lines'])=={'summary','inclusion','exclusion'}
 assert all(all(x[1:4]) for x in draft['lines'])
 docs.append(dict(id=sid,source=src['source'],en=src['en'],hans=row['hans'],hant=row['hant'],full=draft['lines'],raw=draft['version'],status='Pending',notes='',reviewer=''))
assert len(docs)==len(table)
template=Path('scripts/cn_review.html.in').read_text()
output.write_text(template.replace('REVIEW_DATA',json.dumps(docs,ensure_ascii=False).replace('<','\\u003c')))
print(len(docs),sum(len(d['full']) for d in docs))
