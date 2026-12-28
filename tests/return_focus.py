"""Direct trial entry, Results and reopening. Route every request offline."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright, expect

origin='https://evahealth.com.au/'
failures=[]
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=which('chromium'))
    for width in [320,390,768,1440]:
        prefix='m' if width<=760 else 'd'
        for touch in [False,True]:
            events=[]
            def serve(route):
                req=route.request
                if req.url=='https://eva-visit-counts.khalaresearch.chatgpt.site/ux':
                    assert not {'cookie','referer'} & req.headers.keys()
                    events.append(req.post_data)
                    return route.fulfill(status=204,headers={'Access-Control-Allow-Origin':origin[:-1]})
                if req.url.startswith(origin) and req.method=='GET':
                    path=Path(req.url[len(origin):].split('?')[0])
                    if path.is_file() and path.resolve().is_relative_to(Path.cwd()):
                        return route.fulfill(path=path)
                route.abort()
            p=browser.new_page(viewport={'width':width,'height':760},has_touch=touch,reduced_motion='reduce')
            p.route('**/*',serve)
            p.set_default_timeout(6500)
            p.goto(origin+'trials.html')
            p.wait_for_function('ready&&!checking')
            cards=p.locator('#hits .trial')
            order=cards.evaluate_all('rows=>rows.map(r=>r.dataset.study)')
            assert len(order)>1
            p.add_init_script("Object.defineProperty(navigator,'webdriver',{value:false})")
            for study in [order[-1],order[0]]:
                events.clear()
                p.evaluate("sessionStorage.clear()")
                p.goto(origin+'trial.html?id='+study)
                p.wait_for_function('ready&&!checking&&mode==="detail"')
                expect(p.locator('#studySites')).to_be_visible()
                p.wait_for_timeout(100)
                assert events==[prefix+'v'],events
                results=p.locator('.navline .help')
                if touch: results.tap()
                else: results.press('Enter')
                title=p.locator(f'#hits [data-study="{study}"] .openTitle')
                expect(title).to_be_focused()
                p.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))')
                assert cards.evaluate_all('rows=>rows.map(r=>r.dataset.study)')==order
                y=title.bounding_box()
                if y['y']<0 or y['y']+y['height']>760:
                    failures.append((width,touch,study,round(y['y'])))
                if study==order[0]: assert p.evaluate('scrollY')==0
                if touch: p.locator(f'#hits [data-study="{study}"] .cardBottom .primary').tap()
                else: p.keyboard.press('Enter')
                p.wait_for_function('id=>mode==="detail"&&focused===id',arg=study)
                p.wait_for_timeout(120)
                assert sorted(events)==sorted(prefix+c for c in 'vlw'),events
                print(width,'touch' if touch else 'keyboard',study,round(y['y']),events)
            p.close()
assert not failures, failures
