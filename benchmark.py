import sys,os,threading,gzip,functools,json
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
@functools.cache
def data(path):
 raw=Path(path).read_bytes()
 compress=path.endswith(('.html','.js','.css','.json','.svg'))
 return (gzip.compress(raw,6) if compress else raw),compress
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  path=self.translate_path(self.path)
  if os.path.isdir(path):path+='/index.html'
  if not os.path.isfile(path):return self.send_error(404)
  raw,z=data(path)
  self.send_response(200)
  self.send_header('Content-Type',self.guess_type(path))
  if z:self.send_header('Content-Encoding','gzip')
  self.send_header('Content-Length',str(len(raw)))
  self.send_header('Cache-Control','max-age=600')
  self.end_headers()
  try:self.wfile.write(raw)
  except OSError:pass
os.chdir(sys.argv[1])
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(srv.server_port)
routes=['/','/cities/sydney/','/hospitals/austin-health/','/guides/her2/','/studies/']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for mob in [True,False]:
  for path in routes:
   for n in range(int(sys.argv[2])):
    p=b.new_page(viewport={'width':390 if mob else 1440,'height':844 if mob else 900},is_mobile=mob,device_scale_factor=2 if mob else 1)
    p.on('pageerror',lambda e:print('ERROR',str(e)[:130],flush=True))
    c=p.context.new_cdp_session(p)
    c.send('Network.enable')
    c.send('Network.setBlockedURLs',{'urls':['https://*']})
    c.send('Network.emulateNetworkConditions',dict(offline=False,latency=100 if mob else 35,downloadThroughput=375000 if mob else 2500000,uploadThroughput=250000))
    c.send('Emulation.setCPUThrottlingRate',{'rate':3 if mob else 1})
    p.add_init_script("""window.stats={lcp:0,cls:0};new PerformanceObserver(l=>{for(let e of l.getEntries()){stats.lcp=e.startTime;stats.el=e.element?.tagName}}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(let e of l.getEntries())if(!e.hadRecentInput)stats.cls+=e.value}).observe({type:'layout-shift',buffered:true})""")
    p.goto(url+path,wait_until='domcontentloaded')
    p.wait_for_timeout(2250 if mob else 1350)
    r=p.evaluate("""()=>({...stats,fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,bytes:performance.getEntries().reduce((a,e)=>a+(e.encodedBodySize||0),0),overflow:document.documentElement.scrollWidth>innerWidth})""")
    print(json.dumps([mob,path,r]),flush=True)
    p.context.close()
