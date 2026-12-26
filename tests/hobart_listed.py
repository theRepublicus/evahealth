"""PUMA and OPTIMA Young sit in the main results beside FERTILE. Run from the repo root."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright,expect
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=which('chromium'))
 for width in [375,1280]:
  t=b.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.route('https://**',lambda r:r.abort())
  t.goto(base+'/trials.html')
  t.wait_for_function('ready&&!checking')
  t.evaluate("category=1;limit=9;draw()")
  order=t.evaluate("[...document.querySelectorAll('.trial[data-study]')].map(x=>x.dataset.study)")
  start=order.index('NCT07527819')
  assert order[start:start+3]==['NCT07527819','NCT06909032','NCT07106632'],order
  for id,name,note in [('NCT06909032','PUMA','Icon lists this study as open'),('NCT07106632','OPTIMA Young','The registry does not list it yet')]:
   card=t.locator(f'.trial[data-study="{id}"]')
   expect(card.locator('.trialTitle')).to_contain_text(name)
   expect(card.locator('.listing.confirmed')).to_have_count(2 if name=='PUMA' else 1)
   # The answers screen people out, and a full registry refresh keeps the study.
   assert t.evaluate(f"!bad(findStudy('{id}'),{{0:id=='NCT06909032'?60:40,1:1,2:1,3:0}})".replace('id==',f"'{id}'=="))
   assert t.evaluate(f"!!bad(findStudy('{id}'),{{2:0}})")
   assert t.evaluate(f"combinedStudies([]).some(s=>s.id==='{id}')")
   t.goto(base+'/trial.html?id='+id)
   t.wait_for_function('ready&&!checking')
   expect(t.locator('.openingNote')).to_contain_text(note)
   expect(t.locator('.siteStatus.verified')).to_contain_text('26 Dec 2026')
   t.locator('#contact').click()
   expect(t.locator('#info a[href="tel:0362402600"]')).to_be_visible()
   assert t.evaluate(f"!!findStudy('{id}')")
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
   t.goto(base+'/trials.html');t.wait_for_function('ready&&!checking');t.evaluate("category=1;limit=9;draw()")
  # The Australian registry record is the same trial: one listing, every hospital, and old links still work.
  assert t.evaluate("!findStudy('ACTRN12625000309482')&&findStudy('NCT06909032').sites.length===5")
  t.evaluate("localStorage.setItem('eva.registry.bookmarks.1',JSON.stringify(['ACTRN12625000309482']))")
  t.goto(base+'/trial.html?id=ACTRN12625000309482')
  t.wait_for_function('ready&&!checking')
  assert t.evaluate("saved.has('NCT06909032')")
  expect(t.locator('.studyTitle h1')).to_contain_text('PUMA')
  t.wait_for_function('ready&&!checking')
  t.evaluate("chooseSite('NCT06909032',findStudy('NCT06909032').sites.findIndex(l=>l.city==='Toowoomba'));enquiry('NCT06909032',true)")
  expect(t.locator('#info a[href*="anzctr.org.au"]')).to_be_visible()
  expect(t.locator('#info a[href^="tel:"]')).to_have_count(0)
  t.keyboard.press('Escape')
  # Windsor Gardens confirmed it is enrolling, and patients get its own number.
  t.evaluate("chooseSite('NCT06909032',findStudy('NCT06909032').sites.findIndex(l=>l.city==='Windsor Gardens'))")
  expect(t.locator('.siteStatus.verified')).to_contain_text('26 Dec 2026')
  expect(t.locator('.openingNote')).to_contain_text('enrolling patients')
  t.locator('#contact').click()
  expect(t.locator('#info a[href="tel:0881643600"]')).to_be_visible()
  t.keyboard.press('Escape')
  expect(t.locator('.station')).not_to_contain_text('Estimate travel costs')
  expect(t.locator('.station')).not_to_contain_text('Copy link')
  # Only a study known to be open can lead the home page.
  assert t.evaluate("[homeVerified(findStudy('NCT06909032')).length,homeVerified(findStudy('NCT07106632')).length]")==[2,0]
  t.goto(base+'/trials.html');t.wait_for_function('ready&&!checking')
  for word,id in [('PUMA','NCT06909032'),('OPTIMA','NCT07106632'),('FERTILE','NCT07527819')]:
   t.fill('#query',word)
   expect(t.locator(f'.trial[data-study="{id}"]')).to_be_visible()
   t.fill('#query','');t.evaluate('switchCat(0)')
  assert not errors,errors
  print(width,'passed')
 b.close()
