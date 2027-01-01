"""Compile public BreastScreen location snapshots, keeping locality points distinct."""
from pathlib import Path
from zipfile import ZipFile
import csv,json,sys,collections,re,statistics
from bs4 import BeautifulSoup
D=Path(sys.argv[1])
sites=[]
def add(st,name,address,y,x,mobile=False,url='',area=False,call=False):
 y,x=float(y),float(x)
 if not (-44<y<-9 and 111<x<155):
  print('Skipped coordinate',st,name,y,x);return
 sites.append([st,name.strip(),' '.join(address.split()),round(y,5),round(x,5),int(mobile),url,int(area),int(call)])
nsw=json.loads((D/'www.breastscreen.nsw.gov.au.locations').read_text())
assert len(nsw['hits'])==nsw['totalMatching']
for r in nsw['hits']:
 d=r['metaData']
 def val(k):return d[k]['stringValue'] or ''
 add('NSW',r['title'],val('lookupAddress') or BeautifulSoup(val('address'),'html.parser').get_text(' ',strip=True),*val('coordinates').split(','),val('locationType')=='Mobile Van','https://www.breastscreen.nsw.gov.au'+r['url'],call=not d['bookNowAvailable']['booleanValue'] or 'Aboriginal' in val('openingHours'))
for r in json.loads((D/'www.breastscreen.org.au.json').read_text())['LocationList']:
 # The Victorian directory explicitly calls this BreastScreen NSW. Deduplicate only
 # this exact source and address, never merely nearby points or similar names.
 if r['Link']=='/locations/albury-wodonga-health-breastscreen-nsw':
  norm=lambda x:re.sub(r'[^a-z0-9]','',x.lower()).replace('australia','')
  if norm(r['FullAddress'])==norm('647 Dean Street, Albury, NSW 2640') and any(a[0]=='NSW' and a[1]=='Albury Wodonga' and norm(a[2])==norm(r['FullAddress']) for a in sites):continue
  raise ValueError('Albury cross-border directory address changed; reconcile before publishing')
 add('VIC',r['Title'],r['FullAddress'].removesuffix(', Australia'),r['Lat'],r['Lng'],'-van' in r['MapPin']['url'],'https://www.breastscreen.org.au'+r['Link'])
for r in csv.DictReader((D/'qcsv').open(encoding='cp1252')):
 m=r['Type']!='Fixed Site'
 if m and re.search('202[0-5]',r['Site Dates']) and not re.search('202[678]',r['Site Dates']):continue
 if r['NAMEID']=='maryborough' and r['Latitude'].startswith('25.'):r['Latitude']='-'+r['Latitude']
 add('QLD',r['Site Name'],', '.join(r[k] for k in ['Building Name','Address Line 1','Address Line 2','Suburb'] if r[k].strip()),r['Latitude'],r['Longitude'],m,'https://www.breastscreen.qld.gov.au/find-a-location/'+r['NAMEID'])
for group,data in json.loads((D/'saloc').read_text()).items():
 for r in data['data']:
  if r['lat'] and r['lng']:add('SA',r['title'],', '.join(filter(None,r['addressLines'])),r['lat'],r['lng'],group!='fixed','https://www.breastscreen.sa.gov.au/our-locations')
geo={}
post=collections.defaultdict(list)
for l in ZipFile(D/'geozip').read('AU.txt').decode().splitlines():
 a=l.split('\t')
 if len(a)<12 or not a[9]:continue
 point=tuple(map(float,a[9:11]))
 geo.setdefault((a[4],a[2].upper(),a[1]),point)
 post[a[1]].append(point)
centres={k:[round(statistics.median(c),5) for c in zip(*v)] for k,v in post.items() if re.fullmatch('[0-9]{4}',k)}
def area(st,name,town,pc,addr='',mobile=False):
 point=next((p for (k,t,z),p in geo.items() if k==st and t==town.upper() and (not pc or pc==z)),None)
 if not point and not pc: print('No town',town);return
 add(st,name,addr,*(point or centres[pc]),mobile,'https://www.breastscreen.health.wa.gov.au/Waiting-times' if st=='WA' else '',True)
for row in [
 ('ACT','Belconnen Health Centre','Belconnen','2617'),('ACT','Phillip Health Centre','Phillip','2606'),
 ('NT','Casuarina Health Services Centre','Casuarina','0810','Level 1, 9 Scaturchio Street, Casuarina'),
 ('NT','Palmerston Health Precinct','Palmerston','0830','Gurd and Roystonea avenues, Palmerston'),
 ('NT','Eurilpa House','Alice Springs','0870','25 Todd Street, Alice Springs'),
 ('TAS','Hobart','Hobart','7000','Level 4, 25 Argyle Street, Hobart'),
 ('TAS','Launceston','Launceston','7250','Queen Victoria Complex, 7 High Street, Launceston')]:area(*row)
for line in """Albany|Yakamia|6330|2/2 Barnesby Drive
Bunbury|South Bunbury|6230|Unit 1, 138 Spencer Street
Cannington|Beckenham|6107|Unit 15, Centuria Cannington, 1490 Albany Highway
Cockburn|Success|6164|Cockburn Integrated Health and Community Facility, Suite 4
East Perth|East Perth|6004|Ground floor, 63 Adelaide Terrace
Joondalup|Edgewater|6027|57 Joondalup Drive
Mandurah|Mandurah|6210|Level 1, Suite 3, 61 Sutton Street
Midland|Midland|6056|14/27 Old Great Northern Highway
Mirrabooka|Mirrabooka|6061|1/31 Yirrigan Drive
Padbury|Padbury|6025|Unit 8/6 Blackwattle Parade
Rockingham|Rockingham|6168|Unit 2, 12 Leghorn Street""".splitlines():
 name,town,pc,addr=line.split('|');area('WA',name,town,pc,addr+', '+town)
mobile=False
for tr in BeautifulSoup((D/'wa').read_text(),'html.parser').select('tr'):
 town=tr.find(['th','td']).get_text(strip=True).replace(' MOBILE','').title()
 if 'Mobile Clinics' in town:mobile=True
 elif mobile:area('WA',town,town,None,mobile=True)
print(collections.Counter((r[0],r[5]) for r in sites))
assert len(sites)>550 and len(centres)>2500
Path('screening-map/sites.json').write_text(json.dumps(dict(asOf='2027-01-01',postcodes=centres,sites=sites),ensure_ascii=False,separators=(',',':')))
# Local context for the distance map. Skip non-geographic post-office codes.
towns=sorted({(town.title(),round(y,4),round(x,4)) for (_,town,z),(y,x) in geo.items() if -44<y<-9 and 111<x<155 and len(town)<24 and not town.endswith((' DC',' BC',' MC',' LPO'))})
Path('screening-map/towns.json').write_text(json.dumps(towns,ensure_ascii=False,separators=(',',':')))
