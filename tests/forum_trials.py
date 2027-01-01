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
# Select a real multi-state study, but stub the post, topic and all contact details.
records = json.loads((root / 'au.json').read_text())['studies']
study = next(s for s in records if s['id'] == 'NCT06966700')
site = next(l for l in study['sites'] if l['state'] == 'VIC')
example = dict(study, who='HER2-positive breast cancer', name='Example study',
               locations=[dict(hospital='/hospitals/example/', state='VIC')])
directory['studies'] = [example, dict(example, id='NCT00000001', who='HER2-negative breast cancer')]


def handle(route):
    u = urlparse(route.request.url)
    if '/api/' in u.path and u.hostname != 'clinicaltrials.gov':
        data = dict(me=None, spaces=[dict(id='trials', name='Clinical trials', about='')], roles=[''])
        if '/thread/' in u.path:
            data = dict(id=thread.split('=')[1], name='Example', title=title, body='',
                        space='trials', created=time()*1000, replies=[], related=[])
        return route.fulfill(json=data, headers={'access-control-allow-origin': '*'})
    if u.hostname == 'clinicaltrials.gov' and u.path.endswith('/' + study['id']):
        candidate = dict(country='Australia', status='RECRUITING', city=site['city'],
                         facility=site['name'], zip=site['zip'],
                         contacts=[dict(role='CONTACT', email='site@example.invalid', phone='61 03 1234 5678')])
        data = dict(identificationModule=dict(nctId=study['id'], briefTitle='Test'),
                    conditionsModule=dict(conditions=['Breast cancer']),
                    statusModule=dict(overallStatus='RECRUITING'),
                    contactsLocationsModule=dict(locations=[candidate]))
        return route.fulfill(json={'protocolSection': data}, headers={'access-control-allow-origin': '*'})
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
        expect(page.locator('.studyPanel>summary')).to_contain_text('HER2-positive')
        hit = page.locator('.studyHit')
        expect(hit).to_have_count(1)
        expect(hit).to_contain_text('HER2-positive')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        region = page.locator('.studyRegion select')
        region.select_option('NT')
        expect(page.locator('.studyHits')).to_contain_text('No close matches')
        page.locator('[data-anywhere]').click()
        expect(hit).to_have_count(1)
        region.select_option('VIC')
        hit.click()
        expect(page.locator('.navline .help')).to_contain_text('Back to conversation')
        page.wait_for_function('ready && !checking')
        expect(page.locator('.siteIdentity')).to_contain_text('VIC')
        expect(page.locator('.answerLink')).to_have_count(0)
        # Set a synthetic age, then check the explanation and the conflicting case.
        page.evaluate("answers={0:45}; updateCheck(findStudy(focused))")
        expect(page.locator('.answerLink')).to_contain_text('From your answers')
        expect(page.locator('.answerLink')).to_contain_text('18 years or older')
        page.locator('.answerLink').click()
        expect(page.locator('#check')).to_be_focused()
        page.evaluate("answers={0:1}; updateCheck(findStudy(focused))")
        expect(page.locator('.needsCheck')).to_contain_text('Check with the study team')
        page.evaluate("answers={0:45}; updateCheck(findStudy(focused))")
        jump = page.locator('.studyJumps button').last
        if width <= 950:
            jump.click()
        else:
            page.locator('.studyTitle h1').focus()
            for _ in range(8):
                page.keyboard.press('Tab')
                if jump.evaluate('el => el === document.activeElement'):
                    break
            expect(jump).to_be_focused()
            page.keyboard.press('Enter')
        expect(page.locator('#studySites')).to_be_focused()
        expect(page.locator('#teamContact')).to_be_in_viewport()
        page.locator('#teamContact').click()
        email = page.locator('#info a[href^="mailto:"]')
        expect(email).to_be_visible()
        href = email.get_attribute('href')
        assert 'site@example.invalid' in href and study['id'] in href and '&body=' in href
        page.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}})")
        page.locator('.copyAddress').click()
        expect(page.locator('.copyAddress')).to_have_text('Email address copied')
        assert page.evaluate("window.copied") == 'site@example.invalid'
        assert 'HER2' not in href and 'community' not in href
        expect(page.locator('#info a[href^="tel:"]')).to_have_attribute('href', 'tel:+61312345678')
        assert page.evaluate('modal.scrollWidth<=modal.clientWidth+1')
        page.keyboard.press('Escape')
        page.locator('#heart').click()
        expect(page.locator('#heart')).to_have_attribute('aria-pressed', 'true')
        page.locator('.navline .help').click()
        expect(page.locator('.studyPanel')).to_be_visible()
        expect(hit).to_be_visible()
        expect(hit).to_contain_text('✓ Saved')
        expect(page.locator('[data-shortlist] a')).to_have_attribute('href', '/saved.html')
        expect(region).to_have_value('VIC')
        assert example['id'] in page.evaluate("localStorage.getItem('eva.registry.bookmarks.1')")
        page.locator('[data-shortlist] a').click()
        page.wait_for_function("typeof ready!=='undefined' && ready && !checking")
        expect(page.locator('.savedStudy .siteAction')).to_contain_text('Contact study team')
        page.locator('.savedStudy .siteAction button').click()
        expect(page.locator('#info a[href^="mailto:"]')).to_be_visible()
        page.keyboard.press('Escape')
        page.locator('#recentStudies summary').click()
        page.locator('.recentLink').click()
        expect(page.locator('.siteIdentity')).to_contain_text('VIC')
        page.locator('.navline .help').click()
        page.locator('#recentStudies summary').click()
        page.locator('#recentStudies .help').click()
        expect(page.locator('#recentStudies')).to_have_count(0)
        expect(page.locator('.savedStudy')).to_have_count(1)
        page.goto(thread)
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
        page.locator('[data-study-retry]').click()
        expect(hit).to_have_count(1)
        expect(hit).to_be_focused()
        page.evaluate("localStorage.removeItem('eva.registry.bookmarks.1'); window.dispatchEvent(new StorageEvent('storage'))")
        expect(page.locator('[data-shortlist]')).to_be_hidden()
        expect(hit.locator('[data-saved-trial]')).to_be_hidden()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert not errors, errors
        page.close()
        print(width, 'passed')
