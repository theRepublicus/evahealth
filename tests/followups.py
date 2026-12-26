"""Verify site-specific follow-ups, language changes and opt-in storage."""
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
  key=page.evaluate("""()=>{
   const s=all.find(s=>s.sites.filter(l=>!unnamedSite(l)).length>1&&tests(s).length)
   const l=s.sites.filter(l=>!unnamedSite(l)).at(-1)
   saved.add(s.id); localStorage.setItem(savedKey,JSON.stringify([s.id]))
   draw();openTrial(s.id);chooseSite(s.id,s.sites.indexOf(l))
   answers[tests(s)[0][0]]=-1;updateCheck(s)
   return l.key
  }""")
  expect(page.locator('#check .nextPlan')).to_contain_text('How does this requirement apply')
  assert page.evaluate('followList().length===0')
  # New follow-ups are not offered. One saved earlier can still be changed.
  expect(page.locator('.contactPlan')).to_have_count(0)
  page.evaluate("key=>storeFollow(key,{key,day:planDay(),due:planDay(7),status:'waiting'},findStudy(focused))",key)
  page.locator('.contactPlan summary').click()
  page.locator('[name=due]').fill('2001-01-01')
  page.locator('.contactPlan .primary').click()
  expect(page.locator('.contactPlan [role=alert]')).to_contain_text('Choose')
  page.locator('[name=due]').fill(page.evaluate('planDay()'))
  page.locator('.contactPlan .primary').click()
  expect(page.locator('.contactPlan summary')).to_contain_text('Follow up now')
  assert page.evaluate('followList()[0].key')==key
  for state,label in [('reply','Reply received'),('appointment','Appointment')]:
   page.locator('.contactPlan summary').click()
   page.locator('.contactPlan select').select_option(state)
   if state=='appointment':
    expect(page.locator('[data-due-label]')).to_have_text('Appointment date')
   page.locator('[name=due]').fill(page.evaluate('planDay(3)'))
   page.locator('.contactPlan .primary').click()
   expect(page.locator('.contactPlan summary')).to_contain_text(label)
   assert page.evaluate('followList()[0].status')==state
  page.locator('.contactPlan summary').click()
  with page.expect_download() as dl:
   page.get_by_text('Add to calendar',exact=True).click()
  calendar=dl.value.path().read_text()
  assert 'CLASS:PRIVATE' in calendar and 'DTSTART;VALUE=DATE:'+page.evaluate('planDay(3)').replace('-','') in calendar
  assert all(x not in calendar for x in [key.split('|')[0],key.split('|')[1],'breast','@example'])
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  for lang,label in [('es','Tus próximos pasos'),('zh-Hans','接下来可以做什么'),('zh-Hant','接下來可以做甚麼'),('en','Your next steps')]:
   page.goto(base+'/profile.html?lang='+lang)
   page.wait_for_function('ready&&!checking')
   expect(page.locator('.nextPlan h2')).to_have_text(label)
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.locator('[data-follow] button').first.click()
  expect(page.locator('.contactPlan')).to_be_visible()
  assert page.evaluate('selected(findStudy(focused)).key')==key
  page.go_back()
  page.locator('[data-follow] .help').click()
  assert page.evaluate('!followList().length&&!localStorage.getItem(profileKey)')
  assert not errors, errors
  print(width,'passed')
