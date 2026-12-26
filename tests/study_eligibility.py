"""All directory studies, both registries, no external calls or real patient data."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright, expect

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=which('chromium'))
    for width in (390,1440,320):
        p=b.new_page(viewport=dict(width=width,height=884),reduced_motion='reduce',is_mobile=width<800,has_touch=width<800)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else r.abort())
        p.goto(base+'/trial.html?id=NCT07527819')
        p.wait_for_function("typeof ready!=='undefined'&&ready&&!checking")
        p.evaluate("answers={0:88,1:2};updateCheck(findStudy(focused))")
        summary=p.locator('#check>summary')
        expect(summary).to_contain_text('2 answers differ')
        expect(summary).to_contain_text('Age, Stage')
        expect(p.locator('#checkBody')).to_be_hidden()
        assert '88 years' not in p.locator('body').inner_text()
        summary.focus()
        p.keyboard.press('Enter')
        expect(p.locator('#checkBody')).to_be_visible()
        assert p.locator('#check').inner_text().count('18–42')==1
        expect(p.locator('#checkBody')).to_contain_text('88 years')
        p.keyboard.press('Space')
        expect(p.locator('#checkBody')).to_be_hidden()
        print(width,p.evaluate("""()=>{
          answers={}
          const report={total:0,anz:0,embedded:[]}
          if(!all.some(s=>isANZ(s.id)))throw Error('Missing ANZCTR')
          for(const s of all){
            openTrial(s.id)
            const panel=document.querySelector('#check')
            if(document.querySelectorAll('#check').length!==1 || panel.open || document.querySelector('#answerContext') || panel.querySelector('details'))throw Error(s.id+' structure')
            if(document.documentElement.scrollWidth>innerWidth)throw Error(s.id+' closed width')
            panel.open=true
            const text=panel.textContent
            if(panel.querySelectorAll('.criteriaNote').length!==1||text.includes('undefined'))throw Error(s.id+' note')
            const brief=eligibilityBriefs[s.id]?.date===s.updated?eligibilityBriefs[s.id]:null
            const items=[...(brief?.include||[isANZ(s.id)?s.inclusion:s.takeaways?.who]),...(brief?.exclude||[s.exclusion])]
            for(const item of items.filter(Boolean)){
              if(!panel.innerText.includes(item))throw Error(s.id+' missing criterion '+item)
            }
            for(const row of tests(s)){
              if(!eligibilityFacts(s).covered(row)&&!text.includes(row[2]))throw Error(s.id+' missing '+row[2])
              if(row[0]===0&&eligibilityFacts(s).covered(row))report.embedded.push(s.id)
            }
            if(document.documentElement.scrollWidth>innerWidth)throw Error(s.id+' expanded width')
            if(isANZ(s.id))report.anz++
            report.total++
          }
          return report
        }"""),flush=True)
        assert not errors,errors
        p.close()
    for code,term in [('es','Mujeres premenopáusicas'),('zh-Hans','18至42岁'),('zh-Hant','18至42歲')]:
        p=b.new_page(viewport=dict(width=320,height=840))
        p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base+'/') else r.abort())
        p.goto(base+'/trial.html?id=NCT07527819&lang='+code)
        p.wait_for_function("typeof ready!=='undefined'&&ready&&!checking")
        p.locator('#check>summary').click()
        expect(p.locator('#checkBody')).to_contain_text(term)
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.close()
