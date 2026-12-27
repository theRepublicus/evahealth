"""Check translated finder save feedback with local assets and no outbound traffic."""
from pathlib import Path
from shutil import which
import json
from playwright.sync_api import sync_playwright

origin = 'https://evahealth.com.au/'
def serve(route):
    url = route.request.url
    if url.startswith(origin) and route.request.method == 'GET':
        path = Path(url[len(origin):].split('?')[0])
        if path.is_file() and path.resolve().is_relative_to(Path.cwd()):
            return route.fulfill(path=path)
    route.abort()

def activate(button, touch):
    if touch:
        button.tap()
    else:
        button.focus()
        button.press('Enter')

errors = []
with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=which('chromium'))
    for width in [320, 390, 768, 1440]:
        for lang in ['es', 'zh-Hans', 'zh-Hant', 'en']:
            p = browser.new_page(viewport={'width':width,'height':844}, has_touch=True, reduced_motion='reduce')
            p.set_default_timeout(5000)
            p.route('**/*', serve)
            p.goto(origin+'trials.html?lang='+lang)
            p.wait_for_function("code=>typeof ready!=='undefined' && ready && !checking && document.documentElement.lang.startsWith(code)",arg=lang)
            p.goto(origin+'saved.html?lang='+lang)
            p.wait_for_function("code=>typeof ready!=='undefined' && ready && !checking && document.documentElement.lang.startsWith(code)",arg=lang)
            label={'en':'Notifications & account','es':'Notificaciones y cuenta','zh-Hans':'通知与账户','zh-Hant':'通知與帳戶'}[lang]
            assert p.locator('a.help[href="/community/inbox"]').inner_text()==label, (lang, 'saved notification label')
            p.goto(origin+'profile.html?lang='+lang)
            p.wait_for_function("code=>typeof ready!=='undefined' && ready && !checking && document.documentElement.lang.startsWith(code)",arg=lang)
            assert p.locator('a.help[href="/community/inbox"]').inner_text()==label, (lang, 'profile notification label')
            p.goto(origin+'trials.html?lang='+lang)
            p.wait_for_function("code=>typeof ready!=='undefined' && ready && !checking && document.documentElement.lang.startsWith(code)",arg=lang)
            card = p.locator('.trial').first
            button = card.locator('.saveAction')
            toast = p.locator('#toast')
            action = toast.locator('button')
            stored = "id=>JSON.parse(localStorage.getItem(savedKey)||'[]').includes(id)"
            study = card.get_attribute('data-study')
            activate(button, True)
            assert p.evaluate(stored,study) and button.get_attribute('aria-pressed')=='true'
            view = action.inner_text()
            activate(button, False)
            assert not p.evaluate(stored,study) and button.get_attribute('aria-pressed')=='false'
            removal = toast.evaluate('t=>t.firstChild.textContent.trim()')
            undo = action.inner_text()
            assert action.evaluate('a=>{const r=a.getBoundingClientRect();return r.left>=0 && r.right<=innerWidth && r.bottom<=innerHeight}')
            activate(action, width<768)
            assert p.evaluate(stored,study) and button.get_attribute('aria-pressed')=='true'
            p.evaluate("()=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(...args){if(this===localStorage)throw Error();return set.apply(this,args)}}")
            activate(p.locator('.trial').nth(1).locator('.saveAction'), False)
            warning = toast.inner_text()
            assert not action.count()
            labels = [view, removal, undo, warning]
            print(width, lang, labels)
            ui = {} if lang=='en' else json.loads(Path('locales',lang+'.json').read_text())['ui']
            keys = ['View saved','Removed from My trials','Undo','Storage unavailable. Saved for this page only.']
            if labels != [k if lang=='en' else ui.get(k) for k in keys]:
                errors.append((width,lang))
            p.close()
assert not errors, errors
