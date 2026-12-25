"""Smoke-test from repo root after building Eva. Set CHROMIUM if necessary."""
import os, threading, http.server
from shutil import which
from playwright.sync_api import sync_playwright

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM') or which('chromium'),args=['--no-sandbox'])
    for width in [320,375,970,1280]:
        page=browser.new_page(viewport={'width':width,'height':810},reduced_motion='reduce')
        page.set_default_timeout(4000)
        errors=[]
        page.on('pageerror',lambda exc:errors.append(str(exc)))
        page.route('https://**',lambda route:route.abort())
        for path in ['/','/explore/#tools','/saved.html','/community/privacy.html','/verification.html','/studies/','/tools/breast-cancer-statistics/']:
            page.goto(f'http://127.0.0.1:{srv.server_port}'+path)
            if width<=960:page.locator('#evaBrowse .evMobile>summary').click()
            selector='.evInner' if width<=960 else '.evDesktop'
            page.locator('#evaBrowse '+selector+'>summary').last.click()
            page.locator('#evaBrowse a:visible').first.click(trial=True)
            page.keyboard.press('Escape')
            page.keyboard.press('Escape')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),path
            if path=='/explore/#tools':
                assert page.locator('eva-explorer .switch button').count()==2
                for tab in page.locator('eva-explorer .switch button').all():
                    tab.click()
                    for item in page.locator('eva-explorer .entry').all():
                        item.click()
                        assert page.locator('eva-explorer .go').is_visible()
                        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.locator('eva-explorer .choices button').last.click()
        assert 'projected' in page.input_value('#series').lower()
        assert not errors,errors
        page.close()
        print(width,'passed')
