"""Run from the repo root after build_finder.py, using Playwright and Chromium."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright, expect

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
Thread(target=server.serve_forever, daemon=True).start()
import time
base=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=which('chromium'))
 from datetime import date
 host='https://eva-visit-counts.khalaresearch.chatgpt.site'
 for width in (375,1440):
  page=browser.new_page(viewport={'width':width,'height':850},reduced_motion='reduce')
  page.set_default_timeout(4000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  ready=True
  def mock(r):
   u=r.request.url
   data={}
   if u==host+'/alert-ready':data={'enabled':ready}
   elif '/api/thread/' in u:data=dict(id='b1ae2ce3-6826-4059-bfe1-89a126dacf59',name='Reader',space='trials',title='Clinical trials',body='Which trials are open?',replies=[],related=[],people=[],created=1700000000000)
   elif u.endswith('/reviews'):data=[]
   elif '/api/me' in u:data=dict(spaces=[dict(id='trials',name='Trials')],roles=[],decisions={})
   else:return r.abort()
   r.fulfill(json=data,headers={'Access-Control-Allow-Origin':'*'})
  page.route('**/*',lambda r:mock(r) if r.request.url.startswith('https:') else r.continue_())
  page.route('**/studies.json',lambda r:r.fulfill(json=dict(asOf=date.today().isoformat(),studies=[dict(id='NCT07085767',name='Study',who='Breast cancer',locations=[dict(hospital='Hospital',state='VIC',city='Geelong')])])))
  def verify(selector):
   link=page.locator(selector).first
   expect(link).to_be_visible()
   expect(link).to_have_attribute('rel','noreferrer')
   assert link.bounding_box()['width']<=width
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   return link.get_attribute('href')
  for mode in ('cards','list'):
   page.goto(base+'/trials.html')
   page.evaluate("m=>localStorage.setItem('eva.resultLayout',m)",mode)
   page.reload()
   page.wait_for_function('ready&&!checking')
   row='.'+('studyList' if mode=='list' else 'cards')+' article[data-study]'
   href=verify(row+' a[data-alert-topic]')
   assert href=='/community/inbox?topic='+page.locator(row).first.get_attribute('data-study')
  page.goto(base+'/trial.html?id=NCT07085767')
  page.click('.followTrial summary')
  assert verify('a[data-alert-topic]')=='/community/inbox?topic=NCT07085767'
  page.goto(base+'/community/?t=b1ae2ce3-6826-4059-bfe1-89a126dacf59')
  panel=page.locator('.studyPanel')
  if not panel.evaluate('e=>e.open'):panel.locator('summary').first.click()
  assert verify('.studyHits a.studyAll')=='/community/inbox?topic=NCT07085767'
  page.select_option('.studyRegion select',label='NSW')
  expect(page.locator('.studyHits a.studyAll')).to_have_attribute('href','/community/inbox?topic=NSW')
  ready=False
  page.goto(base+'/c/?Kg1aif1EQgemj-yM6HVMTQ')
  if not panel.evaluate('e=>e.open'):panel.locator('summary').first.click()
  expect(page.locator('.studyHit')).to_be_visible()
  expect(page.locator('.studyHits a.studyAll')).to_have_count(0)
  assert not errors,errors
  print(width,'passed')
  page.close()
 browser.close()
