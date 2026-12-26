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
 for width in [375,1440]:
  page=browser.new_page(viewport={'width':width,'height':850},reduced_motion='reduce')
  page.set_default_timeout(6000)
  errors=[]
  page.on('pageerror',lambda err:errors.append(str(err)))
  page.route('**/*',lambda r:r.abort() if r.request.url.startswith('https:') else r.continue_())
  enabled=width>400
  page.route('**/alert-ready',lambda r:r.fulfill(json={'enabled':enabled},headers={'Access-Control-Allow-Origin':'*'}))
  feed=[]
  page.route('**/reviews',lambda r:r.fulfill(json=feed,headers={'Access-Control-Allow-Origin':'*'}))
  from urllib.parse import urlparse,parse_qs
  page.goto(base+'/trial.html?id=NCT07085767')
  page.wait_for_function('ready&&!checking')
  def pick(city):
   page.evaluate('city=>{const s=findStudy(focused);chooseSite(s.id,s.sites.findIndex(l=>l.city===city))}',city)
  pick('Geelong')
  page.click('#teamContact')
  link=page.locator('#info a[href^=\"mailto:\"]')
  expect(link).to_contain_text('Draft email')
  parsed=urlparse(link.get_attribute('href'))
  assert parsed.scheme=='mailto' and parsed.path.lower()=='opera-02@olema.com'
  draft=parse_qs(parsed.query)['body'][0]
  assert 'NCT07085767' in draft and 'Geelong' in draft and 'HER2' not in draft
  expect(page.locator('#info')).to_contain_text('Central study team')
  key=page.evaluate("selected(findStudy(focused)).key")
  page.evaluate('modal.close()')
  pick('Heidelberg')
  expect(page.locator('#teamContact')).to_have_count(0)
  page.click('.followTrial summary')
  page.click('#trialAlert')
  page.click('#confirmWatch')
  assert page.evaluate('watches()[0].query.trial===focused&&Object.keys(watches()[0].query.answers).length===0')
  feed.append(dict(key=key,status='paused',source='coordinator',at=int(time.time()*1000)-500))
  page.reload()
  page.wait_for_function('ready&&!checking')
  pick('Geelong')
  expect(page.locator('#teamContact')).to_have_count(0)
  page.click('.followTrial summary')
  page.click('#trialAlert')
  signup=page.locator('[data-alert-topic]')
  if enabled:
   expect(signup).to_have_attribute('href','/community/inbox?topic=NCT07085767')
   expect(signup).to_be_visible()
   expect(signup).to_have_attribute('rel','noreferrer')
  else:expect(signup).to_be_hidden()
  expect(page.locator('.changeLink')).to_contain_text('Recruitment paused')
  with page.expect_download() as event:
   page.get_by_text('Add weekly calendar reminder').click()
  ics=event.value.path().read_text()
  assert 'FREQ=WEEKLY' in ics and 'NCT' not in ics and 'Geelong' not in ics
  page.get_by_text('Mark as read',exact=True).click()
  expect(page.locator('.changeLink')).to_have_count(0)
  page.on('dialog',lambda d:d.accept())
  page.get_by_text('Delete alert',exact=True).click()
  assert not page.evaluate('watches().length')
  assert not errors,errors
  print(width,'OK')
  page.close()
 browser.close()
