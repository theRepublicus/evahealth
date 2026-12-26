"""Exercise real study cards with synthetic patient answers, no submissions."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from shutil import which
from pathlib import Path
import json, re
from playwright.sync_api import sync_playwright, expect

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=which('chromium'))
    for lang, locale, stage, receptor in [
        ('zh-Hans', 'zh-CN', '局部晚期', 'HER2 阳性'),
        ('zh-Hant', 'zh-TW', '局部晚期', 'HER2 陽性'),
        ('es', 'es-ES', 'Localmente avanzado', 'HER2 positivo')
    ]:
        ui = json.loads(Path('locales', lang + '.json').read_text())['ui']
        page = browser.new_page(locale=locale, reduced_motion='reduce')
        page.route('https://**', lambda route: route.abort())
        page.set_default_timeout(8000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(f'http://127.0.0.1:{server.server_port}/trials.html')
        page.wait_for_function('typeof ready !== "undefined" && ready && !checking')
        terms = page.evaluate('''()=>[...new Set([...sharedFields, ...quiz.map(q=>q[0]),
            ...all.flatMap(s=>tests(s).flatMap(row=>row.slice(1,3)))])]''')
        missing = [x for x in terms if x not in ui and x!='HER2' and not re.fullmatch(r'\d+ years or older',x)]
        assert not missing, (lang, missing)
        for width in [1280,375]:
            page.set_viewport_size({'width':width,'height':840})
            page.evaluate('()=>{answers={0:22,1:2,2:0};questionsHidden=true;limit=all.length;draw()}')
            detail=page.locator('.matchLine').first
            expect(detail.locator('li').first).to_be_hidden()
            detail.locator('summary').click()
            expect(detail.locator('li').first).to_be_visible()
            expect(page.locator('.cards')).not_to_contain_text(re.compile('Why this study|Still to confirm|Checks matched|What’s involved|Email trial updates'))
            page.evaluate("document.querySelectorAll('.matchLine').forEach(d=>d.open=true)")
            before=page.locator('.matchLine').all_inner_texts()
            assert before
            for code in [lang,'en']:
                page.locator('.evaLang summary').click()
                page.locator(f'.evaLang a[lang="{code}"]').click()
                expect(page.locator('html')).to_have_attribute('lang','en-AU' if code=='en' else code)
                actual=page.locator('.matchLine').all_inner_texts()
                assert page.evaluate('answers[0]===22 && answers[1]===2 && answers[2]===0')
                if code=='en':
                    assert actual==before
                    continue
                assert len(actual)==len(before)
                for source, translated in zip(before,actual):
                    assert translated.startswith(ui['✓ Matches your answers'])
                    assert not re.search('Matches your answers|Locally advanced|HER2-positive| more|Age ·|Stage ·',translated),translated
                    if 'Locally advanced' in source: assert stage in translated
                    if 'HER2-positive' in source: assert receptor in translated
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            print(lang,width,len(before),'matches verified')
        assert not errors,errors
        page.close()
