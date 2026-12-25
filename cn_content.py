"""Pin each bilingual patient brief to a reviewed English source version."""
import json,hashlib
from pathlib import Path

def load(f):return json.loads(Path(f+'.json').read_text())
def digest(obj):return hashlib.sha256(json.dumps(obj,sort_keys=True,ensure_ascii=False).encode()).hexdigest()
def sources():
    reviews=load('review')
    briefs=load('eligibility-briefs')
    fingerprint=load('scripts/anzctr-briefs')
    for s in load('au')['studies']+load('anzctr')['studies']:
        sid=s['id']
        r=reviews.get(sid,{})
        b=briefs.get(sid,{})
        t=r.get('takeaways',{})
        fields=[b.get('overview') or s.get('overview') or t.get('what'), b.get('include') or s.get('inclusion') or t.get('who'), b.get('exclude') or s.get('exclusion')]
        fields=[' '.join(x) if isinstance(x,list) else x for x in fields]
        raw=[s.get(k) for k in ('title','updated','summary','criteria','age','sex')]
        if sid.startswith('ACTRN'):
            raw.append(next((v[0] for v in fingerprint.values() if v[1]==s['name']),None))
        rule=r.get('rule','')
        yield sid,dict(en=fields,source=digest([raw,fields,rule,r.get('conditionalAge')]),age=s['age'],rule=rule,conditional=bool(r.get('conditionalAge')))
def valid(row,s):
    return row and row['source']==s['source'] and all(s['en']) and all(len(row[k])==3 and all(row[k]) for k in ('hans','hant'))
def status(row,lang):
    version=digest([row['source'],lang,row[lang]])
    return any(a.get('version')==version and a.get('reviewer') and a.get('date') and a.get('decision')=='approved' for a in row.get('reviews',[]))
if __name__=='__main__':
    table=load('translations/briefs')
    current=dict(sources())
    stale=[k for k,v in current.items() if not valid(table.get(k),v)]
    print('Records',len(current),'Missing or stale',stale,'Retired',sorted(table.keys()-current.keys()))
    if stale:raise SystemExit(1)
