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
    page.on('dialog', lambda d: d.accept())
    for width in [320,390,1280]:
        page.set_viewport_size({'width':width,'height':810})
        page.goto(f'http://127.0.0.1:{server.server_port}/trials.html')
        page.wait_for_function('typeof ready !== "undefined" && ready && !checking')
        page.locator('#refine').click()
        panel=page.locator('.filterPanel')
        assert not panel.locator('input[type=checkbox],button.edit').count()
        assert panel.locator('select').count()>=10
        assert page.evaluate('modal.scrollWidth<=modal.clientWidth')
        page.screenshot(path=f'/tmp/filter{width}.png')
        total=panel.locator('.primary').inner_text()
        panel.locator('#answer4').click()
        search=panel.locator('details[open] input')
        search.fill('2330')
        search.press('Enter')
        expect(panel.locator('#answer4')).to_have_text('2330')
        panel.locator('#answer5').select_option('1')
        assert page.evaluate('radius()===25')
        panel.locator('#answer5').select_option('')
        panel.locator('#region').select_option('NSW')
        panel.locator('#pickSite').click()
        panel.locator('details[open] select').select_option(index=1)
        assert page.evaluate('!!siteFilter')
        panel.locator('#listingVerification').select_option('only')
        assert page.evaluate('limOnly')
        panel.locator('#answer0').select_option('48')
        assert page.evaluate('answers[0]===48')
        panel.locator('#reset').click()
        page.locator('#refine').click()
        expect(panel.locator('.primary')).to_have_text(total)
        assert page.evaluate('!siteFilter&&!locationFilter&&!limOnly&&!originCode()')
        panel.locator('#answer6').select_option('0')
        assert page.evaluate('answers[6]===0')
        panel.locator('#reset').click()
        assert not errors,errors
        print(width,total,'passed')
