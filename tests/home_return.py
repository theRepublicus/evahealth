"""Offline homepage study navigation. Never forward counters or third-party traffic."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright, expect

origin='https://evahealth.com.au/'
failures=[]
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=which('chromium'))
    for width in (320,390,768,1440):
        prefix='m' if width<=760 else 'd'
        for touch in (False,True):
            events=[]
            def serve(route):
                req=route.request
                if req.url=='https://eva-visit-counts.khalaresearch.chatgpt.site/ux':
                    assert not {'cookie','referer'} & req.headers.keys()
                    events.append(req.post_data)
                    return route.fulfill(status=204,headers={'Access-Control-Allow-Origin':origin[:-1]})
                if req.url.startswith(origin) and req.method=='GET':
                    path=Path(req.url[len(origin):].split('?')[0])
                    if path.is_dir(): path=path/'index.html'
                    if path.is_file() and path.resolve().is_relative_to(Path.cwd()):
                        return route.fulfill(path=path)
                route.abort()
            p=browser.new_page(viewport={'width':width,'height':844},has_touch=touch,reduced_motion='reduce')
            p.route('**/*',serve)
            p.set_default_timeout(9000)
            p.add_init_script("Object.defineProperty(navigator,'webdriver',{value:false})")
            def use(el):
                if touch: el.tap()
                else: el.press('Enter')
            p.goto(origin)
            p.wait_for_function("typeof ready!=='undefined'&&ready&&!checking")
            if touch: use(p.locator('#rs'))
            cards=p.locator('#cards a[data-trial]')
            order=cards.evaluate_all('links=>links.map(a=>a.dataset.trial)')
            link=cards.nth(1)
            link.evaluate("a=>a.scrollIntoView({block:'center'})")
            use(link)
            p.wait_for_function("id=>mode==='detail'&&focused===id",arg=order[1])
            use(p.locator('.navline .help'))
            expect(link).to_be_visible()
            p.wait_for_timeout(200)
            assert cards.evaluate_all('links=>links.map(a=>a.dataset.trial)')==order
            assert events==[prefix+'v'],events
            active=p.evaluate("homeRoot.activeElement?.dataset.trial||document.activeElement.tagName")
            y=link.bounding_box()['y']
            p.keyboard.press('Tab')
            # A glossary button can precede the next study link in the tab order.
            following=p.evaluate("homeRoot.activeElement?.closest('article')?.querySelector('a[data-trial]')?.dataset.trial")
            if active!=order[1] or following!=order[2] or not 0<=y<844:
                failures.append((width,touch,active,following,round(y)))
            print(width,touch,active,following,round(y),events)
            p.close()
assert not failures,failures
