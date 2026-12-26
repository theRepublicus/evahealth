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
   expect(tip.locator('strong')).to_have_text('Verified location')
   assert btn.get_attribute('aria-label').startswith('Verified location · ')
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
  assert not errors,errors
  print(width,'passed')
 browser.close()
