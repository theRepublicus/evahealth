import os,shutil,json
from playwright.sync_api import sync_playwright
from pathlib import Path
import threading,http.server
srv=http.server.ThreadingHTTPServer(('localhost',8172),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv("CHROMIUM") or shutil.which("chromium"),args=['--no-sandbox'])
 for w in (320,390,1280):
  page=b.new_page(viewport={'width':w,'height':820})
  page.set_default_timeout(2500)
  page.route('https://**',lambda r:r.abort())
  page.goto('http://localhost:8172/')
  page.locator('a[lang=zh-Hans]:visible').first.click()
  for path in ('zh','zh-hant'):
   if path=='zh-hant':page.locator('a[lang=zh-Hant]').click()
   page.wait_for_url('**/'+path+'/')
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   assert page.locator('li').count()==len(json.loads(Path("studies.json").read_text())["studies"])+len(json.loads(Path("anzctr.json").read_text())["studies"])
   page.click('#guided')
   page.locator('#quizbox button').first.click()
   page.fill('#quizbox input','55')
   for step in range(4):page.locator('#quizbox button').first.click()
   assert page.locator('#ranked').is_visible() and page.locator('li:visible .reason').first.inner_text()
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   page.click('#resetQuiz')
   page.select_option('#region','NSW')
   assert 0<page.locator('li:visible').count()<=6
   page.click('#clear')
   page.click('#more')
   assert page.locator('li:visible').count()==12
   for key in [json.loads(Path(f).read_text())["studies"][0]["id"] for f in ("anzctr.json","studies.json")]:
    page.fill('#term',key)
    assert page.locator('li:visible a').get_attribute('href').endswith(key)
   page.locator('#ask input').nth(3).check()
   page.emulate_media(media='print')
   assert page.locator('#ask label:visible').count()==1
   assert page.locator('li:visible').count()==0
   page.emulate_media(media='screen')
   print(w,path,'passed')
  page.close()
