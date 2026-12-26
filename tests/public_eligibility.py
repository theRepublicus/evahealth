"""Check all standalone study pages without contacting external sites."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from shutil import which
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=which('chromium'))
    pages=list(Path('studies').glob('nct*/index.html'))
    assert pages
    for width in [390,1440]:
        p=browser.new_page(viewport={'width':width,'height':850},reduced_motion='reduce')
        p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) else r.abort())
        p.set_default_timeout(7500)
        for f in pages:
            p.goto(base+str(f.parent)+'/',wait_until='domcontentloaded')
            assert p.evaluate("""()=>{
              const entries=document.querySelectorAll('details.audience')
              const panel=entries[0]
              if(entries.length!==1||panel.open||!panel.querySelector('p').textContent.trim())return false
              panel.querySelector('summary').click()
              return panel.open&&panel.querySelector('p').offsetHeight>0&&panel.scrollWidth<=panel.clientWidth+1
            }"""),f
        p.goto(base+'studies/nct07527819/')
        p.locator('.studyLinks .cta').click()
        expect(p.locator('#checkBody')).to_be_visible()
        p.wait_for_function('ready&&!checking')
        expect(p.locator('#checkBody')).to_be_visible()
        print(width,len(pages),'passed',flush=True)
        p.close()
