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
 for width in [320,390,550,1024,1440]:
  page=browser.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('https://**',lambda r:r.abort())
  page.set_default_timeout(5000)
  page.goto(f'http://127.0.0.1:{server.server_port}/')
  expect(page.locator('.finderNav>a')).to_have_text(['Forum','All Studies','Guided Quiz'])
  expect(page.locator('body')).not_to_contain_text('Your postcode stays on this device')
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.locator('.evaLang summary').click()
  expect(page.locator('a[href="/zh/"]:visible')).to_have_count(1)
  page.locator('.finderNav [lang="zh-Hans"]').click()
  page.locator('.evaLang summary').click()
  expect(page.locator('header a[href="/zh-hant/"]')).to_be_visible()
  page.locator('.evaLang [lang=en]').click()
  page.locator('.finderNav>a').nth(1).click()
  expect(page.locator('.finderNav .evaLang summary')).to_be_visible()
  page.wait_for_selector('#saveSearch:enabled')
  page.evaluate("answers={0:22,1:3,2:-1,3:1};questionsHidden=true;draw()")
  expect(page.locator('.cacheNote')).to_have_count(0)
  expect(page.locator('#refine')).to_contain_text('Filters (3)')
  expect(page.locator('.answerPill:visible')).to_have_count(3)
  page.click('.answerHead button')
  expect(page.locator('.answerPill:visible')).to_have_count(4)
  assert page.evaluate("document.querySelector('#appliedFilters').getBoundingClientRect().bottom<=document.querySelector('.resultBar').getBoundingClientRect().top+1")
  for layout in ['.cards','.studyList']:
   card=page.locator(layout+' .trial').first
   expect(card.locator('.titleBlock .listing')).to_have_count(0)
   expect(card.locator('.siteSlide.active .listing')).to_be_visible()
   expect(card).not_to_contain_text('Snapshot ·')
   expect(card).not_to_contain_text('Started ·')
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   if layout=='.cards':
    page.locator('.nextLocation').first.click()
    if width<=550:
     assert card.evaluate("el=>el.querySelector('.cardBrief').getBoundingClientRect().top-el.querySelector('.locationStrip').getBoundingClientRect().bottom<=8")
    page.click('#viewSwitch')
  assert not errors,errors
  page.close()
  print(width,'OK')
 browser.close()
