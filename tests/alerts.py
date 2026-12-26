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
  page.route('https://**',lambda r:r.abort())
  feed=[]
  page.route('**/reviews',lambda r:r.fulfill(json=feed,headers={'Access-Control-Allow-Origin':'*'}))
  page.goto(base+'/trials.html')
  page.wait_for_selector('#saveSearch:enabled')
  page.click('#saveSearch')
  assert page.evaluate('watches().length')==0
  page.click('#confirmWatch')
  assert page.evaluate('watches().length')==1
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  key=page.evaluate("""Object.values(watches()[0].seen).flatMap(s=>Object.keys(s)).find(k=>k.startsWith('NCT')&&k.includes('Hospital'))""")
  assert key
  feed.append(dict(key=key,status='paused',source='coordinator',at=int(time.time()*1000)-500))
  page.goto(base+'/saved.html')
  expect(page.locator('.changeLink')).to_have_count(1)
  expect(page.locator('.changeLink')).to_contain_text('Recruitment paused')
  page.locator('.watchSummary').click()
  expect(page.locator('.changeLink')).to_be_focused()
  expect(page.locator('.changeLink')).to_be_in_viewport()
  page.get_by_text('Mark as read',exact=True).click()
  expect(page.locator('.changeLink')).to_have_count(0)
  expect(page.locator('.watchSummary')).to_have_count(0)
  feed.insert(0,dict(key=key,status='open',source='coordinator',at=int(time.time()*1000)))
  page.reload()
  expect(page.locator('.changeLink')).to_contain_text('Recruitment reopened')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  page.get_by_text('Mark as read',exact=True).click()
  page.evaluate("""()=>{const rows=watches();delete rows[0].seen[Object.keys(rows[0].seen).find(isANZ)];writeWatches(rows);draw()}""")
  expect(page.locator('.changeLink')).to_contain_text('New match')
  page.get_by_text('Mark as read',exact=True).click()
  page.reload()
  page.wait_for_function('ready&&!checking')
  expect(page.locator('.changeLink')).to_have_count(0)
  expect(page.locator('.watchSummary')).to_have_count(0)
  page.get_by_text('View results',exact=True).first.click()
  page.click('#saveSearch')
  page.on('dialog',lambda d:d.accept())
  page.get_by_text('Delete search',exact=True).click()
  assert page.evaluate('watches().length')==0
  assert not errors,errors
  print(width,'OK')
  page.close()
 browser.close()
