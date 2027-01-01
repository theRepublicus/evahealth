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
import time,json
from pathlib import Path
Thread(target=server.serve_forever,daemon=True).start()
audit=json.loads(Path('site-audit.json').read_text())
key=next(r['key'] for r in audit['rows'] if r['conflict'] and r['study']=='NCT07085767')
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=which('chromium'))
 for width in [375,1440]:
  page=browser.new_page(viewport={'width':width,'height':850},reduced_motion='reduce')
  errors=[]
  page.on('pageerror',lambda err:errors.append(str(err)))
  page.route('https://**',lambda r:r.abort())
  feed=[]
  page.route('**/reviews',lambda r:r.fulfill(json=feed,headers={'Access-Control-Allow-Origin':'*'}))
  base=f'http://127.0.0.1:{server.server_port}'
  page.goto(base+'/trial.html?id=NCT07085767')
  page.wait_for_selector('#contact')
  page.wait_for_function('!checking')
  expect(page.locator('.recordDates,.followTrial,.contactPlan')).to_have_count(0)
  expect(page.locator('#saveStudy')).to_have_text('Save study')
  page.click('#saveStudy')
  expect(page.locator('#saveStudy')).to_have_attribute('aria-pressed','true')
  expect(page.locator('.navline .saveAction')).to_have_attribute('aria-pressed','true')
  page.click('#saveStudy')
  page.click('.navline .saveAction')
  expect(page.locator('.navline .saveAction')).to_have_attribute('aria-pressed','true')
  page.click('.navline .saveAction')
  page.click('.changeSite')
  expect(page.locator('.siteSelect')).to_have_count(7)
  expect(page.locator('#sites')).to_contain_text('Conflicting reports')
  page.evaluate("""()=>{
    const s=findStudy(focused),box=document.createElement('details')
    drawVisitMap(box,s.id)
    if(box.querySelectorAll('option').length!==2||/Austin|Sydney/.test(box.innerText))throw Error('unconfirmed map sites')
    const hidden=findStudy('NCT05123482')
    drawVisitMap(box,hidden.id)
    if(box.querySelector('select')||!box.textContent.includes('No hospital'))throw Error('placeholder map')
  }""")
  page.locator('.siteSelect').filter(has_text='Austin').click()
  assert page.evaluate("handoutLocation(findStudy(focused),selected(findStudy(focused)))").startswith('Conflicting reports')
  assert page.evaluate("rotateOptions(findStudy(focused)).length")==0
  page.click('.changeSite')
  page.locator('.siteSelect').filter(has_text='Sydney').click()
  expect(page.locator('.siteStatus')).to_contain_text('Hospital name unconfirmed')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  feed.append(dict(key=key,status='paused',source='coordinator',at=int(time.time()*1000)))
  page.reload()
  page.wait_for_selector('#contact')
  page.wait_for_function('!checking')
  expect(page.locator('#sites')).to_contain_text('Recruitment paused')
  assert page.evaluate('cardSites(findStudy(focused)).length')==6
  feed.extend([dict(feed[0],status='open',at=feed[0]['at']-60000),dict(feed[0],status='open',at=feed[0]['at']+86400000)])
  page.goto(base+'/verification.html')
  sites=sum(len(s['sites']) for s in json.loads(Path('anzctr.json').read_text())['studies'])
  held=sum(s['status']=='Recruiting' and not s['current'] for s in json.loads(Path('anzctr-catalogue.json').read_text())['studies'])
  expect(page.locator('article')).to_have_count(len(audit['rows'])+sites)
  page.select_option('#filter','stale')
  assert page.evaluate("Array.from(document.querySelectorAll('article')).every(a=>/refresh due|update due/.test(a.textContent))")
  page.select_option('#filter','geography')
  expect(page.locator('article')).to_have_count(sum(not l['state'] or bool(l.get('stateConflict')) for s in json.loads(Path('anzctr.json').read_text())['studies'] for l in s['sites']))
  expect(page.locator('#stats')).to_contain_text('0 confirmed open')
  page.select_option('#filter','held')
  expect(page.locator('article')).to_have_count(held)
  assert all(s.get('reviewReasons') for s in json.loads(Path('anzctr-catalogue.json').read_text())['studies'] if s['status']=='Recruiting' and not s['current'])
  page.select_option('#filter','all')
  page.fill('input','NCT07085767')
  expect(page.locator('article')).to_have_count(7)
  expect(page.locator('#filter option[value=current]')).to_have_text('Recent responses')
  expect(page.locator('#stats')).to_contain_text('0 confirmed open · 1 other recent response')
  page.select_option('#filter','open')
  expect(page.locator('article')).to_have_count(0)
  page.select_option('#filter','other')
  expect(page.locator('article')).to_have_count(1)
  page.select_option('#filter','current')
  expect(page.locator('article')).to_have_count(1)
  expect(page.locator('article')).to_contain_text('paused')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  assert not errors,errors
  feed.append(dict(feed[0],status='open',at=feed[0]['at']+1))
  page.reload()
  expect(page.locator('#stats')).to_contain_text('1 confirmed open · 0 other recent responses')
  page.select_option('#filter','open')
  expect(page.locator('article')).to_have_count(1)
  page.route('**/anzctr.json',lambda r:r.abort())
  page.reload()
  expect(page.locator('#stats')).to_contain_text('ANZCTR locations unavailable')
  page.select_option('#filter','geography')
  expect(page.locator('#stats')).to_contain_text('ANZCTR locations unavailable')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  print(width,'OK')
  page.close()
 browser.close()
