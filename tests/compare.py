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
import subprocess,tempfile
from pathlib import Path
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
  buttons=page.locator('.pickStudy')
  for i in range(4):buttons.nth(i).click()
  expect(page.locator('#compareBar span')).to_have_text('3 of 3 selected')
  page.locator('.openCompare').click()
  expect(page.locator('.compareSheet th')).to_have_count(3)
  assert page.evaluate("document.documentElement.scrollWidth<=innerWidth && modal.scrollWidth<=modal.clientWidth+1")
  page.locator('.removePick').first.click()
  expect(page.locator('.compareSheet th')).to_have_count(2)
  page.keyboard.press('Escape')
  page.click('#viewSwitch')
  expect(page.locator('.pickStudy[aria-pressed=true]')).to_have_count(2)
  page.locator('.pickStudy').first.click()
  page.locator('.openCompare').click()
  def report():
   ids=page.locator('.compareSheet small').all_text_contents()
   with page.expect_download(timeout=9000) as dl:
    page.locator('#comparePDF').click()
   with tempfile.TemporaryDirectory() as d:
    pdf=Path(d)/'report.pdf'
    dl.value.save_as(pdf)
    if which('pdftotext'):
     text=subprocess.check_output(['pdftotext',str(pdf),'-']).decode()
     assert text.count('\f')==1 and all(i in text for i in ids) and '47 years' not in text,text
  report()
  page.evaluate("""()=>{comparePicks.clear();const length=s=>(s.takeaways?.participation||s.shortPlan).length+audience(s).length+s.name.length
   for(const s of all.slice().sort((a,b)=>length(b)-length(a)).slice(0,3))comparePicks.set(s.id,s.sites[0].key)
   showComparison()}""")
  report()
  page.keyboard.press('Escape')
  page.locator('#compareBar button').last.click()
  expect(page.locator('#compareBar')).to_be_hidden()
  assert not errors,errors
  print(width,'OK')
  page.close()
 browser.close()
