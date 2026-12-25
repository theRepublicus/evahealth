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

from pathlib import Path
# Study comparison is intentionally retired. Preserve matches and individual study actions.
assert not Path('compare.js').exists()
bundle=Path('finder-app.js').read_text()
assert all(term not in bundle for term in ['comparePicks','compare.js','openCompare','compareBar','pickStudy','showComparison'])
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=which('chromium'))
 for width in [375,1440]:
  page=browser.new_page(viewport={'width':width,'height':870},reduced_motion='reduce')
  page.set_default_timeout(6000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('https://**',lambda r:r.abort())
  page.goto(f'http://127.0.0.1:{server.server_port}/trials.html')
  page.wait_for_selector('#saveSearch:enabled')
  page.evaluate("answers={0:47,4:'2000'};questionsHidden=true;limit=12;draw()")
  expect(page.locator('.matchLine').first).to_contain_text('47 years')
  page.locator('.involvement summary').first.click()
  expect(page.locator('.involvement').first).to_contain_text('Duration')
  page.locator('.involvement summary').first.click()
  assert page.evaluate("""[...document.querySelectorAll('.trial[data-study]')].every(el=>{
    const s=findStudy(el.dataset.study),first=visibleSite(s)
    return !first||siteKm(first)===Math.min(...cardSites(s).filter(namedLocation).map(l=>siteKm(l)))
  })""")
  for view in ['.cards','.studyList','.cards']:
   expect(page.locator(view+' .trial').first).to_be_visible()
   expect(page.locator('.pickStudy,#compareBar,.compareSheet,[data-pick],.openCompare')).to_have_count(0)
   expect(page.locator('#hits')).not_to_contain_text('+ Compare')
   expect(page.locator(view+' .trial .saveAction').first).to_be_visible()
   expect(page.locator(view+' .trial .primary').first).to_be_visible()
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   page.click('#viewSwitch')
  page.locator('.studyList .trial .primary').first.click()
  expect(page.locator('.patientOverview')).to_be_visible()
  assert not errors,errors
  print(width,'OK')
  page.close()
 browser.close()
