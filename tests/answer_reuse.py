"""Run from the repo root after build_finder.py, using Playwright and Chromium."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright, expect

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
Thread(target=server.serve_forever, daemon=True).start()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=which('chromium'))
    page = browser.new_page(reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.route('https://**', lambda r: r.abort())
    page.goto(f'http://127.0.0.1:{server.server_port}/finder.html#results')
    page.wait_for_function('typeof ready !== "undefined" && ready && !checking')
    # Each study must use a shared question at most once, including after an unsure answer.
    print(page.evaluate("""() => {
      const original=answers
      let checks=0
      for(const s of all){
        const rows=tests(s)
        if(new Set(rows.map(r=>r[0])).size!==rows.length)throw Error(s.id)
        for(const [i] of rows){
          answers={[i]:-1}
          if(bad(s)||checkResults(s).scored.length)throw Error(s.id+' unsure')
          checks++
        }
      }
      answers=original
      return {studies:all.length,checks}
    }"""))
    for width in (390, 1280):
        page.set_viewport_size({'width':width,'height':860})
        def setup():
            page.evaluate("""list=>{
              answers={0:44,1:-1,2:-1,3:-1,[questionIndex.get('cdk')]:-1}
              listLayout=list
              searchTrials('NCT06982521')
            }""",width>700)
        card=page.locator('[data-study="NCT06982521"] .cardCheck')
        dialog=page.locator('dialog[open]')
        def pick(n):
            dialog.locator(f'button[onclick="pick({n})"]').click()
        setup()
        expect(card).to_contain_text('PIK3CA')
        page.locator('.inlineChoice[onclick="answerInline(8,0)"]').click()
        expect(card).to_contain_text('Type 1')
        card.click()
        expect(dialog.locator('#answeredLabel')).to_have_text('6 of 8 answered')
        pick(-1)
        expect(dialog.locator('h2')).to_contain_text('ECOG')
        page.keyboard.press('Escape')
        expect(card).to_contain_text('ECOG')
        card.click()
        pick(0)
        expect(card).to_have_count(0)
        assert page.evaluate("answers[questionIndex.get('ecog')]===0")
        # Check a second study. Neither ECOG nor PIK3CA should be requested again.
        page.evaluate("openTrial('NCT05633654')")
        expect(page.locator('#check')).to_contain_text('ECOG')
        page.locator('.checkNext').click()
        expect(dialog.locator('#answeredLabel')).to_have_text('4 of 5 answered')
        expect(dialog.locator('h2')).not_to_contain_text('ECOG')
        pick(-1)
        page.evaluate('browse()')
        setup()
        card.click()
        pick(0)
        dialog.locator('.close').click()
        expect(card).to_contain_text('Type 1')
        expect(page.locator('.inlineChoice[onclick^="answerInline(8,"]')).to_have_count(0)
        page.locator('#toast button').click()
        expect(card).to_contain_text('PIK3CA')
        assert page.evaluate("answers[0]===44 && !(8 in answers)")
        card.click()
        pick(1)
        expect(dialog).to_have_count(0)
        expect(page.locator('[data-study="NCT06982521"]')).to_have_count(0)
        assert page.evaluate("!localStorage.getItem(profileKey)")
        print(width,'passed')
    assert not errors, errors
    browser.close()
