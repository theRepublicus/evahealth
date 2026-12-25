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
    for width in [375,1440]:
        page = browser.new_page(viewport={'width':width,'height':820}, reduced_motion='reduce')
        page.route('https://**', lambda r: r.abort())
        page.goto(f'http://127.0.0.1:{server.server_port}/trial.html?id=NCT07173751')
        page.wait_for_selector('#contact',timeout=6000)
        print(width,page.evaluate("""() => {
          const s=findStudy(focused)
          let unverified=0,verified=0
          for(const trial of all)for(const site of trial.sites){
            chosen.set(trial.id,site)
            updateContact(trial)
            if(verifiedSite(trial,site)){
              if(!$('#contact').textContent.startsWith('Contact study team'))throw Error('Verified')
              verified++
            }else{
              if(!$('#contact').textContent.startsWith('Request status'))throw Error('Registry')
              unverified++
            }
          }
          chooseSite(s.id,s.sites.findIndex(l=>!verifiedSite(s,l)))
          return {studies:all.length,verified,unverified}
        }"""))
        page.click('#contact')
        expect(page.locator('dialog h2')).to_have_text('Request status')
        assert page.evaluate("""() => {
          const link=new URL($('#sendStatus').href)
          const body=link.searchParams.get('body')
          return link.protocol==='mailto:' && link.pathname==='jack@pylon.partners' &&
            body.includes(focused) && body.includes(siteLabel(selected(findStudy(focused)))) &&
            modal.scrollWidth<=modal.clientWidth+1
        }""")
        page.keyboard.press('Escape')
        page.evaluate("()=>{const t=findStudy(focused);chooseSite(t.id,t.sites.findIndex(l=>verifiedSite(t,l)))}")
        page.click('#contact')
        expect(page.locator('dialog h2')).to_have_text('Contact the study team')
        page.close()
    browser.close()
