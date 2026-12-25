"""Exercise the saved shortlist and site actions without external requests."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
from shutil import which
from pathlib import Path
import tempfile,subprocess
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as play,tempfile.TemporaryDirectory() as tmp:
 browser=play.chromium.launch(executable_path=which('chromium'))
 for width in [375,1440]:
  page=browser.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
  page.route('https://**',lambda r:r.abort())
  errors=[]
  page.on('pageerror',lambda err:errors.append(str(err)))
  page.set_default_timeout(8000)
  page.goto(base+'/saved.html')
  page.wait_for_function('ready&&!checking')
  page.evaluate("""()=>{
   const samples=['Treatment for advanced HER2-positive breast cancer','Medicine combinations for breast cancer']
   for(const name of samples)saved.add(all.find(s=>s.name===name).id)
   localStorage.setItem(savedKey,JSON.stringify([...saved])); draw()
  }""")
  cards=page.locator('.savedStudy')
  expect(cards).to_have_count(2)
  expect(page.locator('.stepControl,.stepTrack,.savedSteps,.trialSteps')).to_have_count(0)
  expect(page.locator('.appointment')).to_have_count(1)
  for card in cards.all():
   expect(card.locator('.cardBrief')).to_be_visible()
   assert card.bounding_box()['height'] <= (360 if width<800 else 260)
   assert card.locator('.cardPlace').bounding_box()['height']<=46
   expect(card.locator('details')).to_have_count(1)
  first=cards.first
  first.locator('.nextLocation').click()
  hospital=first.evaluate("el=>siteLabel(visibleSite(findStudy(el.dataset.study)))")
  first.locator('.siteAction button').click()
  expect(page.locator('dialog .enquiry strong').first).to_contain_text(hospital)
  page.evaluate('modal.close()')
  first.locator('.shortCheck .help').click()
  expect(page.locator('dialog')).to_be_visible()
  page.evaluate('modal.close()')
  expect(page.locator('.trialSteps')).to_have_count(0)
  page.go_back()
  first.locator('.unSave').click()
  expect(cards).to_have_count(1)
  page.locator('#toast button').click()
  expect(cards).to_have_count(2)
  key=page.evaluate("""()=>{
   const s=findStudy(document.querySelector('.savedStudy').dataset.study)
   const key=visibleSite(s).key
   answers={0:47,2:0};storeFollow(key,{key,day:planDay(),due:planDay()},s)
   shortlist();return key
  }""")
  expect(page.locator('.followLink')).to_have_count(1)
  expect(page.locator('.agree').first).to_be_visible()
  page.locator('.followLink').click()
  assert page.evaluate('selected(findStudy(focused)).key')==key
  for lang in ['es','zh-Hans','zh-Hant','en']:
   page.goto(base+'/saved.html?lang='+lang)
   page.wait_for_function('ready&&!checking')
   page.evaluate('()=>{all.forEach(s=>saved.add(s.id));limit=all.length;draw()}')
   expect(cards).to_have_count(page.evaluate('all.length'))
   if lang!='en':expect(cards.first.locator('.shortCheck')).not_to_contain_text('Still to confirm')
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,lang)
   assert page.evaluate("Array.from(document.querySelectorAll('.savedStudy')).every(el=>el.scrollWidth<=el.clientWidth+1)"),(width,lang)
   print(width,lang,cards.count())
  assert not errors,errors
  page.close()
