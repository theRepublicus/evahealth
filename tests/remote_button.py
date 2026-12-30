"""Check the home trial shortcut with and without the secondary stylesheet."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
import json

origin='https://evahealth.com.au/'
def serve(route):
    req=route.request
    if req.method=='GET' and req.url.startswith(origin):
        path=Path(req.url[len(origin):].split('?')[0] or 'index.html')
        if blocked and path.name=='home-sections.css':
            return route.abort()
        if path.is_file() and path.resolve().is_relative_to(Path.cwd()):
            return route.fulfill(path=path)
    route.abort()

failed=[]
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=which('chromium'))
    for blocked in [False,True]:
        for lang in ['es','en','zh-Hans','zh-Hant']:
            p=browser.new_page(has_touch=True,reduced_motion='reduce')
            p.route('**/*',serve)
            p.set_default_timeout(15000)
            p.goto(origin+'?lang='+lang)
            p.wait_for_function("lang=>typeof ready!=='undefined'&&ready&&!checking&&document.documentElement.lang.startsWith(lang)",arg=lang)
            button=p.locator('#remoteSearch')
            if button.is_hidden():
                assert not p.evaluate('all.some(s=>accessFor(s)&&!bad(s))')
                p.close()
                continue
            label='See study with remote or local visits'
            if p.evaluate('all.filter(s=>accessFor(s)&&!bad(s)).length')==1:
                if lang!='en': label=json.loads(Path('locales',lang+'.json').read_text())['ui'][label]
                assert label in button.inner_text()
            for width in [320,390,768,1440]:
                p.set_viewport_size({'width':width,'height':844})
                p.evaluate('()=>document.fonts.ready.then(()=>true)')
                size=button.evaluate("""b=>{
                  const r=b.getBoundingClientRect()
                  return [document.documentElement.scrollWidth,Math.round(r.left),Math.round(r.right),
                    Math.round(r.height),b.scrollWidth-b.clientWidth,b.scrollHeight-b.clientHeight]
                }""")
                print(blocked,lang,width,size)
                full,left,right,height,dx,dy=size
                if full>width or left<0 or right>width or height<44 or dx>1 or dy>1:
                    failed.append((blocked,lang,width,size))
            p.set_viewport_size({'width':390 if blocked else 1440,'height':844})
            if blocked: button.tap()
            else: button.press('Enter')
            p.wait_for_selector('#hits .trial')
            assert p.evaluate("accessOnly&&filtered().length>0&&filtered().every(s=>!!accessFor(s))")
            p.close()
assert not failed,failed
