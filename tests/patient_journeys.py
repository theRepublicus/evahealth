"""Check patient journeys offline. No forms are sent to Eva or study teams."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright, expect

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=which('chromium'))
    for width in [320,390,768,1440]:
        p=browser.new_page(viewport={'width':width,'height':844},reduced_motion='reduce')
        p.route('**/*', lambda r:r.continue_() if r.request.url.startswith(base+'/') else r.abort())
        p.set_default_timeout(4000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(base+'/trials.html')
        first=p.locator('.trial').first
        expect(first).to_be_visible()
        p.wait_for_function('ready&&!checking')
        assert first.bounding_box()['y']<560
        p.click('#resumeQuestions')
        expect(p.locator('#inlineQuestion')).to_be_focused()
        p.click('.filterLabel .undoFilter')
        expect(p.locator('#resumeQuestions')).to_be_focused()
        p.fill('#query','NCT07085767')
        p.press('#query','Enter')
        expect(first.locator('.openTitle')).to_be_focused()
        p.keyboard.press('Enter')
        expect(p.locator('#studySites')).to_be_visible()
        if width<=950:
            for i,target in enumerate(['#takePart','#studySites']):
                p.locator('.studyJumps button').nth(i).click()
                expect(p.locator(target)).to_be_focused()
                expect(p.locator(target)).to_be_in_viewport()
            expect(p.locator('#contact')).to_be_in_viewport()
        p.click('.navline .help')
        expect(first.locator('.openTitle')).to_be_focused()
        expect(p.locator('#query')).to_have_value('NCT07085767')
        p.fill('#query','')
        # A trial without a named location must still reflect a save immediately.
        p.evaluate('limit=200;draw()')
        no_site=p.locator('.trial:not(:has([data-rotation])) .saveAction').first
        if no_site.count():
            no_site.click()
            expect(no_site).to_have_attribute('aria-pressed','true')
            no_site.click()
            expect(no_site).to_have_attribute('aria-pressed','false')
        p.goto(base+'/quiz.html')
        p.click('.quizGuide summary')
        expect(p.locator('.quizGuide .questionGuide')).to_be_visible()
        p.goto(base+'/explore/')
        expect(p.locator('eva-explorer .switch button').first).to_have_attribute('aria-pressed','true')
        p.locator('eva-explorer .entry').nth(3).click()
        p.locator('eva-explorer .go').click()
        box=p.locator('#questionsPlan input').first
        box.check()
        expect(p.locator('#printPlan')).to_be_enabled()
        if width<=760:
            expect(p.locator('.reviewPlan')).to_be_in_viewport()
            p.click('.reviewPlan')
            expect(p.locator('#printPlan')).to_be_in_viewport()
            box.uncheck()
            expect(p.locator('.reviewPlan')).to_be_hidden()
        p.go_back()
        expect(p.locator('eva-explorer .entry').nth(3)).to_have_attribute('aria-pressed','true')
        artwork=set()
        for route in ['trials','saved','profile']:
            p.goto(base+'/'+route+'.html')
            p.wait_for_selector('.results h1')
            for category in range(2 if route=='trials' else 1):
                if category:
                    p.click('#switchCategory')
                art=p.locator('.results .vistaArt').first
                expect(art.locator('svg')).to_be_visible()
                assert art.bounding_box()['height']==(58 if width<=950 else 72)
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
                artwork.add(art.inner_html())
        assert len(artwork)==4
        assert not errors,errors
        print(width,'passed')
        p.close()
    browser.close()
