from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright,expect
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=which('chromium'))
 for width in [320,390,1280]:
  page=browser.new_page(viewport={'width':width,'height':850},reduced_motion='reduce')
  page.route('https://**',lambda r:r.abort())
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_default_timeout(4000)
  def choose(lang):
   toggle=page.locator('.evaLang summary')
   expect(toggle).to_be_visible()
   expect(toggle.locator('span')).to_be_hidden()
   assert toggle.locator('svg').bounding_box()['width']==18
   assert toggle.bounding_box()['height']>=44
   assert toggle.evaluate("el=>getComputedStyle(el,'::after').display==='none'")
   assert toggle.get_attribute('aria-label') in ['Language','Idioma','语言','語言']
   toggle.click()
   expect(page.locator('.evaLang a:visible')).to_have_count(4)
   page.locator(f'.evaLang [lang="{lang}"]').click()
   expect(page.locator('html')).to_have_attribute('lang','en-AU' if lang=='en' else lang)
  for path,lang,title in [('zh','zh-Hans','查找身边的'),('zh-hant','zh-Hant','查找身邊的'),('es','es','Ensayos de')]:
   page.goto(base+'/'+path+'/')
   expect(page.locator('#patientHome h1').first).to_contain_text(title)
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,path)
   page.locator('#postcode').first.fill('2000')
   choose('en')
   expect(page.locator('#postcode').first).to_have_value('2000')
   choose(lang)
   page.locator('.finderNav>a').last.click()
   expect(page.get_by_text({'es':'¿Cuántos años tienes?','zh':'你今年几岁？','zh-hant':'你今年幾歲？'}[path],exact=True).first).to_be_visible()
   page.goto(base+'/trials.html')
   expect(page.locator('.trialTitle').first).to_be_visible()
   page.wait_for_function('document.documentElement.lang!=="en-AU"')
   card=page.locator('.trial').first
   assert page.evaluate('quiz.every(q=>q[0])')
   assert page.evaluate('''()=>{const find=all.find(s=>s.id==='NCT07173751');return !find||searchSites(find,find.sites,document.documentElement.lang==='es'?'quimioterapia':'化療'.replace('療',document.documentElement.lang==='zh-Hans'?'疗':'療')).length>0}''')
   study=card.get_attribute('data-study')
   titleText=card.locator('.trialTitle').inner_text()
   card.locator('.cardBottom .primary').click()
   expect(page.locator('.patientOverview h2').first).to_have_text({'es':'Resumen del estudio','zh':'研究概览','zh-hant':'研究概覽'}[path])
   assert study in page.url
   expect(page.locator('.studyTitle h1')).to_have_text(titleText,use_inner_text=True)
   choose('en')
   expect(page.locator('.patientOverview h2').first).to_have_text('Study overview')
   assert study in page.url and not errors,errors
   print(width,path,'passed')
  page.goto(base+'/community/')
  choose('zh-Hans')
  expect(page.locator('.boardIntro h1')).to_contain_text('欢迎来到')
  page.goto(base+'/studies/')
  expect(page.locator('main h1')).to_contain_text('澳大利亚乳腺癌')
  choose('en')
  assert not errors,errors
  page.close()
 # Direct arrivals cannot interact with the inert header behind a modal.
 for width in (320,375,1280):
  page=browser.new_page(viewport={'width':width,'height':820},reduced_motion='reduce')
  page.route('https://**',lambda r:r.abort())
  page.goto(base+'/quiz.html')
  page.fill('#ageAnswer','22')
  picker=page.locator('dialog[open] #questionLanguage')
  expect(picker).to_be_visible(timeout=2500)
  for code,title in [('zh-Hans','你今年几岁？'),('zh-Hant','你今年幾歲？'),('es','¿Cuántos años tienes?'),('en','How old are you?')]:
   picker.select_option(code)
   expect(page.locator('dialog h2')).to_have_text(title)
   expect(page.locator('#ageAnswer')).to_have_value('22')
   expect(picker).to_have_value(code)
   assert page.evaluate('document.querySelector("dialog").scrollWidth<=document.querySelector("dialog").clientWidth+1')
  picker.focus()
  page.keyboard.press('ArrowDown')
  expect(page.locator('html')).to_have_attribute('lang','es')
  page.click('.ageForm .primary')
  expect(page.locator('dialog .answerChoice').first).to_be_visible()
  expect(picker).to_have_value('es')
  page.close()
