"""Contact navigation and accessible names. Offline only, never submit or dial."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright,expect
import re,json
origin='https://evahealth.com.au/'
def serve(route):
    req=route.request
    if req.method=='GET' and req.url.startswith(origin):
        path=Path(req.url[len(origin):].split('?')[0])
        if path.is_file() and path.resolve().is_relative_to(Path.cwd()):
            return route.fulfill(path=path)
    route.abort()

def use(button,touch):
    if touch: button.tap()
    else: button.press('Enter')

failures=[]
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=which('chromium'))
    for lang in ('es','zh-Hans','zh-Hant','en'):
        ui={} if lang=='en' else json.loads(Path('locales',lang+'.json').read_text())['ui']
        def tr(key):
            return key if lang=='en' else ui.get(key,'[missing]')
        p=b.new_page(has_touch=True,reduced_motion='reduce')
        p.route('**/*',serve)
        p.set_default_timeout(8000)
        p.goto(origin+'trial.html?id=NCT06909032&lang='+lang)
        p.wait_for_function("lang=>typeof ready!=='undefined'&&ready&&!checking&&document.documentElement.lang.startsWith(lang)",arg=lang)
        for width in (320,390,768,1440):
            p.set_viewport_size({'width':width,'height':844})
            touch=width<=390
            issues=[]
            def check_action(selector,key):
                button=p.locator(selector)
                label=tr(key)
                name=p.locator('.siteIdentity b').first.inner_text()
                if label not in button.inner_text(): issues.append(key)
                if not p.get_by_role('button',name=re.compile(re.escape(label)+'.*'+re.escape(name))).count():
                    issues.append(selector+' name')
                rect=button.bounding_box()
                assert rect['height']>=44 and rect['x']>=0 and rect['x']+rect['width']<=width+1
            p.evaluate("openTrial('NCT06909032')")
            jump=p.locator('.studyJumps button').last
            if width>950: jump.focus()
            if tr('Site & contact') not in jump.inner_text(): issues.append('jump')
            expect(jump).to_be_in_viewport()
            use(jump,touch)
            expect(p.locator('#studySites')).to_be_focused()
            assert p.evaluate('!modal.open')
            def select(city):
                use(p.locator('.changeSite'),touch)
                use(p.locator('.siteSelect').filter(has_text=city).first,touch)
            select('Windsor Gardens')
            check_action('#contact','Contact study team')
            use(p.locator('#contact'),touch)
            assert p.locator('#info a').get_attribute('href')=='tel:0881643600'
            p.keyboard.press('Escape')
            select('Toowoomba')
            check_action('#contact','Ask Eva to check for me')
            check_action('#teamContact','Contact study team')
            use(p.locator('#contact'),touch)
            expect(p.locator('#statusRequest')).to_be_visible()
            p.keyboard.press('Escape')
            use(p.locator('#teamContact'),touch)
            assert p.locator('dialog [data-registry-contact] a[href*="anzctr.org.au"]').count()==1
            p.keyboard.press('Escape')
            p.evaluate("openTrial('ACTRN12623000657628')")
            check_action('#contact','Find study contacts')
            use(p.locator('#contact'),touch)
            registry=p.locator('dialog [data-registry-contact] a')
            assert 'ACTRN12623000657628' in registry.get_attribute('href')
            if tr('Open ANZCTR contacts') not in registry.inner_text(): issues.append('registry')
            p.keyboard.press('Escape')
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if issues: failures.append((width,lang,issues))
            print(width,lang,issues)
        p.close()
assert not failures,failures
