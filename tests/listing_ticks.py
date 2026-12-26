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
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=which('chromium'))
 for width,touch in [(375,True),(1440,False)]:
  page=browser.new_page(viewport={'width':width,'height':850},has_touch=touch,reduced_motion='reduce')
  page.set_default_timeout(4000)
  page.route('https://**',lambda r:r.abort())
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(f'http://127.0.0.1:{server.server_port}/trials.html')
  page.wait_for_selector('#saveSearch:enabled')
  for query in ['FERTILE','NCT07173751']:
   page.fill('#query',query)
   expect(page.locator('.titleBlock .listing')).to_have_count(0)
   badge=page.locator('.siteSlide.active .listing.confirmed').first
   btn=badge.locator('.statusTick')
   tip=badge.locator('.tickTip')
   expect(btn).to_have_text('')
   expect(btn.locator('svg')).to_be_visible()
   expect(tip).to_be_hidden()
   if touch:btn.tap()
   else:btn.hover()
   expect(tip).to_be_visible()
   expect(tip.locator('strong')).to_have_css('color','rgb(8, 103, 66)')
   assert badge.locator('xpath=..').locator('[title]').count()==0
   colour=btn.locator('svg').evaluate("e=>getComputedStyle(e).color.match(/\\d+/g).map(Number)")
   assert colour[1]>colour[0] and colour[1]>colour[2],colour
   expect(tip.locator('strong')).to_have_text(btn.get_attribute('aria-label'))
   rect=tip.bounding_box()
   assert 0<=rect['x'] and rect['x']+rect['width']<=width
   if touch:btn.tap()
   else:page.mouse.move(0,0)
   expect(tip).to_be_hidden()
   if not touch:
    btn.focus()
    expect(tip).to_be_visible()
    page.keyboard.press('Escape')
    expect(tip).to_be_hidden()
    btn.blur()
  expect(page.locator('.titleBlock .listing')).to_have_count(0)
  # Four studies confirmed at Kinghorn. Their other hospitals stay pending.
  for id in ['NCT07173751','NCT04947189','NCT06926920','NCT06784193']:
   rows=page.evaluate("id=>{const s=findStudy(id);return s.sites.map(l=>[l.name,verifiedSite(s,l)])}",id)
   assert all(ok==('Kinghorn' in name) for name,ok in rows),rows
   assert any(ok for name,ok in rows)
  # Studies without a named hospital must still draw, and titles keep two lines.
  page.fill('#query','')
  for i in (0,1):
   page.evaluate('i=>{category=i;limit=99;draw()}',i)
   assert page.evaluate("[...document.querySelectorAll('.cards .trialTitle')].every(h=>Math.round(h.clientHeight/parseFloat(getComputedStyle(h).lineHeight))===2)")
  page.goto(f'http://127.0.0.1:{server.server_port}/trial.html?id=NCT07173751')
  page.wait_for_selector('#contact')
  page.evaluate("chooseSite(focused,findStudy(focused).sites.findIndex(l=>/Kinghorn/.test(l.name)))")
  expect(page.locator('#studySites .siteStatus.verified')).to_contain_text('Verified with the site')
  expect(page.locator('#studySites .siteStatus')).to_contain_text('24 Dec 2026')
  page.evaluate("chooseSite(focused,findStudy(focused).sites.findIndex(l=>!/Kinghorn/.test(l.name)))")
  expect(page.locator('#studySites .siteStatus:not(.verified)')).to_contain_text('Not yet verified with the site')
  expect(page.locator('#sites .siteSeal')).to_have_count(1)
  confirmed=page.evaluate("()=>all.flatMap(s=>s.sites.filter(l=>verifiedSite(s,l)).map(l=>s.id+' '+siteCheck(s,l))).sort()")
  assert 'NCT04889924 2026-12-26' in confirmed and 'NCT07527819 2026-12-26' in confirmed and len(confirmed)==12,confirmed
  # A shared link opens on the hospital that confirmed the study.
  page.goto(f'http://127.0.0.1:{server.server_port}/trial.html?id=NCT04889924')
  expect(page.locator('.siteIdentity')).to_contain_text('GenesisCare Mater')
  # Four Sydney hospitals confirmed ADARNAT is open. The WA ones have not replied.
  for site in ['Mater','Frenchs Forest','North Shore','Norwest']:
   page.evaluate("name=>chooseSite('NCT04889924',findStudy('NCT04889924').sites.findIndex(l=>l.name==='GenesisCare '+name))",site)
   expect(page.locator('.siteIdentity')).to_contain_text(site)
   expect(page.locator('#studySites .siteStatus.verified')).to_contain_text('26 Dec 2026')
  assert page.evaluate("findStudy('NCT04889924').sites.filter(l=>l.state==='WA'&&siteCheck(findStudy('NCT04889924'),l)).length")==0
  assert not errors,errors
  print(width,'passed')
 browser.close()
