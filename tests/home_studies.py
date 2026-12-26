"""Home page studies: verified, recruiting hospitals first. Run from the repo root."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright,expect
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=which('chromium'))
 for width in [375,1440]:
  t=b.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.route('https://**',lambda r:r.abort())
  t.goto(f'http://127.0.0.1:{server.server_port}/')
  t.wait_for_selector('#cards [data-trial]')
  t.wait_for_function('ready&&!checking')
  ids=lambda:t.evaluate("[...homeRoot.querySelectorAll('#cards [data-trial]')].map(a=>a.dataset.trial)")
  ticks=lambda:t.locator('#cards .verifiedLine')
  expect(ticks()).to_have_count(3)
  expect(t.locator('#scope')).to_have_text('A green tick means the hospital has confirmed the study with Eva.')
  t.evaluate('homeType=1;refreshHome()')
  assert set(ids())=={'NCT07527819','NCT06909032','NCT04889924'},ids()
  expect(ticks()).to_have_count(3)
  # Sydney keeps verified studies first. Perth has none nearby, so distance decides.
  t.evaluate("homeType=0;answers[4]='2000';delete answers[5];refreshHome()")
  expect(ticks()).to_have_count(3)
  t.evaluate("answers[4]='6000';refreshHome()")
  expect(ticks()).to_have_count(0)
  assert t.evaluate("siteKm(findStudy(homeRoot.querySelector('#cards [data-trial]').dataset.trial).sites.slice().sort((a,b)=>siteKm(a)-siteKm(b))[0])<50")
  # A verified hospital that stops recruiting loses its place.
  t.evaluate("answers[4]=-1;const s=findStudy('NCT07173751');s.sites.forEach(l=>{if(verifiedSite(s,l))l.review={...l.review,available:false}});refreshHome()")
  assert 'NCT07173751' not in ids(),ids()
  expect(ticks()).to_have_count(2)
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  # Side by side, every part of a card starts at the same height as its neighbours.
  if width==1440:
   for kind in (0,1):
    t.evaluate(f"answers[4]=-1;homeType={kind};refreshHome()")
    for part in ['h3','.placeLine','.verifiedLine','.whatLine','.whoLine','a[data-trial]']:
     tops=t.evaluate("p=>[...homeRoot.querySelectorAll('#cards article')].map(a=>a.querySelector(p)).filter(Boolean).map(e=>Math.round(e.getBoundingClientRect().top-e.closest('article').getBoundingClientRect().top))",part)
     assert tops and max(tops)-min(tops)<=1,(kind,part,tops)
  assert not errors,errors
  print(width,'passed')
 b.close()
