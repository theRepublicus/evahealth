from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
import threading,os,shutil
s=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
 for w in (320,390,1280):
  t=b.new_page(viewport={'width':w,'height':830},reduced_motion='reduce')
  t.set_default_timeout(3000)
  t.route('https://**',lambda r:r.abort())
  t.goto('http://127.0.0.1:'+str(s.server_port))
  link=t.locator('.stepLinks a').first
  assert link.get_attribute('href')=='/tools/breast-screening/'
  link.scroll_into_view_if_needed()
  if w==390:t.screenshot(path='/tmp/homescr.png')
  link.click()
  t.wait_for_url('**/tools/breast-screening/')
  assert t.locator('.places button').count()==8
  for k in 'ACT NT QLD SA TAS VIC WA NSW'.split():
   t.click('[data-place='+k+']')
   assert t.locator('#booking .phone').get_attribute('href')=='tel:'+{'ACT':'0262054444','NT':'0889226448'}.get(k,'132050')
   assert t.locator('#booking .web').count()==int(k!='TAS')
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  for i in range(4):
   t.locator('.ages button').nth(i).click()
   assert t.locator('.advice p:visible').count()==1
   assert t.locator('#booking a').count()==(0 if i==0 else 2)
  t.evaluate('scrollTo(0,0)')
  if w==390:t.screenshot(path='/tmp/scr.png')
  t.close()
  print(w,'passed')
