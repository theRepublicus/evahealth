"""Run with Python, openpyxl and optionally a local AIHW Book 1a XLSX."""
import json, re, sys, urllib.request, tempfile
from datetime import date
from pathlib import Path
import openpyxl

host='https://www.aihw.gov.au'
path=Path('incidence.json')
previous=json.loads(path.read_text()) if path.exists() else {}
def download(url,payload=None):
    req=urllib.request.Request(url,data=json.dumps(payload).encode() if payload else None,headers={'Content-Type':'application/json'})
    with urllib.request.urlopen(req,timeout=120) as response:
        return response.read()

def refresh():
    if len(sys.argv)==3:
        file,url=sys.argv[1:]
    else:
        report=download(host+'/reports/cancer/cancer-data-in-australia/data').decode()
        node=int(re.search(r'data-current-node-id="(\d+)"',report)[1])
        guid=re.search(r'data-report-node-guid="([^"]+)"',report)[1]
        data=json.loads(download(host+'/api/search/all-downloadable-resources',dict(keywords=[],currentNodeId=node,filterByChildrenOfCurrentNode=True,orderByColumn='NodeOrder',page=1,itemsPerPage=40,reportNodeGuid=guid)))
        link,=[r['resultUrl'] for r in data['results'] if 'book 1a ' in r['resultTitle'].lower() and 'incidence' in r['resultTitle'].lower()]
        url=host+link
        file=tempfile.TemporaryFile()
        file.write(download(url))
        file.seek(0)
    assert url.startswith(host+'/getContentAsset/') and url.endswith('.xlsx')
    sheet=openpyxl.load_workbook(file,read_only=True,data_only=True)['Table S1a.1']
    grouped={}
    for row in sheet.values:
        kind,cancer,year,sex,age,count,rate=row[:7]
        if cancer!='Breast cancer' or sex!='Females' or row[12]!='C50':continue
        if kind not in ('Actual','Projections'):continue
        bucket=grouped.setdefault((kind,year),{})
        assert age not in bucket
        bucket[age]=[count,rate]
    observed=max(y for k,y in grouped if k=='Actual')
    projected=max(y for k,y in grouped if k=='Projections' and y<=date.today().year)
    assert previous.get('observed',0)<=observed<projected and projected>=previous.get('projected',0)
    result=dict(source=url,observed=observed,projected=projected)
    for key,kind in [('observed','Actual'),('projected','Projections')]:
        cells=grouped[kind,result[key]]
        total=cells.pop('All ages combined')[0]
        assert list(cells)==[f'{i:02}-{i+4:02}' for i in range(0,90,5)]+['90+']
        assert 10000<total<50000 and abs(sum(x for x,y in cells.values())-total)<=10
        assert all(0<=x<=total and 0<=y<2000 for x,y in cells.values())
        result[kind]=dict(total=total,ages=cells)
    if result!={k:v for k,v in previous.items() if k!='updated'}:
        result['updated']=date.today().isoformat()
        path.write_text(json.dumps(result,indent=2)+'\n')
    print(observed,projected,result['Actual']['total'],result['Projections']['total'])
if __name__=='__main__':refresh()
