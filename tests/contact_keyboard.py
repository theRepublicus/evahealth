"""Reach the same site action from the study heading. Block all external requests."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright, expect

origin='https://evahealth.com.au/'
def serve(route):
    req=route.request
    if req.method=='GET' and req.url.startswith(origin):
        path=Path(req.url[len(origin):].split('?')[0])
        if path.is_file() and path.resolve().is_relative_to(Path.cwd()):
            return route.fulfill(path=path)
    route.abort()

with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=which('chromium'))
    p=browser.new_page(has_touch=True,reduced_motion='reduce')
    p.route('**/*',serve)
    p.set_default_timeout(7000)
    p.goto(origin+'trial.html?id=NCT06909032')
    p.wait_for_function("typeof ready!=='undefined'&&ready&&!checking")
    ids=p.evaluate("""()=>{const a=all.slice().sort((a,b)=>a.name.length-b.name.length)
      return [...new Set([...a.slice(0,4),...a.slice(-4)].map(s=>s.id)
        .concat(['NCT06909032','NCT07085767','NCT07173751','ACTRN12623000657628']))]}""")
    missed=[]
    for width,height in [(1440,768),(320,568),(390,844),(768,1024)]:
        p.set_viewport_size({'width':width,'height':height})
        for study in ids:
            p.evaluate("id=>openTrial(id)",study)
            p.wait_for_function("id=>!!studyGuides[id]||!document.querySelector('#guideOverview [role=status]')",arg=study)
            expect(p.locator('.studyTitle h1')).to_be_focused()
            jump=p.locator('.studyJumps button').last
            action=p.locator('#teamContact,#contact').first
            site=p.evaluate('selected(findStudy(focused)).key')
            start=p.locator('.layout').first.bounding_box()['y']
            if width<=950:
                expect(jump).to_be_in_viewport()
                jump.tap()
                expect(p.locator('#studySites')).to_be_focused()
                expect(action).to_be_in_viewport()
                p.evaluate("()=>{scrollTo(0,0);document.querySelector('.studyTitle h1').focus()}")
            else:
                assert jump.evaluate("e=>getComputedStyle(e).pointerEvents==='none'")
            presses=0
            used=False
            while presses<80:
                p.keyboard.press('Tab')
                presses+=1
                if jump.evaluate('e=>document.activeElement===e'):
                    assert not used
                    used=True
                    assert jump.evaluate("""e=>{const r=e.getBoundingClientRect()
                      return r.top>=0 && r.bottom<=innerHeight && e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}""")
                    if width>950: assert abs(p.locator('.layout').first.bounding_box()['y']-start)<1
                    p.keyboard.press('Enter')
                    presses+=1
                    expect(p.locator('#studySites')).to_be_focused()
                if action.evaluate('e=>document.activeElement===e'): break
            expect(action).to_be_focused()
            expect(action).to_be_in_viewport()
            assert p.evaluate('selected(findStudy(focused)).key')==site
            assert p.evaluate('!modal.open && document.documentElement.scrollWidth<=innerWidth')
            if not used: missed.append((width,study))
            print(width,study,presses,used,flush=True)
    assert not missed,missed
