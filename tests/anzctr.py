"""Run from the generated public directory with Playwright and Chromium."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright,expect
import json
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
feed=json.load(open('anzctr.json'))
catalog=json.load(open('anzctr-catalogue.json'))
ids={s['id'] for s in feed['studies']}
assert len(ids)==len(feed['studies']) and ids=={s['id'] for s in catalog['studies'] if s['current']}
assert len({s['id'] for s in catalog['studies']})==len(catalog['studies'])
assert not ids.intersection(a['id'] for a in feed['held'])
base='http://127.0.0.1:'+str(server.server_port)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=which('chromium'))
 for w in [375,1280]:
  page=b.new_page(viewport={'width':w,'height':860},reduced_motion='reduce')
  page.set_default_timeout(5000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('https://**',lambda r:r.abort())
  page.goto(base+'/trials.html')
  page.wait_for_function('typeof ready!=="undefined"&&ready&&!checking')
  print(w,page.evaluate('all.length'),errors,flush=True)
  assert page.evaluate('new Set(all.map(x=>x.id)).size===all.length')
  assert set(page.evaluate('all.filter(s=>isANZ(s.id)).map(s=>s.id)'))==ids-{'ACTRN12625000309482'}  # Merged into PUMA
  page.fill('#query','ACTRN12623000657628')
  page.locator('.trial .primary').first.click()
  expect(page.locator('.patientOverview')).to_contain_text('olaparib')
  page.locator('#contact').click()
  assert 'anzctr.org.au' in page.locator('dialog a').first.get_attribute('href')
  page.keyboard.press('Escape')
  page.locator('#heart').click()
  page.reload()
  expect(page.locator('#heart')).to_have_attribute('aria-pressed','true')
  page.goto(base+'/trial.html?id=ACTRN12625001091493')
  expect(page.locator('.patientOverview')).to_contain_text('NCT07527819')
  page.goto(base+'/trial.html?id=NCT06380751')
  expect(page.locator('.patientOverview')).to_contain_text('28 days')
  assert not page.locator('.coordinatorTools').count()
  page.screenshot(path='/tmp/study'+str(w)+'.png')
  page.goto(base+'/anzctr/')
  page.fill('#anzSearch','ACTRN12623000657628')
  expect(page.locator('#anzCards article')).to_have_count(1)
  page.locator('#anzCards a').first.click()
  expect(page.locator('.patientOverview')).to_contain_text('olaparib')
  page.evaluate('''async()=>{const rows=all.filter(s=>isANZ(s.id));const x={...rows[0]}
  if(combinedStudies([x]).length!==rows.length+siteStudies.length)throw Error('duplicate')
  const test=all.map(s=>s.id)
  for(const id of test){
   openTrial(id)
   await loadGuide(findStudy(id))
   const panel=document.querySelector('.patientOverview')
   if(!panel||panel.querySelectorAll('li').length<2||panel.textContent.includes('undefined'))throw Error(id)
   if(document.documentElement.scrollWidth>innerWidth)throw Error('overflow '+id)
   if(findStudy(id).sites.length>1)chooseSite(id,1)
  }}''')
  page.evaluate('''()=>{const s=anzFeed.studies[0]
   const nct={id:'NCT00000000',title:'Distinct title',aliases:[s.id]}
   if(combinedStudies([nct]).some(t=>t.id===s.id))throw Error('secondary id duplicate')
   if(combinedStudies([{...nct,aliases:[],title:s.title.toUpperCase()}]).some(t=>t.id===s.id))throw Error('title duplicate')
  }''')
  assert not errors,errors
  print(w,'passed')
  page.close()
