"""Every study needs a current plain-language guide, shown in full on its page."""
import json,re
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parent.parent
load=lambda f:json.loads((root/f).read_text())
guides=load('study-guides.json')
studies=load('au.json')['studies']+load('anzctr.json')['studies']
local=re.search(r'const siteStudies=\[.*?\n\]',(root/'real.js').read_text(),re.S)[0]
extra=re.findall(r"^ \{id:'(NCT\d{8})'",local,re.M)
assert set(extra)=={'NCT06909032','NCT07106632','NCT06253130'},extra
twins={a for s in studies for a in s.get('aliases',[])}|{'ACTRN12625000309482'}
missing=[s['id'] for s in studies if s['id'] not in twins and guides.get(s['id'],{}).get('date')!=s['updated']]
assert not missing,('Write or recheck these guides',missing)
for key in extra:assert key in guides,key
for key,g in guides.items():
    assert 20<=len(g['overview'].split())<=80,(key,len(g['overview'].split()))
    assert 3<=len(g['steps'])<=7 and len(g['include'])>=2 and g['exclude'],key
    for text in [g['overview'],g['length'],*g['steps'],*g['include'],*g['exclude']]:
        assert '—' not in text and 'undefined' not in text,(key,text)
    assert json.loads((root/'study-guides'/(key.lower()+'.json')).read_text())==g,key

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as p:
    browser=p.chromium.launch()
    page=browser.new_page(viewport={'width':390,'height':844})
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.route(re.compile('^https://'),lambda r:r.abort())
    for key,g in guides.items():
        page.goto(base+'/trial.html?id='+key)
        expect(page.locator('#guideOverview h3').first).to_have_text('What happens if you join')
        assert page.locator('#guideOverview > ul').first.locator('> li').count()==len(g['steps']),key
        lists=page.locator('#guideCriteria > ul')
        assert [lists.nth(i).locator('> li').count() for i in (0,1)]==[len(g['include']),len(g['exclude'])],key
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),key
    # A hospital's own page is linked from the study and from the hospitals it names.
    page.goto(base+'/trial.html?id=NCT04889924')
    link='https://www.genesiscare.com/au/clinical-trials/listings/adarnat'
    expect(page.locator(f'.officialListings a[href="{link}"]')).to_have_count(1)
    expect(page.locator('.siteStatus a')).to_have_attribute('href',link)
    # The page still works when the guide cannot load.
    page.route('**/study-guides/*',lambda r:r.abort())
    page.goto(base+'/trial.html?id=NCT07413939')
    expect(page.locator('#guideOverview .officialListings')).to_be_visible()
    expect(page.locator('#guideCriteria li').first).to_be_visible()
    assert not errors,errors
    browser.close()
server.shutdown()
print(len(guides),'study guides passed.')
