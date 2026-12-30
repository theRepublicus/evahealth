from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,os,shutil,json
# The retired Henny Penny van stop was removed from the NSW directory on 30 Dec
# 2026; a nearby permanent clinic remains available for booking information.
sites=json.load(open('screening-map/sites.json'))['sites']
assert not any(r[6].endswith('/mobile-vans/east-maitland/') for r in sites)
assert any(r[0]=='NSW' and r[1]=='Green Hills East Maitland' and not r[5] for r in sites)
s=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
 for w in (320,390,1280):
  t=b.new_page(viewport={'width':w,'height':820},reduced_motion='reduce',ignore_https_errors=True)
  t.set_default_timeout(4000)
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  if w!=390 or not os.getenv('LIVE_TILES'):t.route('https://**',lambda r:r.abort())
  t.goto('http://127.0.0.1:'+str(s.server_port)+'/tools/breast-screening/')
  def find(pc):
   t.fill('#bsPost',pc);t.press('#bsPost','Enter')
  find('abcd');t.wait_for_selector('#bsError:not(:empty)')
  for pc,st in zip('2000 3000 4000 5000 6000 7000 0800 2600'.split(),'NSW VIC QLD SA WA TAS NT ACT'.split()):
   find(pc);t.wait_for_selector('.spot')
   assert st in t.locator('.kind').first.inner_text(),(pc,t.locator('.kind').first.inner_text())
   assert t.locator('.spot .opts [href^="tel:"]').count()==5
   assert t.locator('#bsMap .marker').count()==5
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  find('2323')
  t.wait_for_selector('.spot')
  assert t.locator('.spot').filter(has_text='Green Hills East Maitland').count()==1
  assert not t.locator('.spot a[href*="/mobile-vans/east-maitland/"]').count()
  find('0870')
  alice=t.locator('.spot').filter(has_text='Eurilpa House')
  assert alice.count()==1
  assert alice.locator('a[href^="tel:"]').get_attribute('href')=='tel:132050'
  assert 'scheduled blocks' in alice.inner_text()
  find('2000')
  t.click('[data-mode=mobile]');assert t.locator('.mobile.kind').count()==5
  t.click('#bsMore');assert t.locator('.spot').count()==10
  t.click('[data-mode=fixed]');assert t.locator('.mobile.kind').count()==0
  t.locator('.locate').first.click();assert t.locator('.chosen').count()==1
  t.click('[data-mode=all]')
  if w==390 and os.getenv('LIVE_TILES'):
   t.locator('#nearby').evaluate('e=>e.scrollIntoView()');t.wait_for_timeout(1800);print('tiles',t.locator('.leaflet-tile-loaded').count());t.screenshot(path='/tmp/mapshot.png')
  for lang in ('zh-Hans','zh-Hant'):
   t.evaluate('l=>document.documentElement.lang=l',lang)
   assert '筛查' in t.locator('.kind').first.inner_text() or '篩查' in t.locator('.kind').first.inner_text()
  assert not errors,errors
  print(w,'passed')
  t.close()
