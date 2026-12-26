"""Run from the published root. All traffic is intercepted, including sign-in and posting."""
from pathlib import Path
from urllib.parse import urlparse
from shutil import which
from playwright.sync_api import sync_playwright,expect

origin='https://evahealth.com.au'
trial='NCT05417516'
title='Radiation after breast surgery'
tid='a0000000-1111-4444-8888-000000000000'
question='What did you bring to your first appointment?'
answer='I brought a list of questions.'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=which('chromium'))
 for w in [390,1440]:
  t=browser.new_page(viewport={'width':w,'height':844},reduced_motion='reduce')
  # Test collection against intercepted routes only. Never talk to production.
  t.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})")
  errors=[]; published=[]; events=[]
  t.on('pageerror',lambda e:errors.append(str(e)))
  t.set_default_timeout(4500)
  user=dict(name='TestMember',role='')
  me=dict(me=None,roles=[''],spaces=[dict(id='trials',name='Clinical trials')],unread=0,decisions={})
  thread=dict(id=tid,space='trials',title='Planning for a visit ['+trial+']',body='',name='Example',replies=[],related=[],created=1700000000000)
  def serve(r):
   u=urlparse(r.request.url); path=u.path.lstrip('/'); action=path.split('/')[-1]
   if u.hostname=='evahealth.com.au':
    if path.startswith(('community/','c/')) and not path.endswith(('.js','.svg','.woff2')):path='community/index.html'
    if Path(path).is_file():return r.fulfill(path=path)
    return r.abort()
   data={'request':{'challenge':'test'},'verify':{'token':'a'*64},'state':{'name':None,'topics':[],'books':[]},'link':{'session':'b'*64},'me':me,'join':{'name':user['name'],'key':'test'},'name':{'free':True},'alert-ready':{'enabled':True},'reviews':[]}.get(action)
   if action=='link':me['me']=user
   if action=='feed':
    assert trial not in r.request.url
    data={'items':[dict(thread,replies=1),dict(thread,title='Another study [NCT05417517]')],'next':None}
   if '/thread/' in path:data=thread
   if action in ('posts','replies'):
    payload=r.request.post_data_json
    published.append(payload)
    if action=='posts':thread.update(payload)
    data={'id':tid}
   if action=='ux':
    events.append(r.request.post_data)
    data={}
   if data is None:return r.abort()
   r.fulfill(json=data,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'})
  t.route('**/*',serve)
  def login():
   t.fill('input[type=email]','patient@example.invalid')
   t.click('#evaMember .go')
   t.fill('input[name=code]','123456')
   t.click('#evaMember .go')
   t.fill('#un',user['name'])
   t.check('[name=agree]')
   t.click('[data-f=join] .go')
  def width():
   assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),t.url
  t.goto(origin+'/trial.html?id='+trial)
  expect(t.locator('#studyThreads a')).to_have_count(1)
  expect(t.locator('.followTrial')).to_be_visible()
  width()
  t.locator('a[href*="new?study="]').click()
  expect(t.locator('[data-public-study]')).to_have_text(title)
  width()
  field=t.locator('[data-f=studyQuestion] textarea')
  field.fill(question)
  t.click('[data-f=studyQuestion] button')
  t.reload()
  login()
  expect(field).to_have_value(question)
  assert not published and question not in t.url
  t.click('[data-f=studyQuestion] button')
  expect(t.locator('h1').first).to_have_text(question)
  assert published==[dict(space='trials',title=question+' ['+trial+']',body='')]
  expect(t.locator('.crumb [data-public-study]')).to_have_text(title)
  t.locator('.crumb a').click()
  expect(t.locator('#studyThreads a')).to_contain_text(question)
  t.evaluate("localStorage.clear();sessionStorage.removeItem('eva.access.1')")
  me['me']=None
  t.locator('#studyThreads a').click()
  t.get_by_text('Reply',exact=True).first.click()
  t.fill('#reply textarea',answer)
  t.click('#reply .go')
  login()
  expect(t.locator('#reply textarea')).to_have_value(answer)
  assert len(published)==1
  t.click('#reply .go')
  t.wait_for_timeout(250)
  assert len(published)==2 and published[1]['body']==answer and published[1]['parent']==tid
  device='m' if w<760 else 'd'
  assert all(events.count(device+x)==1 for x in 'vdqy'),events
  assert all(len(x)==2 for x in events)
  assert not errors,errors
  width()
  t.close()
  print(w,'study, draft, verification, publication, return and reply passed')
 browser.close()
