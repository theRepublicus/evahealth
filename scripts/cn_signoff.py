"""Stage one clinician-attested brief in a review branch. Never run unattended."""
import sys,json,argparse,re,datetime
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from cn_content import sources,load,digest,valid
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('export')
p.add_argument('study')
p.add_argument('--reviewer',required=True)
p.add_argument('--attestation',required=True,type=int,help='Verified GitHub review PR number')
args=p.parse_args()
table=load('translations/briefs')
row=table[args.study]
src=dict(sources())[args.study]
doc,=[d for d in json.loads(Path(args.export).read_text()) if d['id']==args.study]
if not (valid(row,src) and doc['source']==src['source'] and doc['en']==src['en']
        and doc['status']=='Ready for sign-off' and args.reviewer.strip()
        and doc['reviewer']==args.reviewer and args.attestation>0):
    sys.exit('Missing decision, reviewer mismatch or changed source')
for lang in ['hans','hant']:
    values=doc[lang]
    if not isinstance(values,list) or len(values)!=3 or not all(isinstance(v,str) and re.search('[一-鿿]',v) for v in values):
        sys.exit('Invalid translation')
    row[lang]=values
    row.setdefault('reviews',[]).append(dict(version=digest([row['source'],lang,values]),lang=lang,
        decision='approved',date=datetime.date.today().isoformat(),reviewer=args.reviewer,pr=args.attestation))
Path('translations/briefs.json').write_text(json.dumps(table,ensure_ascii=False,indent=2)+'\n')
