"""Offline exact-site review ordering across the finder, exports and tracker."""
from pathlib import Path
from urllib.parse import urlsplit
from datetime import datetime
from shutil import which
from playwright.sync_api import sync_playwright,expect
import json
BASE='https://evahealth.com.au'
ID='NCT06120283'
KEY=next(r['key'] for r in json.loads(Path('site-audit.json').read_text())['rows'] if r['study']==ID and r['conflict'])
def stamp(d):return int(datetime.fromisoformat(d+'+11:00').timestamp()*1000)
OLD=stamp('2026-12-30T12:00:00')
FRESH=stamp('2027-01-02T09:00:00')
HOLD=stamp('2027-01-01T12:00:00')
NOW=stamp('2027-01-02T12:00:00')
def review(status,at,source='coordinator',key=KEY):
    return dict(key=key,status=status,at=at,source=source)
feed=[review('open',OLD)]
failed=False
def serve(route):
    p=urlsplit(route.request.url)
    if p.netloc=='evahealth.com.au' and route.request.method=='GET':
        file=Path(p.path.lstrip('/'))
        if file.is_dir():file=file/'index.html'
        if file.is_file() and file.resolve().is_relative_to(Path.cwd()):return route.fulfill(path=file)
    if p.path=='/reviews' and route.request.method=='GET':
        if failed:return route.abort()
        return route.fulfill(json=feed,headers={'Access-Control-Allow-Origin':'*'})
    route.abort()
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=which('chromium'))
    for width in (390,1440):
        p=b.new_page(viewport={'width':width,'height':850},reduced_motion='reduce')
        p.clock.set_fixed_time(datetime.fromtimestamp(NOW/1000))
        p.route('**/*',serve);p.set_default_timeout(10000)
        def detail():
            p.goto(BASE+'/trial.html?id='+ID)
            p.wait_for_function("typeof checking!=='undefined'&&ready&&!checking")
            p.locator('.changeSite').click()
            p.locator('.siteSelect').filter(has_text='Peter MacCallum').click()
        def state():
            return p.evaluate("""([id,key])=>{const s=findStudy(id),l=s.sites.find(l=>l.key===key);return {available:l.review.available,verified:!!siteCheck(s,l),card:cardSites(s).includes(l),label:l.review.label,print:handoutLocation(s,l)}}""",[ID,KEY])
        feed[:]=[review('open',OLD)]
        failed=False
        detail()
        print('initial',width,state(),flush=True)
        assert not state()['available'] and not state()['verified'] and not state()['card'],state()
        expect(p.locator('.siteStatus')).to_contain_text('Conflicting reports')
        assert 'Verified' not in state()['print']
        if p.locator('#saveStudy').get_attribute('aria-pressed')!='true':p.locator('#saveStudy').click()
        p.reload()
        p.wait_for_function("typeof checking!=='undefined'&&ready&&!checking")
        expect(p.locator('.siteIdentity')).to_contain_text('Peter Mac',ignore_case=True)
        assert not state()['available']
        p.evaluate("brief(['NCT06120283'])")
        expect(p.locator('.pdfTrial')).to_contain_text('Conflicting reports')
        p.keyboard.press('Escape')
        p.evaluate("shortlist()")
        p.locator('.savedTools .appointment').click()
        expect(p.locator('.pdfTrial')).to_contain_text('Conflicting reports')
        p.keyboard.press('Escape')
        def tracker(open_count,other_count,conflict=True):
            p.goto(BASE+'/verification.html')
            expect(p.locator('#stats')).to_contain_text(f'{open_count} confirmed open · {other_count} other recent response')
            p.locator('input').fill(ID)
            p.select_option('#filter','conflict')
            expect(p.locator('article')).to_have_count(1 if conflict else 0)
        tracker(0,0)
        # Same-day reply cannot establish order against a date-only observation.
        for mock in [
          [review('open',HOLD)],
          [review('open',OLD),review('paused',HOLD,'hospital')],
          [review('open',FRESH),review('paused',FRESH,'hospital')],
          [review('open',FRESH),review('paused',None,'hospital')],
          [review('open',FRESH),review('paused',FRESH)],
          [review('open',stamp('2026-11-01T12:00:00'))],
          [review('open',None)],
          [review('open',FRESH,key=KEY+'-other')],
        ]:
            feed[:]=mock
            detail()
            assert not state()['available'] and not state()['verified'] and not state()['card'],(mock,state())
            tracker(0,0)
        failed=True
        detail();assert not state()['available'] and not state()['verified']
        p.goto(BASE+'/verification.html')
        expect(p.locator('#stats')).to_contain_text('Confirmation feed unavailable')
        expect(p.locator('#stats')).to_contain_text('5 conflicts')
        failed=False
        # A later exact-site coordinator response can reconcile the dispute.
        for status in ['paused','waitlist','open']:
            feed[:]=[review('paused',HOLD,'hospital'),review(status,FRESH)]
            detail()
            v=state()
            assert v['available']==(status=='open') and v['verified']==(status=='open'),v
            assert v['label']=={'open':'Accepting enquiries','paused':'Recruitment paused','waitlist':'Waitlist only'}[status],v
            tracker(int(status=='open'),int(status!='open'),False)
        # Independent exact-site hold observed on 2 January, not a study-wide closure.
        p.goto(BASE+'/trial.html?id=NCT05216432')
        p.wait_for_function("typeof checking!=='undefined'&&ready&&!checking")
        assert p.evaluate("""()=>{const s=findStudy('NCT05216432'),l=s.sites.find(l=>l.key.includes('Peter MacCallum'))
           return !l.review.available&&!siteCheck(s,l)&&!cardSites(s).includes(l)&&s.sites.filter(x=>x.key!==l.key).every(x=>x.review.available)}""")
        # Unchanged control at same hospital and a different study must not inherit a hold.
        feed[:]=[review('open',OLD)]
        p.goto(BASE+'/hospitals/peter-maccallum-cancer-centre/')
        p.locator('a[href*="id=NCT07492641"]').last.click()
        p.wait_for_function("typeof checking!=='undefined'&&ready&&!checking")
        expect(p.locator('.siteIdentity')).to_contain_text('Peter Mac',ignore_case=True)
        p.reload();p.wait_for_function("typeof checking!=='undefined'&&ready&&!checking")
        expect(p.locator('.siteIdentity')).to_contain_text('Peter Mac',ignore_case=True)
        print(width,'conflict recency, saved/PDF, exact-site resolution, ties, missing dates, expired/failed feeds and control passed',flush=True)
        p.close()
    b.close()
