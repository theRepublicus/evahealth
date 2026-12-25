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
 for width in [320,390,768,1440]:
  page=browser.new_page(viewport={'width':width,'height':855},reduced_motion='reduce')
  page.set_default_timeout(4000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('https://**',lambda r:r.abort())
  base=f'http://127.0.0.1:{server.server_port}'
  page.goto(base+'/')
  expect(page.locator('#explore')).to_have_text('Connect with others')
  page.locator('#explore').click()
  expect(page.locator('#peerTitle')).to_be_focused()
  expect(page.locator('#peers')).to_be_in_viewport()
  assert page.locator('#peers a[href^="/community/s/"]').count()==3
  assert page.locator('#peers').bounding_box()['y']<page.locator('#institutions').bounding_box()['y']
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors
  page.locator('.stepLinks a[href="/tools/appointment-questions/"]').click()
  page.locator('#questionsPlan input').first.check()
  expect(page.locator('#printPlan')).to_be_enabled()
  page.close()
  print(width,'passed')
 browser.close()
