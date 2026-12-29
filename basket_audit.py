"""Screen Australian recruitment for potential breast cohorts. Never auto-publish."""
import csv,json,re,subprocess,sys,urllib.parse
from pathlib import Path
from collections import Counter
def load(path):
    return json.loads(Path(path).read_text())
def fetch():
    url='https://clinicaltrials.gov/api/v2/studies?query.locn=Australia&filter.overallStatus=RECRUITING&pageSize=250&countTotal=true&fields=NCTId,BriefTitle,Condition,LocationCountry,LocationStatus,LocationFacility,LocationCity,EligibilityCriteria,BriefSummary,ArmGroupLabel,ArmGroupDescription,StudyType,LeadSponsorName,LastUpdatePostDate'
    rows=[]; token=''
    while True:
        page=json.loads(subprocess.check_output(['curl','-fsSL','--retry','2','--max-time','90',url+token]))
        if not rows: total=page['totalCount']
        rows.extend(r['protocolSection'] for r in page['studies'])
        if not page.get('nextPageToken'): break
        token='&pageToken='+urllib.parse.quote(page['nextPageToken'],safe='')
    if len(rows)!=total or len({r['identificationModule']['nctId'] for r in rows})!=total:
        raise ValueError('Incomplete or duplicate registry response')
    return rows
breast=re.compile(r'\b(?:breast(?![- ]?(?:feeding|feed|milk))|mammary carcinoma|tnbc|hr\+/?her2|mbc\b)',re.I)
broad=re.compile(r'\b(?:solid[- ](?:tumou?r|cancer|malignan|neoplasm)|basket\b|(?:pan|any|multiple|various|advanced|metastatic)[- ](?:tumou?rs?\b|cancers?\b|malignanc|neoplasms?\b)|agnostic\b|all.comers|her[- ]?2|erbb2|ntrk|msi.h\b|braf v600|brca[12]?\b|trop[- ]?2)',re.I)
def audit(rows):
    known={s['id'] for f in ['studies.json','anzctr.json'] for s in load(f)['studies']}
    known.update(re.findall(r"\{id:'(NCT\d{8})'",Path('real.js').read_text()))
    result=[]; local=0
    for a in rows:
        sites=[s for s in a.get('contactsLocationsModule',{}).get('locations',[]) if s.get('country')=='Australia' and s.get('status')=='RECRUITING']
        if not sites: continue
        local+=1
        i=a['identificationModule']; key=i['nctId']; title=i['briefTitle']
        if key in known: continue
        label=title+' '+' '.join(a.get('conditionsModule',{}).get('conditions',[]))
        body=str(a.get('armsInterventionsModule',{}))+' '+a.get('descriptionModule',{}).get('briefSummary','')+' '+a.get('eligibilityModule',{}).get('eligibilityCriteria','')
        inc=re.split('exclusion criteria',body,flags=re.I)[0]
        match=breast.search(label+' '+inc) or broad.search(label+' '+inc)
        if not match: continue
        flag='Breast mention' if breast.search(label+' '+inc) else 'Broad screen'
        text=' '.join((label+' '+inc)[max(0,match.start()-96):match.end()+145].split())
        result.append([flag,key,title,a['statusModule']['lastUpdatePostDateStruct']['date'],len(sites),' | '.join(sorted({s.get('city','') for s in sites})),text])
    catalogue=load('anzctr-catalogue.json')
    for a in catalogue['studies']:
        if a['id'] not in known and a['status']=='Recruiting' and broad.search(a['title']):
            result.append(['ANZCTR title',a['id'],a['title'],'','',', '.join(a['states']),'Check cross-registration and local recruitment'])
    print(len(rows),'registry records,',local,'with recruiting Australian sites,',len(catalogue['studies']),'ANZCTR catalogue entries',Counter(r[0] for r in result),file=sys.stderr)
    return sorted(result)
if __name__=='__main__':
    results=audit(load(sys.argv[1]) if len(sys.argv)>1 else fetch())
    out=csv.writer(sys.stdout)
    out.writerow(['Review only','ID','Title','Registry update','Recruiting AU sites','Locations','Screening evidence'])
    out.writerows(results)
