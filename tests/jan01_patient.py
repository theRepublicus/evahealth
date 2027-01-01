"""Reproduce local hospital CTA regression and verify safe print/screening paths.
Only public fixtures and synthetic postcodes; no submissions or external requests."""
from pathlib import Path
from urllib.parse import urlsplit
from shutil import which
from playwright.sync_api import sync_playwright,expect
import json
BASE='https://evahealth.com.au'
def serve(route):
    p=urlsplit(route.request.url)
    if p.netloc=='evahealth.com.au' and route.request.method=='GET':
        file=Path(p.path.lstrip('/'))
        if file.is_dir():file=file/'index.html'
        if file.is_file() and file.resolve().is_relative_to(Path.cwd()):
            return route.fulfill(path=file)
    if p.path=='/reviews':
        return route.fulfill(json=[],headers={'Access-Control-Allow-Origin':'*'})
    route.abort()
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=which('chromium'))
    for width in (390,1440):
        p=b.new_page(viewport={'width':width,'height':850},reduced_motion='reduce')
        p.route('**/*',serve)
        p.set_default_timeout(10000)
        for repeat in range(2):
            p.goto(BASE+'/hospitals/peter-maccallum-cancer-centre/')
            p.locator('a[href*="id=NCT07492641"]').last.click()
            p.wait_for_function("typeof checking!=='undefined'&&ready&&!checking")
            expect(p.locator('.siteIdentity')).to_contain_text('Peter Mac',ignore_case=True)
            expect(p.locator('.siteIdentity')).not_to_contain_text('Liverpool')
            if repeat==0:
                p.reload()
                p.wait_for_function("typeof checking!=='undefined'&&ready&&!checking")
                expect(p.locator('.siteIdentity')).to_contain_text('Peter Mac',ignore_case=True)
        if p.locator('#saveStudy').get_attribute('aria-pressed')!='true':p.locator('#saveStudy').click()
        expect(p.locator('#saveStudy')).to_have_attribute('aria-pressed','true')
        p.evaluate("shortlist()")
        p.locator('.savedTools .appointment').click()
        expect(p.locator('.pdfTrial')).to_contain_text('Peter Mac',ignore_case=True)
        expect(p.locator('.pdfTrial')).not_to_contain_text('Liverpool')
        p.keyboard.press('Escape')
        p.goto(BASE+'/trial.html?id=NCT06120283')
        p.wait_for_function("typeof checking!=='undefined'&&ready&&!checking")
        assert p.evaluate("""()=>{const s=findStudy('NCT06120283');const l=s.sites.find(l=>l.name==='Peter Maccallum Cancer Centre');return !l.review.available && !cardSites(s).includes(l)}""")
        p.locator('.changeSite').click()
        p.locator('.siteSelect').filter(has_text='Peter MacCallum').click()
        expect(p.locator('#studySites')).to_contain_text('Conflicting reports')
        p.evaluate("brief(['NCT06120283'])")
        expect(p.locator('.pdfTrial')).to_contain_text('Conflicting reports')
        p.keyboard.press('Escape')
        for prefix,lang in [('', 'en-AU'),('/zh','zh-Hans'),('/zh-hant','zh-Hant')]:
            p.goto(BASE+prefix+'/tools/travel-costs/')
            p.fill('#visits','3');p.fill('#trip','20');p.fill('#hotel','90');p.fill('#nights','2')
            expect(p.locator('#total')).to_contain_text('240')
            assert p.locator('#travelAdvice a[href*="translated-information"]').count()==1
            assert p.locator('#travelAdvice a[href*="betterhealth.vic.gov.au"]').count()==1
            assert p.locator('#travelAdvice a[href="tel:131450"]').count()==1
            p.emulate_media(media='print')
            expect(p.locator('#travelAdvice')).to_be_visible()
            expect(p.locator('#total')).to_contain_text('240')
            p.emulate_media(media='screen')
            p.goto(BASE+prefix+'/tools/breast-screening/')
            for postcode in ['2640','3690']:
                p.fill('#bsPost',postcode);p.press('#bsPost','Enter')
                card=p.locator('.spot').filter(has_text='Albury Wodonga')
                expect(card).to_have_count(1);expect(card).to_contain_text('647 Dean Street')
                assert card.locator('a[href="tel:0259432600"]').count()==1
                if postcode=='3690':assert card.locator('a.book').count()==0
                assert p.locator('.spot').filter(has_text='BreastScreen NSW Albury').count()==0
            if prefix:
                expected='https://www.breastscreen.nsw.gov.au/chinese-'+('simplified' if lang=='zh-Hans' else 'traditional')+'/'
                p.click('[data-place=NSW]')
                assert p.locator('#booking a.nswHelp').get_attribute('href')==expected
                assert p.locator('#booking a[href="tel:131450"]').count()==1
                p.fill('#bsPost','2000');p.press('#bsPost','Enter')
                expect(p.locator('.spot').first).to_be_visible()
                assert p.locator('#bsList a[href="'+expected+'"]').count()>0
                assert p.locator('#bsList a[href="tel:131450"]').count()>0
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        print(width,'local CTA/reload/save/PDF, hold, travel print and cross-border screening pass')
        p.close()
    b.close()
