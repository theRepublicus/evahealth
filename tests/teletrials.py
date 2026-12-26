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
    page.set_default_timeout(12000)
    for width in [390,1280]:
        page.set_viewport_size({'width':width,'height':900})
        page.goto(f'http://127.0.0.1:{server.server_port}/#teletrials')
        page.wait_for_function('typeof ready !== "undefined" && ready && !checking')
        assert page.evaluate('all.filter(accessFor).map(s=>s.id)')==['NCT07072728']
        assert page.evaluate('all.every(s=>!accessFor({...s,updated:"changed"}))')
        page.locator('#teletrials').screenshot(path=f'/tmp/tele{width}.png')
        page.locator('#remoteSearch').click()
        expect(page.locator('.trial')).to_have_count(1)
        expect(page.locator('.trial .visitBadge')).to_have_text('Some visits by telehealth')
        page.locator('#refine').click()
        expect(page.locator('#accessOnly')).to_have_value('only')
        page.locator('#accessOnly').select_option('')
        assert page.locator('.trial').count()>1
        page.locator('#accessOnly').select_option('only')
        page.locator('dialog .primary').click()
        page.locator('.trial .primary').click()
        if page.locator('.changeSite').count():page.locator('.changeSite').click()
        page.locator('.visitPanel summary',has_text='View site map').click()
        page.locator('.visitPanel select').select_option(index=1)
        expect(page.locator('.visitPanel svg circle').first).to_be_visible()
        page.locator('.visitPanel:has(select)').screenshot(path=f'/tmp/panel{width}.png')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.locator('.mapChoice button').click()
        assert page.evaluate('isFixed(findStudy(focused))')
        page.evaluate('if(!saved.has(focused)) toggle(focused)')
        page.locator('#saved').click()
        page.locator('.closer summary').click()
        expect(page.locator('.closer summary')).to_contain_text('telehealth')
        assert page.evaluate("savedVisits(findStudy('NCT04947189')) === ''")
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.evaluate('brief([...saved])')
        with page.expect_download() as dl:
            page.locator('#createPDF').click()
        dl.value.save_as('/tmp/visit.pdf')
        page.keyboard.press('Escape')
        page.evaluate('openTrial("NCT07173751")')
        expect(page.locator('.station')).not_to_contain_text('satellite')
        expect(page.locator('#sites .visitPanel')).to_contain_text('View site map')
        assert not errors, errors
        print(width,'passed')
