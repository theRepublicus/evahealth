"""Patient journey regression checks. Run from the published web root."""
from playwright.sync_api import sync_playwright
import http.server,threading,os,shutil,json,sys
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
urls=json.load(open(sys.argv[1]))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
 t=b.new_page(viewport={'width':360,'height':820})
 t.set_default_timeout(3500)
 t.route('https://**', lambda r:r.abort())
 t.goto(base+'/guide/')
 t.locator('main a.cta').first.click()
 assert '/quiz.html' in t.url
 print('Quiz entry',t.locator('body').inner_text()[:110])
 for u in urls:
  if not u.startswith('/hospitals/'):continue
  t.goto(base+u)
  t.locator('a[href="#studies"]').first.click()
  assert t.locator('#list .copy').count()==t.locator('#list .contact .route').count()>0,u
  assert t.locator('#list .contact a[href^="mailto:"],#list .contact a[href^="tel:"]').count(),u
  t.locator('#list a.open').first.click()
  assert '/studies/nct' in t.url and t.locator('#locations').count(),u
 b.close()
server.shutdown()
