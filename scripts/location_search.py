"""Export a private snapshot outside the checkout. Usage: python scripts/location_search.py OUT_DIR
Optional GSC_ACCESS_TOKEN needs webmasters.readonly. Never commit reports or tokens.
"""
import csv,json,os,re,sys,time,html
from datetime import datetime,timedelta
from zoneinfo import ZoneInfo
from pathlib import Path
from xml.etree import ElementTree
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from urllib.parse import quote

root=Path(__file__).resolve().parents[1]
site='sc-domain:evahealth.com.au'
token=os.getenv('GSC_ACCESS_TOKEN')
def post(url,payload):
    for i in range(3):
        try:
            req=Request(url,json.dumps(payload).encode(),{'Content-Type':'application/json','Authorization':'Bearer '+token})
            with urlopen(req,timeout=30) as response:return json.load(response)
        except HTTPError as err:
            if err.code not in [429,500,502,503,504] or i==2:raise
            time.sleep(2**(i+1))

def inventory():
    data={x['slug']:x for x in json.loads((root/'oncology-centres.json').read_text())}
    for k,x in json.loads((root/'genesis-centres.json').read_text()).items():
        data['genesiscare-'+k]=dict(x,network='genesiscare',name='GenesisCare '+x['name'])
    for loc in ElementTree.parse(root/'sitemap.xml').iterfind('.//{*}loc'):
        url=loc.text
        if not url.startswith('https://evahealth.com.au/hospitals/'):continue
        key=url.split('/')[-2]
        text=(root/'hospitals'/key/'index.html').read_text()
        name=html.unescape(re.sub('<[^>]*>','',re.search('<h1>(.*?)</h1>',text,re.S)[1])).strip()
        x=data.get(key,{})
        term=x.get('name',name)
        yield dict(network=x.get('network','other-hospital'),location=term,state=x.get('state',''),url=url,
                   target=term,trial_target=term+' breast cancer clinical trials',local_target=term+' '+x.get('state','Australia')+' contact',
                   canonical_ok=f'rel="canonical" href="{url}"' in text,google_status='Unavailable')

def analytics(end):
    api='https://www.googleapis.com/webmasters/v3/sites/'+quote(site,safe='')+'/searchAnalytics/query'
    rows={}
    for start in range(0,1000000,25000):
        page=post(api,dict(startDate=str(end-timedelta(days=27)),endDate=str(end),dataState='final',type='web',
            dimensions=['page','query'],dimensionFilterGroups=[dict(filters=[dict(dimension='country',operator='equals',expression='aus'),
            dict(dimension='page',operator='contains',expression='/hospitals/')])],rowLimit=25000,startRow=start)).get('rows',[])
        for r in page:rows[tuple(r['keys'])]=r
        if len(page)<25000:return rows
    raise RuntimeError('Incomplete query set')

def export(folder):
    assert not folder.resolve().is_relative_to(root),'Use a private output folder outside this repo'
    folder.mkdir(parents=True,exist_ok=True)
    today=datetime.now(ZoneInfo('Australia/Sydney')).date()
    end=datetime.now(ZoneInfo('America/Los_Angeles')).date()-timedelta(days=4)
    pages={p['url']:p for p in inventory()}
    summary=[]
    access=bool(token)
    try:
        if token:
            current=analytics(end)
            previous=analytics(end-timedelta(days=28))
            for pair in sorted(current.keys()|previous.keys()):
                url,q=pair
                if url not in pages:continue
                a,b=current.get(pair,{}),previous.get(pair,{})
                summary.append([url,q,a.get('clicks',''),a.get('impressions',''),a.get('ctr',''),a.get('position',''),b.get('position',''),round(b['position']-a['position'],2) if a and b else ''])
                if a and a['impressions']>pages[url].get('impressions',-1):
                    pages[url].update(top_query=q,impressions=a['impressions'],avg_position=a['position'])
    except Exception as err:print('Incomplete search analytics',type(err).__name__)
    for url,p in pages.items():
        p.update(date=today,window_end=end,top_query=p.get('top_query','No reported query' if token and 'previous' in locals() else 'Unavailable'))
        if not access:continue
        try:
            info=post('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',dict(inspectionUrl=url,siteUrl=site))['inspectionResult']['indexStatusResult']
            p.update(google_status=info['verdict'],coverage=info.get('coverageState',''),google_canonical=info.get('googleCanonical',''),last_crawl=info.get('lastCrawlTime',''))
        except HTTPError as err:
            if err.code in (401,403,429):access=False
        except Exception as err:print(url,type(err).__name__)
        time.sleep(.25)
    def write(name,rows):
        with (folder/name).open('w',encoding='utf-8-sig',newline='') as f:
            writer=csv.writer(f)
            for row in rows:writer.writerow([("'"+v if isinstance(v,str) and v.startswith(('=','+','-','@')) else v) for v in row])
    fields='date network location state url target trial_target local_target canonical_ok google_status coverage google_canonical last_crawl window_end top_query impressions avg_position'.split()
    write(f'Eva-Locations-{today}.csv',[fields]+[[p.get(k,'') for k in fields] for p in pages.values()])
    write(f'Eva-Keywords-{today}.csv',[['url','query','clicks','impressions','ctr','position','prior_position','position_gain']]+summary)
    print(len(pages),'locations,',len(summary),'queries,',sum(p['google_status']=='Unavailable' for p in pages.values()),'unavailable inspections')

if __name__=='__main__':export(Path(sys.argv[1]))
