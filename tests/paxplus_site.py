"""Run in public after building; verify conflict rows cannot become verified or available."""
import os,threading,http.server,shutil,json,csv
from playwright.sync_api import sync_playwright
class Server(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Server)
threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}'
sid='ACTRN12624001340527'
with open('tools/trial-access/sites.csv') as f:
 rows=[r for r in csv.DictReader(f) if r['study_id']==sid]
assert {r['state'] for r in rows}=={'QLD'},rows
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
 for w in (375,1280):
  for lang in ('en','zh-Hans','zh-Hant','es'):
   t=b.new_page(viewport={'width':w,'height':840})
   t.route('https://**',lambda r:r.abort())
   t.route('**/reviews',lambda r:r.fulfill(json=[],headers={'Access-Control-Allow-Origin':'*'}))
   t.goto(base+'/trial.html?id='+sid+'&lang='+lang)
   t.wait_for_function('typeof ready!=="undefined"&&ready&&!checking')
   actual=t.evaluate('''id=>findStudy(id).sites.map(l=>[l.city,l.state,l.zip,l.review.available,!!siteCheck(findStudy(id),l)])''',sid)
   assert len(actual)==5 and all(not l[4] for l in actual),actual
   assert {(l[0],l[1],l[2],l[3]) for l in actual}=={('Herston','QLD','',True),('Birtinya','QLD','',True),('Southport','QLD','',True),('Garran','ACT','2605',False),('Gateshead','NSW','2290',False)}
   t.locator('.patientOverview details summary').click()
   text=t.locator('.recordMeta').inner_text()
   assert '5 Nov 2024' in text and '10 Nov 2026' in text,text
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
   t.goto(base+'/verification.html')
   t.locator('#stats').wait_for()
   t.wait_for_function("document.querySelector('#stats').textContent.includes('locations')")
   t.fill('input',sid);t.select_option('#filter','conflict')
   assert t.locator('article').count()==2,t.locator('section').inner_text()
   assert 'Garran' in t.locator('section').inner_text() and 'Gateshead' in t.locator('section').inner_text()
   t.close()
   print(w,lang,'date, identities, unavailable conflict and tracker pass',flush=True)
 b.close()
srv.shutdown()
