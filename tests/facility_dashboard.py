"""Run against a local checkout with all external traffic stubbed."""
import json
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright,expect
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=which('chromium'))
 for width in [375,1440]:
  t=b.new_page(viewport={'width':width,'height':860},reduced_motion='reduce')
  errors=[]
  t.on('pageerror',lambda e: errors.append(str(e)))
  t.set_default_timeout(6000)
  data=dict(slug='icon-cancer-centre-hobart',name='Icon Cancer Centre Hobart',city='Hobart',centres=[{}],rows=[dict(id='NCT07527819',acronym='FERTILE',title='Fertility',status='',at=0)])
  def route(r):
   url=r.request.url
   if url.startswith(base):return r.continue_()
   if '/account/' in url:
    d=r.request.post_data_json
    if url.endswith('/request'):res={'challenge':'fake'}
    elif url.endswith('/verify'):res={'token':'test'}
    elif d.get('op')=='preview':res=dict(trial=dict(id=d['id'],title='A study',overall='RECRUITING',sites=[],conditions=['Breast cancer']))
    else:
     if d.get('op')=='save':
      assert d['confirm'] and d['slug']==data['slug']
      if d['id']!='NCT07527819':data['rows'].append(dict(id=d['id'],title='A study',status=d['status'],at=1))
      else:data['rows'][0]['status']=d['status']
     res=data
    return r.fulfill(json=res,headers={'Access-Control-Allow-Origin':'*'})
   if url.endswith('/facilities'):return r.fulfill(json=[data],headers={'Access-Control-Allow-Origin':'*'})
   return r.abort()
  t.route('**/*',route)
  t.goto(base+'/facilities/')
  t.fill('#email','fixture@example.invalid');t.click('.primary');t.fill('#code','123456');t.click('.primary')
  t.click('#add');t.fill('#nct','https://clinicaltrials.gov/study/NCT12345678');t.click('dialog .primary')
  t.select_option('#status','open');t.check('dialog input[type=checkbox]');t.click('dialog .primary')
  expect(t.locator('article')).to_have_count(2)
  t.click('[data-edit="0"]');t.select_option('#status','paused');t.check('dialog input[type=checkbox]');t.click('dialog .primary')
  expect(t.locator('article').first).to_contain_text('Paused')
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  t.goto(base+'/trials.html')
  t.wait_for_function('window.searchTrials && ready')
  t.fill('#query','FERTILE')
  expect(t.locator('#resultTotal')).to_have_text('1 study')
  expect(t.locator('.siteSlide.active')).to_contain_text('Hobart')
  expect(t.locator('.siteSlide.active .listing.confirmed')).to_have_count(1)
  expect(t.locator('.titleBlock .statusTick')).to_have_count(0)
  t.click('.siteSlide.active .statusTick')
  t.click('.nextLocation')
  expect(t.locator('.siteSlide.active .listing.confirmed')).to_have_count(0)
  t.click('#refine');t.select_option('#listingVerification','only')
  t.evaluate("document.querySelector('dialog').close();draw()")
  expect(t.locator('.siteSlide')).to_have_count(1)
  t.click('#viewSwitch')
  expect(t.locator('.siteSlide.active .listing.confirmed')).to_have_count(1)
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  t.goto(base+'/trial.html?id=NCT07527819')
  expect(t.locator('#studySites')).to_contain_text('Hobart')
  t.evaluate("()=>{const s=findStudy('NCT07527819');chooseSite(s.id,s.sites.findIndex(l=>l.city==='Hobart'))}")
  expect(t.locator('.siteStatus.verified')).to_have_count(1)
  t.click('.changeSite');t.locator('.siteSelect[aria-pressed=false]').first.click()
  expect(t.locator('.siteStatus.verified')).to_have_count(0)
  assert not errors,errors
  print(width,'passed',flush=True)
  t.close()
