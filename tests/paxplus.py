"""Regression: use named hospital evidence, retain conflicting header, distinguish dates."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from anzctr import pax_evidence,PAX_HOSPITALS,sites
d={'HOSPITAL':list(PAX_HOSPITALS),'POSTCODE':['2605 - Garran','2290 - Gateshead']}
raw='<span id="ctl00_body_CXRECRUITMENTSTATE">QLD</span><span id="ctl00_body_CXAPPROVALDATE">5/11/2024</span><span id="ctl00_body_CXUPDATEDATE">10/11/2026</span>'
for field,values in [('CXHOSPITAL',d['HOSPITAL']),('CXPOSTCODE',d['POSTCODE'])]:
 for i,value in enumerate(values):
  raw+=f'<span id="test{i}_lbl_{field}">Label {i}</span><span id="test{i}_{field}">{value}</span>'
r=pax_evidence(raw,d,['QLD'],'2024-11-05')
assert r['registered']=='2024-11-05' and r['registryUpdated']=='2026-11-10'
assert [(l['city'],l['state'],l['zip'],l['stateConflict']) for l in r['sites']]==[
 ('Herston','QLD','',False),('Birtinya','QLD','',False),('Southport','QLD','',False),
 ('Garran','ACT','2605',True),('Gateshead','NSW','2290',True)]
assert len({l['name'] for l in r['sites']})==5 and all('verified' not in l for l in r['sites'])
assert r['locationEvidence']['states']==['QLD']
try:pax_evidence(raw,d,['NSW'],'2024-11-05')
except ValueError:pass
else:raise AssertionError('changed evidence must fail closed')
print('PaxPlus registration, last update, five hospital identities and state conflict regression passed')
