"""Reconcile provider directories. The public build reads only reviewed records."""
import json,re,subprocess,sys
from pathlib import Path
from urllib.parse import urljoin
from collections import Counter
ICON='https://iconcancercentre.com.au/centres/'
RAM='https://www.ramsayhealth.com.au/en/patients/services/cancer/'
def slug(x):return re.sub('[^a-z0-9]+','-',x.lower().replace("'",'')).strip('-')
def item(network,name,address,state,postcode,phone,source,services,code=None,planned=False):
    return dict(network=network,name=name,slug=code or slug(name),address=' '.join(address.split()),state=state,postcode=postcode,phone=phone,source=source,services=services,planned=planned)
def icon(raw):
    from bs4 import BeautifulSoup
    soup=BeautifulSoup(raw,'html.parser')
    for a in soup.select('.c-centre-summary'):
        label=a.h3.get_text(' ',strip=True)
        planned='coming soon' in label.lower()
        link=a.select_one('.c-centre-summary__main')['href']
        key=link.strip('/').split('/')[-1]
        address=a.address.get_text(' ',strip=True)
        if key=='ipswich':address=address.replace('Ipswich 4305','Ipswich QLD 4305')
        if key=='norwest' and 'NSW' not in address:address+=' NSW 2153'
        if key=='st-vincents-northside' and 'QLD' not in address:address+=' QLD 4032'
        state,pc=re.search(r'(ACT|QLD|VIC|NSW|TAS|WA|SA|NT)\s*(\d{4})',address).groups()
        phone=''
        if not planned:
            modal=a.find_previous(class_='c-modal')
            assert label in modal.get_text(' ',strip=True),label
            digits=re.sub(r'\D','',modal.select_one('[href^="tel"]')['href'])
            assert len(digits)==10
            phone=f'{digits[:2]} {digits[2:6]} {digits[6:]}'
        yield item('icon-cancer-centre','Icon Cancer Centre '+label.split(' - Coming')[0],address,state,pc,phone,urljoin(ICON,link),[t.get_text(' ',strip=True) for t in a.select('li')], 'icon-cancer-centre-'+key,planned)
def ramsay(raw):
    cards=json.JSONDecoder().raw_decode(raw[raw.index('[{"locationType":"Hospital"'):])[0]
    for c in cards:
        addr=', '.join(v for v in (c['address1'],c.get('address2'),c['suburb']) if v)
        yield item('ramsay-health-care',c['name'],addr+' '+c['state']+' '+c['postCode'],c['state'],c['postCode'],c['phoneNumber'],c['href'],['Cancer care directory'],{'John Flynn Private Hospital':'john-flynn-private-hospital'}.get(c['name']))
def get(url):
    return subprocess.check_output(['curl','--retry','1','--max-time','30','-fsSL',url]).decode()
if __name__=='__main__':
    old=json.loads(Path('oncology-centres.json').read_text())
    errors=[]
    for key,f,url in [('icon-cancer-centre',icon,ICON),('ramsay-health-care',ramsay,RAM)]:
        try:
            source=list(f(get(url)))
            assert source and len(source)>=.8*sum(x['network']==key for x in old)
            fresh={x['slug']:x for x in source}
            assert len(fresh)==len(source)
            before={x['slug']:x for x in old if x['network']==key}
            for key_slug in sorted(before.keys()|fresh.keys()):
                if before.get(key_slug)!=fresh.get(key_slug):errors.append(('check changes',key_slug,fresh.get(key_slug)))
            print(key,len(fresh))
        except Exception as exc:errors.append((key,'incomplete',str(exc)))
    print('Keep prior records until reviewed.',errors)
    if errors:sys.exit(1)
