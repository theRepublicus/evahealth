"""Check patient journeys offline. No forms are sent to Eva or study teams."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=which("chromium"))
    for width in [320,375,390,768,950,951,1024,1051,1280,1440]:
        p=browser.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
        p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else r.abort())
        p.set_default_timeout(4000)
        styles=set()
        art=set()
        for route in ['saved','profile','trials','research']:
            if route=='research':
                p.click('#switchCategory')
            else:
                p.goto(base+'/'+route+'.html')
            b=p.locator('.sectionBanner')
            b.wait_for()
            p.evaluate('document.fonts.ready')
            result=b.evaluate("""e=>{
                const h=e.querySelector('h1'),a=e.querySelector('.vistaArt'),s=getComputedStyle(e)
                const r=e.getBoundingClientRect(),t=h.getBoundingClientRect(),v=a.getBoundingClientRect()
                const btn=document.querySelector('#switchCategory')?.getBoundingClientRect()
                return [r.height,s.padding,s.borderRadius,getComputedStyle(h).font,v.width,v.left-r.left,
                        !btn||btn.top>=r.bottom||btn.left>=t.right]
            }""")
            assert result[0]==(58 if width<=950 else 72) and result[-1],(width,route,result)
            styles.add(tuple(result))
            art.add(b.locator('.vistaArt').inner_html())
        assert len(styles)==1 and len(art)==4,(width,styles,len(art))
        print(width,'passed')
        p.close()
    browser.close()
