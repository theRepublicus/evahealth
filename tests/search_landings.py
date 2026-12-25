"""Walk snapshot landing pages as direct arrivals. Pass a JSON list of GSC paths."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import http.server,threading,os,sys,json,shutil,collections
class Server(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Server)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin='http://127.0.0.1:'+str(srv.server_port)
urls=json.loads(Path(sys.argv[1]).read_text())
results=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
 for width in (360,1280):
  t=b.new_page(viewport={'width':width,'height':820})
  t.route('https://**',lambda r:r.abort())
  errors=[]
  t.on('pageerror',lambda err:errors.append(str(err)[:120]))
  for path in urls:
   assert path.startswith('/') and not path.startswith('//')
   errors.clear()
   response=t.goto(origin+path,wait_until='load')
   d=t.evaluate("""()=>{const a=[...document.querySelectorAll('main a')].filter(x=>x.offsetWidth);return {overflow:Math.max(document.documentElement.scrollWidth-innerWidth,0),h1:[...document.querySelectorAll('h1')].filter(x=>x.offsetWidth).length,links:a.length,broken:[...document.images].filter(x=>x.complete&&!x.naturalWidth&&x.offsetWidth).length,first:Math.round(a[0]?.getBoundingClientRect().y||0),contact:document.querySelector('.contact')?.innerText.split('\\n')[0],empty:document.body.innerText.length<100}}""")
   if path=='/':d['h1']=t.locator('h1:visible').count()
   results.append(dict(width=width,url=path,status=response.status,errors=errors.copy(),**d))
   if os.getenv('CAPTURE') and any(x in path for x in ['macarthur-cancer','peninsula-south','south-western-sydney','nct07527819','cities/geelong','/guide/']):
    t.screenshot(path=os.environ['CAPTURE']+path.strip('/').replace('/','-')[:23]+str(width)+'.png')
  t.close()
 b.close()
srv.shutdown()
Path(sys.argv[2]).write_text(json.dumps(results))
for w in (360,1280):
 print(w,collections.Counter(k for r in results if r['width']==w for k in ['overflow','broken','empty','errors','h1','status'] if r[k]!=(1 if k=='h1' else 200 if k=='status' else [] if k=='errors' else 0)))
assert urls and all(r['status']==200 and r['h1']==1 and not any(r[k] for k in ('errors','broken','empty','overflow')) for r in results), 'Check the saved landing report'
