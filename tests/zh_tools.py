from playwright.sync_api import sync_playwright
import os,threading,http.server,shutil,re,json
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),H)
threading.Thread(target=s.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(s.server_port)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
 for w in (360,1280):
  t=b.new_page(viewport=dict(width=w,height=820),reduced_motion='reduce')
  errors=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
  t.route('https://**',lambda r:r.abort())
  t.set_default_timeout(3200)
  for prefix,code in [('zh','zh-Hans'),('zh-hant','zh-Hant')]:
   for slug in ['','appointment-questions','travel-costs','care-finder','pathology-report','trial-access','breast-cancer-statistics','breast-screening']:
    url=base+'/'+prefix+'/tools/'+(slug+'/' if slug else '')
    print(url,w,flush=True)
    t.goto(url)
    t.wait_for_selector('.evaLang')
    assert t.locator('html').get_attribute('lang')==code
    assert t.locator('link[hreflang]').count()==4
    if slug in ('trial-access','breast-screening','breast-cancer-statistics'):
     times=t.locator('main time')
     assert times.count()==(2 if slug=='trial-access' else 1), (slug, 'source timestamps')
     for time in times.all():
      y,m,d=map(int,time.get_attribute('datetime').split('-'))
      assert time.inner_text()==f'{y}年{m}月{d}日', (slug,time.inner_text())
    if slug=='appointment-questions':
     t.locator('main input').first.check()
     assert '1' in t.inner_text('#count') and t.is_enabled('#printPlan')
    if slug=='travel-costs':
     t.fill('#visits','3');t.fill('#trip','20');t.fill('#hotel','90');t.fill('#nights','2')
     assert '240' in t.inner_text('#total') and '交通' in t.inner_text('#breakdown')
    if slug=='care-finder':
     t.wait_for_selector('#providers tr')
     t.select_option('#role','Breast surgeon');assert '乳' in t.inner_text('#providers h2')
     t.click('#biopsy');assert t.is_visible('#clinic')
    if slug=='pathology-report':
     for i in range(10):
      t.click('#next');assert '第' in t.inner_text('#step')
    if slug=='trial-access':
     t.fill('main input','NCT');assert '研究' in t.inner_text('output')
     content=t.inner_text('main')
     assert 'studies list an Australian state or territory' not in content
     # Counts change on registry refreshes; the full explanatory sentence must
     # remain translated for every total, including the state-only caveat.
     match=re.search(r'(\d+)\s*项研究列有澳大利亚州或领地' if code=='zh-Hans' else r'(\d+)\s*項研究列有澳大利亞州或領地',content)
     nct=json.load(open('studies.json'))
     anz=json.load(open('anzctr.json'))
     regions=set('ACT NSW NT QLD SA TAS VIC WA'.split())
     unique={s['id'] for s in nct['studies']+anz['studies'] if any(l['state'] in regions for l in s.get('locations',s.get('sites',[])))}
     assert match and int(match[1])==len(unique)
     assert [e.get_attribute('datetime') for e in t.locator('main time').all()]==[nct['asOf'],anz['asOf']]
     assert ('出发前请向研究团队确认名额' if code=='zh-Hans' else '出發前請向研究團隊確認名額') in content
     assert 'Where the numbers come from' not in content
     assert 'We count each trial ID' not in content
     assert 'Zero means we found' not in content
     assert 'additional studies after matching registrations' not in content
     assert ('匹配注册记录后另有' if code=='zh-Hans' else '配對註冊紀錄後另有') in content
    if slug=='breast-cancer-statistics':
     t.select_option('#series',index=1);assert '2026' in t.inner_text('output')
    if slug=='breast-screening':
     t.fill('#bsPost','2000');t.press('#bsPost','Enter');t.wait_for_selector('.spot');assert '查' in t.locator('.kind').first.inner_text()
     t.click('[data-place=NT]')
     assert t.locator('#booking .phone').get_attribute('href')=='tel:132050'
     t.fill('#bsPost','0870');t.press('#bsPost','Enter')
     alice=t.locator('.spot').filter(has_text='Eurilpa House')
     alice.wait_for()
     assert alice.locator('a[href^="tel:"]').get_attribute('href')=='tel:132050'
     assert ('分时段' if code=='zh-Hans' else '分時段') in alice.inner_text()
    assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),url
    assert not errors,errors
    if w==360:t.screenshot(path='/tmp/z-'+slug+'.png')
  t.goto(base+'/tools/travel-costs/?lang=zh-Hans');t.wait_for_url('**/zh/tools/travel-costs/')
  t.click('.evaLang summary');t.click('.evaLang a[lang="en"]');t.wait_for_function("location.pathname==='/tools/travel-costs/' && document.documentElement.lang==='en-AU'")
  t.close()
