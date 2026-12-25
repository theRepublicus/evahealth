"""Exercise Profile, saved trials and the opt-in doctor handout locally."""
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
  page.goto(base+'/profile.html')
  expect(page.locator('.profileBody')).to_contain_text('No answers yet')
  page.wait_for_function('ready&&!checking')
  ids=page.evaluate("""()=>{
   answers={0:47,1:2,2:0,3:-1,4:'2000',5:2,6:0,12:1,84:0,107:-1}
   const ids=all.slice().sort((a,b)=>tests(b).length-tests(a).length).slice(0,5).map(s=>s.id)
   for(const id of ids)saved.add(id)
   localStorage.setItem(savedKey,JSON.stringify(ids))
   draw();return ids
  }""")
  expect(page.locator('[data-question]')).to_have_count(10)
  assert page.evaluate('!localStorage.getItem(profileKey)')
  page.locator('[data-question="0"]').click()
  page.locator('#responseValue').fill('48')
  page.locator('.responseEdit .primary').click()
  expect(page.locator('[data-question="0"] strong')).to_have_text('48 years')
  page.locator('.finderNav a[href="/trials.html"]').click()
  page.locator('#profileTab').click()
  expect(page.locator('[data-question="0"] strong')).to_have_text('48 years')
  page.locator('.memory input').check()
  page.reload()
  page.wait_for_function('ready&&!checking')
  expect(page.locator('[data-question]')).to_have_count(10)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.locator('#saved').click()
  expect(page.locator('.dashTabs')).to_have_count(0)
  expect(page.locator('main')).not_to_contain_text('For you')
  page.locator('.appointment').click()
  picks=page.locator('[name=trial]')
  expect(page.locator('[name=trial]:checked')).to_have_count(4)
  picks.last.check()
  expect(page.locator('#createPDF')).to_be_disabled()
  picks.last.uncheck()
  def pdf(name):
   with page.expect_download() as dl:page.locator('#createPDF').click()
   path=Path(tmp)/(name+'.pdf')
   dl.value.save_as(path)
   if not which('pdftotext'):return ''
   text=subprocess.check_output(['pdftotext','-layout',str(path),'-']).decode()
   assert text.count('\f')==1 and 'Compared on evahealth.com.au, a free comparison app for breast cancer clinical trials.' in text
   assert sum('eva' in line.split() for line in text.splitlines()) == 2
   return text
  text=pdf('four')
  if text:
   assert '48 years' not in text and 'Unconfirmed' in text and 'Matches' in text
   assert sum(key in text for key in ids)==4
  for i in range(1,4):picks.nth(i).uncheck()
  page.locator('.pdfAnswers summary').click()
  page.locator('[name=answer][value="0"]').check()
  text=pdf('one')
  if text:assert '48 years' in text
  page.locator('#shareChecks').uncheck()
  text=pdf('private')
  if text:assert '48 years' not in text and 'Criteria only' in text and 'Unconfirmed' not in text
  page.keyboard.press('Escape')
  page.go_back()
  expect(page.locator('#profileTab')).to_have_attribute('aria-current','page')
  page.locator('.profileHeading button').click()
  page.locator('#clearResponses').click()
  expect(page.locator('.profileBody')).to_contain_text('No answers yet')
  assert page.evaluate('saved.size===5 && !Object.keys(answers).length')
  page.goto(base+'/recommended.html')
  expect(page.locator('#saved')).to_have_attribute('aria-current','page')
  assert not errors,errors
  print(width,'passed')
  page.close()
