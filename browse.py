import json,re
from pathlib import Path
def links():
    block=Path('landing.html').read_text().split('<!--DIRECTORY-->')[1]
    groups=[re.findall(r'<a href="([^"]+)">([^<]+)</a>',part) for part in block.split('</section>')[:2]]
    assert [len(g) for g in groups]==[6,6]
    return groups
def dropdown(forum=False):
    js=Path('dropdown.js').read_text().replace('EVA_LINKS',json.dumps(links(),ensure_ascii=False))
    css=json.dumps(Path('dropdown.css').read_text())
    return js if forum else ';(()=>{const style=document.createElement("style");style.textContent='+css+';document.head.append(style);'+js+'})();'

def explorer(root):
    import csv,collections
    def load(name):return json.loads(Path(name+'.json').read_text())
    stats=load('incidence')
    counts=collections.defaultdict(set)
    with (root/'tools/trial-access/sites.csv').open() as f:
        for row in csv.DictReader(f):counts[row['state']].add(row['study_id'])
    studies=json.loads((root/'studies.json').read_text())
    areas={k:len(v) for k,v in sorted(counts.items(),key=lambda x:-len(x[1]))}
    roles=collections.Counter(role for item in load('care-data') for role in item['roles'])
    catalogue=load('anzctr-catalogue')
    data=dict(links=sum(links(),[]),areas=areas,allTrials=len(set.union(*counts.values())),date=studies['asOf'],stats=stats,
        roles=dict(roles.most_common(4)),answers=[r['summary'] for r in load('frontier-data')['sections']],sections=[r['heading'] for r in load('frontier-data')['sections']],
        topics=dict(collections.Counter(s['category'] for s in studies['studies'])),
        catalogue=len(catalogue['studies']),support=len(load('resource-data')['resources']))
    (root/'explore.js').write_text(Path('explore.src.js').read_text().replace('EVA_DATA',json.dumps(data,ensure_ascii=False)))
