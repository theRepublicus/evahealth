"""Fetch ANZCTR's two official Excel searches, reconcile registrations, publish only public fields."""
import hashlib,collections,datetime as dt,difflib,io,json,os,re,subprocess,tempfile,zipfile
from pathlib import Path
from zoneinfo import ZoneInfo
import openpyxl

ROOT=Path(__file__).resolve().parents[1]
CT='https://clinicaltrials.gov/api/v2/studies?query.cond=Breast%20Cancer&query.locn=Australia&filter.overallStatus=RECRUITING&pageSize=1000&countTotal=true&fields=NCTId,BriefTitle,OfficialTitle,Acronym,OrgStudyId,SecondaryId,LocationCountry,LocationStatus,Condition'
TODAY=dt.datetime.now(ZoneInfo('Australia/Sydney')).date()
clean=lambda s:' '.join(str(s or '').split())
norm=lambda s:re.sub('[^a-z0-9]','',clean(s).lower())
day=lambda x:x.date().isoformat() if isinstance(x,dt.datetime) else ''
def download(folder):
 from playwright.sync_api import sync_playwright
 with sync_playwright() as p:
  opts={'executable_path':os.environ['CHROMIUM']} if os.getenv('CHROMIUM') else {}
  if os.getenv('HTTPS_PROXY'):opts['proxy']={'server':os.environ['HTTPS_PROXY']}
  browser=p.chromium.launch(**opts)
  for name in ('breast','coded'):
   page=browser.new_page()
   page.set_default_timeout(120000)
   page.route('**/*',lambda r:r.abort() if r.request.resource_type in ('image','font','media') else r.continue_())
   page.goto('https://www.anzctr.org.au/TrialSearch.aspx',wait_until='domcontentloaded')
   page.locator('#ctl00_body_pnlHeader').click()
   page.select_option('#ctl00_body_registryRdBtnLst','ANZCTR')
   if name=='breast':page.fill('#ctl00_body_searchTxtBx','breast')
   else:
    page.select_option('#ctl00_body_conditionCategoryDrpDwnLst','Cancer')
    page.select_option('#ctl00_body_conditionCodeDrpDwnLst',label='Breast')
   page.click('#ctl00_body_btnSearch')
   count=int(page.locator('#ctl00_body_resultCountLbl').inner_text().split(':')[-1].strip().replace(',',''))
   with page.expect_download() as dl:page.click('#ctl00_body_btnDownload')
   dl.value.save_as(folder/(name+'.xls'))
   if len(read(folder/(name+'.xls')))!=count:raise ValueError('Incomplete ANZCTR export')
   page.close()
  browser.close()
 subprocess.run(['curl','--retry','3','--max-time','120','-fsSL',CT,'-o',str(folder/'ct.json')],check=True)

def read(path):
 with zipfile.ZipFile(path) as z:
  book,=[f for f in z.namelist() if f.endswith('.xlsx')]
  w=openpyxl.load_workbook(io.BytesIO(z.read(book)),read_only=True,data_only=True)
  trial=w['TRIAL'].values
  cols=list(next(trial))
  if len(cols)!=65 or cols[51]!='RECRUITMENT STATUS' or cols[56]!='RECRUITMENT STATE' or cols[1]!='ACTRN':raise ValueError('Changed export schema')
  rows={x[0]:(x,collections.defaultdict(list)) for x in trial}
  for tab in ['HEALTH CONDITION','CONDITION  CODE','HOSPITAL','POSTCODE','ADDITIONAL TRIAL IDENTIFIERS','INTERVENTION CODE']:
   for k,*v in list(w[tab].values)[1:]:
    if clean(v[-1]):rows[k][1][tab].append(clean(v[-1]))
  w.close()
  return rows

def state(z):
 n=int(z)
 if 2600<=n<=2618 or 2900<=n<=2920:return 'ACT'
 if 800<=n<900:return 'NT'
 if 2000<=n<8000:return ['NSW','VIC','QLD','SA','WA','TAS'][n//1000-2]
 return ''
def sites(d,states):
 places={}
 for p in d['POSTCODE']:
  z,_,city=p.partition(' - ')
  if re.fullmatch(r'\d{4}',z) and city:places.setdefault(city.casefold(),set()).add(z)
 out=[]
 for h in dict.fromkeys(d['HOSPITAL']):
  name,sep,city=h.rpartition(' - ')
  if not sep:name,city=h,''
  codes=places.get(city.casefold(),set())
  z=next(iter(codes)) if len(codes)==1 else ''
  st=state(z) if z else (states[0] if len(states)==1 and not places else '')
  if st and st not in states:st=z=''
  out.append(dict(name=name,city=city,state=st,zip=z))
 for st in states:
  if not any(l['state']==st for l in out):out.append(dict(name='Study site',city='',zip='',state=st))
 return out or [dict(name='Study site',city='Australia',zip='',state='')]

# Reviewed hospital identities for PaxPlus-ABC. The registration's QLD-only
# state header conflicts with its named ACT and NSW hospitals. Directory sources
# establish identity/location only; none is a coordinator recruitment response.
PAX_ID='ACTRN12624001340527'
PAX_URL='https://anzctr.org.au/Trial/Registration/TrialReview.aspx?ACTRN='+PAX_ID
PAX_HOSPITALS={
 'Royal Brisbane & Womens Hospital - Herston':('QLD','', 'https://metronorth.health.qld.gov.au/rbwh/contact-us'),
 'Sunshine Coast University Hospital - Birtinya':('QLD','', 'https://www.sunshinecoast.health.qld.gov.au/hospitals-and-health-centres/sunshine-coast-university-hospital'),
 'Gold Coast University Hospital - Southport':('QLD','', 'https://goldcoast.health.qld.gov.au/hospitals-and-health-centres/gold-coast-university-hospital'),
 'The Canberra Hospital - Garran':('ACT','2605', PAX_URL),
 'Lake Macquarie Private Hospital - Gateshead':('NSW','2290', 'https://www.lakemacquarieprivate.com/About-Us/Contact-Us')
}
def pax_evidence(raw,d,states,registered):
 from html.parser import HTMLParser
 class PublicFields(HTMLParser):
  def __init__(self):
   super().__init__();self.fields={};self.key=None
  def handle_starttag(self,tag,attrs):
   if tag=='span':
    self.key=dict(attrs).get('id')
    if self.key:self.fields.setdefault(self.key,'')
  def handle_endtag(self,tag):
   if tag=='span':self.key=None
  def handle_data(self,data):
   if self.key:self.fields[self.key]+=data
 parser=PublicFields()
 parser.feed(raw.decode('utf-8') if isinstance(raw,bytes) else raw)
 read=lambda key:clean(parser.fields[key])
 raw_states=read('ctl00_body_CXRECRUITMENTSTATE')
 values=lambda suffix:[clean(v) for k,v in parser.fields.items() if k.endswith(suffix) and '_lbl_' not in k and '_query_' not in k and clean(v)]
 hospitals=values('_CXHOSPITAL')
 postcodes=values('_CXPOSTCODE')
 date=lambda x:dt.datetime.strptime(x,'%d/%m/%Y').date().isoformat()
 if (states!=['QLD'] or raw_states!='QLD' or set(hospitals)!=set(PAX_HOSPITALS)
     or set(d['HOSPITAL'])!=set(hospitals) or set(postcodes)!={'2605 - Garran','2290 - Gateshead'}
     or set(d['POSTCODE'])!=set(postcodes) or date(read('ctl00_body_CXAPPROVALDATE'))!=registered):
  raise ValueError('PaxPlus-ABC location evidence changed; review before publishing')
 updated=date(read('ctl00_body_CXUPDATEDATE'))
 if not registered<=updated<=TODAY.isoformat():raise ValueError('Invalid PaxPlus-ABC update date')
 locations=[]
 for hospital,(st,z,source) in PAX_HOSPITALS.items():
  name,city=hospital.rsplit(' - ',1)
  locations.append(dict(name=name,city=city,state=st,zip=z,stateConflict=st not in states,identitySource=source))
 return dict(registered=registered,registryUpdated=updated,locationEvidence=dict(source=PAX_URL,checked=TODAY.isoformat(),states=states,hospitals=hospitals,postcodes=postcodes),sites=locations)

def index_ct(raw,existing):
 if len(raw['studies'])!=raw.get('totalCount') or len(raw['studies'])<len(existing)*.75:raise ValueError('Incomplete ClinicalTrials.gov response')
 ids,titles,acronyms={},{},{}
 for s in existing:
  ids[s['id'].lower()]=s['id'];titles[norm(s['title'])]=s['id']
 for study in raw['studies']:
  m=study['protocolSection']['identificationModule'];key=m['nctId']
  if not re.fullmatch(r'NCT[0-9]{8}',key):raise ValueError('Invalid NCT identifier')
  ids[norm(key)]=key
  for a in [m.get('orgStudyIdInfo',{}),*m.get('secondaryIdInfos',[])]:
   v=norm(a.get('id'))
   if len(v)>=6 and re.search(r'\d',v):ids[v]=key
   for v in re.findall(r'\bACTRN[\s-]*[0-9]{14}\b',str(a.get('id','')),re.I):ids[norm(v)]=key
  for k in ['briefTitle','officialTitle']:
   if m.get(k):titles[norm(m[k])]=key
  if len(norm(m.get('acronym')))>=5:acronyms[norm(m['acronym'])]=key
 return ids,titles,acronyms

def match(key,x,d,index):
 ids,titles,acronyms=index
 for code in [key,x[6],*d['ADDITIONAL TRIAL IDENTIFIERS']]:
  if norm(code) in ids:return ids[norm(code)],'identifier'
  for n in re.findall(r'\bNCT[\s-]*\d{8}\b',str(code),re.I):
   if norm(n) in ids:return ids[norm(n)],'identifier'
 for title in [x[4],x[5]]:
  t=norm(title)
  if t in titles:return titles[t],'title'
  if len(t)>45:
   close=difflib.get_close_matches(t,titles,n=1,cutoff=.92)
   if close:return titles[close[0]],'review similar title'
 if norm(x[7]) in acronyms:return acronyms[norm(x[7])],'review acronym'
 return None,None

# These are separate phases, formulations, comparison arms, protocols or populations.
DISTINCT=set(tuple('ACTRN'+v for v in pair.split()) for pair in [
 '12625000163404 12625000312448','12619000961145 12619001623189','12615001364561 12621000515897',
 '12607000025437 12606000510549','12607000034437 12607000035426','12606000534583 12607000035426',
 '12606000534583 12607000034437','12606000233527 12609000809235'])
CROSSWALK={'ACTRN12625001091493':'NCT07527819','ACTRN12618000463279':'NCT05072314',
 'ACTRN12626000679381':'NCT07608848','ACTRN12625001342404':'NCT07341737'}
# Ancillary studies already require participation in their parent study.
PARENTS={'ACTRN12626000575336':'NCT05072314','ACTRN12625001038482':'NCT05866458'}

def compile_feed(folder):
 broad=read(folder/'breast.xls')
 coded=read(folder/'coded.xls')
 if len(broad)<900 or len(coded)<480:raise ValueError('Unexpected export size')
 ct=json.loads((folder/'ct.json').read_text())
 existing=json.loads((ROOT/'au.json').read_text())['studies']
 idx=index_ct(ct,existing)
 archive=[];active=[];held=[];seen=set()
 briefs=json.loads((ROOT/'scripts/anzctr-briefs.json').read_text())
 for k,(x,d) in sorted({**broad,**coded}.items(),reverse=True):
  if 'Australia' not in x[55].split(','):continue
  if k not in coded and not re.search(r'breast.{0,20}(cancer|carcinoma|neoplas|malign|tumou?r)|\b(TNBC|DCIS)\b',clean(x[4])+' '+clean(x[5])+' '+' '.join(d['HEALTH CONDITION']),re.I):continue
  key='ACTRN'+str(x[1])
  if not re.fullmatch('ACTRN[0-9]{14}',key) or not x[4] or not day(x[3]):raise ValueError('Invalid registration '+key)
  if key in seen:raise ValueError('Repeated registration '+key)
  seen.add(key)
  hit,reason=match(key,x,d,idx)
  if (key,hit) in DISTINCT:hit=None
  if key in CROSSWALK and norm(CROSSWALK[key]) in idx[0]:hit,reason=CROSSWALK[key],'cross-registration'
  if hit:
   held.append(dict(id=key,match=hit,reason=reason));continue
  for title in (x[4],x[5]):
   if title:idx[1][norm(title)]=key
  for v in [x[6],*d['ADDITIONAL TRIAL IDENTIFIERS']]:
   if len(norm(v))>=6 and re.search('[0-9]',v):idx[0][norm(v)]=key
  states=list(dict.fromkeys(clean(x[56]).split(','))) if x[56] else []
  if not set(states)<=set('ACT NSW QLD TAS VIC WA NT SA'.split()):raise ValueError('Unknown state')
  status=clean(x[51]);registered=day(x[3]);end=day(x[44]);last=day(x[49])
  # Keep old or contradictory recruitment flags searchable but out of default recommendations.
  flags=[]
  if key in PARENTS:flags.append('Check linked registration '+PARENTS[key])
  if status!='Recruiting':flags.append('Not recruiting')
  if x[60]!='Approved':flags.append('Check ethics approval')
  if not states:flags.append('No recruitment state supplied')
  if x[45]:flags.append('Actual end recorded '+day(x[45]))
  if x[50]:flags.append('Actual last visit recorded '+day(x[50]))
  if last and last<TODAY.isoformat():flags.append('Anticipated last visit passed '+last)
  if end and end<TODAY.isoformat():flags.append('Anticipated end passed '+end)
  if not end and (TODAY-x[3].date()).days>1095:flags.append('No anticipated end and registered over 1,095 days ago')
  current=not flags
  archive.append(dict(id=key,title=clean(x[4]),registered=registered,states=states,status=status,parent=PARENTS.get(key),
    end=end,current=bool(current),sponsor=clean(x[58])))
  if status=='Recruiting' and flags:archive[-1]['reviewReasons']=flags
  if not current:continue
  pax={}
  if key==PAX_ID:
   raw=subprocess.check_output(['curl','--retry','3','--max-time','60','-fsSL',PAX_URL])
   pax=pax_evidence(raw,d,states,registered)
   archive[-1].update({k:v for k,v in pax.items() if k!='sites'})
  age=[int(x[i]) if x[i+1]=='Years' and str(x[i]).isdigit() else None for i in [13,15]]
  brief=briefs.get(str(k))
  fingerprint=hashlib.sha256(json.dumps([clean(x[i]) for i in [4,12,19,61]]).encode()).hexdigest()
  if brief and brief[0]!=fingerprint:brief=None
  start=day(x[43]) or day(x[42])
  if not brief:print('Needs eligibility review',key,k,fingerprint)
  active.append(dict(id=key,title=clean(x[4]),name=brief[1] if brief else clean(x[4]),
    inclusion=brief[2] if brief else '',exclusion=brief[3] if brief else '',
    overview=brief[4] if brief else clean(x[4]),updated=registered,conditions=d['HEALTH CONDITION'] or ['Breast cancer'],
    age=age,sex=clean(x[17]),sponsor=clean(x[58]),phase=clean(x[29]) if x[29] not in ('','Not Applicable') else clean(x[20]),
    start=dict(date=start,type='ACTUAL' if x[43] else 'ESTIMATED'),sites=sites(d,states),
    treatment=(k not in (388735,388330) and x[21]=='Treatment' and (any(c in ['Treatment: Drugs','Treatment: Surgery','Treatment: Devices'] for c in d['INTERVENTION CODE']) or k==389029)),
    criteria=clean(x[12])+'\n'+clean(x[19]) if not brief else '',summary=clean(x[61]) if not brief else ''))
  # Keep legacy updated=registration for existing translation source hashes.
  # The reviewed registry update is an independent field, never a site confirmation.
  if pax:active[-1].update(pax)
 if not active or len(archive)<400 or len({s['id'] for s in archive})!=len(archive):raise ValueError('Coverage failure')
 meta=dict(asOf=TODAY.isoformat(),exported=len(broad),coded=len(coded),ctRecords=ct['totalCount'],existing=len(existing),held=held)
 return {'anzctr.json':dict(**meta,studies=active),'anzctr-catalogue.json':dict(**meta,studies=archive)}

def publish(folder):
 docs=compile_feed(folder)
 for name,doc in docs.items():
  path=ROOT/name
  if path.exists() and len(doc['studies'])<.75*len(json.loads(path.read_text())['studies']):raise ValueError('Review sharp coverage drop before publishing')
 for name,doc in docs.items():
  print(name,len(doc['studies']),doc['held'])
  (ROOT/name).write_text(json.dumps(doc,ensure_ascii=False,separators=(',',':'))+'\n')
if __name__=='__main__':
 with tempfile.TemporaryDirectory() as work:
  download(Path(work))
  publish(Path(work))
