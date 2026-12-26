"""Offline forum -> trial -> forum smoke tests with synthetic discussion content."""
from pathlib import Path
from shutil import which
from datetime import date
from time import time
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect
import json

root = Path(__file__).resolve().parents[1]
thread = 'https://evahealth.com.au/community/?t=00000000-0000-0000-0000-000000000001'
directory = json.loads((root / 'studies.json').read_text())
directory['asOf'] = date.today().isoformat()
example = dict(directory['studies'][0], who='HER2-positive breast cancer', name='Example study',
               locations=[dict(hospital='/hospitals/example/', state='NSW')])
directory['studies'] = [example, dict(example, id='NCT00000001', who='HER2-negative breast cancer')]


def handle(route):
    u = urlparse(route.request.url)
    if '/api/' in u.path:
        data = dict(me=None, spaces=[dict(id='trials', name='Clinical trials', about='')], roles=[''])
        if '/thread/' in u.path:
            data = dict(id=thread.split('=')[1], name='Example', title=title, body='',
                        space='trials', created=time()*1000, replies=[], related=[])
        return route.fulfill(json=data, headers={'access-control-allow-origin': '*'})
    if u.hostname != 'evahealth.com.au':
        return route.abort()
    if u.path == '/studies.json':
        assert 'referer' not in route.request.headers and not u.query
        return route.fulfill(json=directory)
    f = root / u.path.lstrip('/')
    if f.is_dir():
        f = f / 'index.html'
    if f.is_file() and root in f.resolve().parents:
        return route.fulfill(path=str(f))
    route.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    for width in [1366, 390, 320, 768, 1024]:
        title = 'Where can I find HER2-positive trials?'
        page = browser.new_page(viewport=dict(width=width, height=850))
        page.set_default_timeout(5000)
        errors = []
        page.on('pageerror', lambda error: errors.append(error))
        page.route('**/*', handle)
        page.goto(thread)
        if width <= 1080:
            page.locator('.studyPanel>summary').click()
        hit = page.locator('.studyHit')
        expect(hit).to_have_count(1)
        expect(hit).to_contain_text('HER2-positive')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        region = page.locator('.studyRegion select')
        region.select_option('VIC')
        expect(page.locator('.studyHits')).to_contain_text('No close matches')
        region.select_option('NSW')
        hit.click()
        expect(page.locator('.navline .help')).to_contain_text('Back to conversation')
        page.locator('#heart').click()
        expect(page.locator('#heart')).to_have_attribute('aria-pressed', 'true')
        page.locator('.navline .help').click()
        expect(page.locator('.studyPanel')).to_be_visible()
        assert example['id'] in page.evaluate("localStorage.getItem('eva.registry.bookmarks.1')")
        title = 'HER2-negative or HER2-positive?'
        page.reload()
        expect(page.locator('.studyPanel>summary')).to_contain_text('Explore Australian trials')
        expect(page.locator('.studyPanel select').first).to_have_value('')
        directory['asOf'] = '2000-01-01'
        page.locator('.studyPanel>summary').click()
        page.locator('.studyPanel select').first.select_option(label='HER2-positive')
        expect(page.locator('.studyHits')).to_contain_text('unavailable')
        expect(page.locator('.studyHit')).to_have_count(0)
        directory['asOf'] = date.today().isoformat()
        assert not errors, errors
        page.close()
        print(width, 'passed')
