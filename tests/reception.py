"""Offline only. Prevent dialling and intercept all requests, including counters."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright

origin = 'https://evahealth.com.au/'
cases = [('NCT06909032','Hobart','0362402600'), ('NCT06909032','Windsor Gardens','0881643600'),
         ('NCT07106632','Hobart','0362402600')]
labels = {'en':'Call reception','es':'Llamar a recepción','zh-Hans':'致电前台','zh-Hant':'致電櫃檯'}
failures = []
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=which('chromium'))
    for width in [320,390,768,1440]:
        for lang,label in labels.items():
            events = []
            def serve(route):
                req = route.request
                if req.url=='https://eva-visit-counts.khalaresearch.chatgpt.site/ux':
                    assert not {'cookie','referer'} & req.headers.keys()
                    events.append(req.post_data)
                    return route.fulfill(status=204,headers={'Access-Control-Allow-Origin':origin[:-1]})
                if req.url.startswith(origin) and req.method=='GET':
                    path = Path(req.url[len(origin):].split('?')[0])
                    if path.is_file() and path.resolve().is_relative_to(Path.cwd()):
                        return route.fulfill(path=path)
                route.abort()
            page = browser.new_page(viewport={'width':width,'height':844},has_touch=True,reduced_motion='reduce')
            page.route('**/*',serve)
            page.set_default_timeout(6000)
            page.add_init_script("""Object.defineProperty(navigator,'webdriver',{value:false});
              document.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()},true)""")
            page.goto(origin+'trial.html?id=NCT06909032&lang='+lang)
            page.wait_for_function('lang=>typeof ready!=="undefined"&&ready&&!checking&&document.documentElement.lang.startsWith(lang)',arg=lang)
            for i,(study,city,number) in enumerate(cases):
                page.evaluate("""([id,city])=>{
                  if(focused!==id)openTrial(id)
                  chooseSite(id,findStudy(id).sites.findIndex(l=>l.city===city))
                }""",[study,city])
                button=page.locator('#contact')
                if i==1: button.press('Enter')
                else: button.tap()
                link=page.locator('#info a')
                assert link.get_attribute('href')=='tel:'+number
                assert city in page.locator('.enquiry strong').first.inner_text()
                assert link.bounding_box()['height']>=44
                assert page.evaluate('modal.scrollWidth<=modal.clientWidth+1')
                if label not in link.inner_text() or page.locator('.enquiry small').count() or 'Email drafts' in page.locator('.enquiry').inner_text():
                    failures.append((width,lang,city,'phone instructions'))
                if i==0:
                    page.wait_for_timeout(100)
                    prefix='m' if width<=760 else 'd'
                    if sorted(events)!=sorted(prefix+c for c in 'voec'):
                        failures.append((width,lang,events.copy()))
                if i==1: link.tap()
                else: link.press('Enter')
                page.keyboard.press('Escape')
            page.wait_for_timeout(100)
            if sorted(events)!=sorted(prefix+c for c in 'voecki'):
                failures.append((width,lang,events.copy()))
            # A registry link is neither a phone/email option nor a direct click.
            for alias in [True,False]:
                page.evaluate("""alias=>{
                  sessionStorage.removeItem('eva.ux.1')
                  if(alias){
                    const id='NCT06909032'
                    openTrial(id)
                    chooseSite(id,findStudy(id).sites.findIndex(l=>l.city==='Toowoomba'))
                    enquiry(id,true)
                  } else enquiry(all.find(s=>isANZ(s.id)).id)
                }""",alias)
                registry=page.locator('dialog a[href*="anzctr.org.au"]')
                assert not page.locator('#info a[href^="tel:"],#info a[href^="mailto:"]').count()
                registry.press('Enter')
                registry.tap()
                page.wait_for_timeout(100)
                codes=page.evaluate("JSON.parse(sessionStorage.getItem('eva.ux.1')||'{}').flags||''")
                if codes.count('p')!=1 or any(c in codes for c in 'cki'):
                    failures.append((width,lang,alias,'registry',codes))
                page.keyboard.press('Escape')
            print(width,lang,events)
            page.close()
assert not failures,(len(failures),failures[:6])
