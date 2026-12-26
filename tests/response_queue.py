"""Forum reply links and staff-only queue. No network traffic or posts."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from urllib.parse import urlsplit
from shutil import which
import time
base='https://evahealth.com.au/community/'
now=int(time.time()*1000)
day=86400000
def key(n):
 return f'{n:08d}-1111-4111-8111-111111111111'
def post(n,age,name='Visitor'):
 return dict(id=key(n),name=name,space='trials',created=now-age,title='Question '+str(n),body='A question about appointments',replies=0)
items=[post(1,day*2),post(2,day*3),post(3,day),post(4,day*4),post(5,day)]
items[0]['replies']=1
items[2]['replies']=2
items[3]['team']=1
items[4]['gone']=1
reply=dict(post(10,day-3600000,'Team'),parent=key(3),team=1)
second=dict(post(11,day-7200000,'Reader'),parent=key(3),quote=key(10))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=which('chromium'))
 for w in (375,1440):
  page=b.new_page(viewport={'width':w,'height':860})
  page.set_default_timeout(5000)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.add_init_script("localStorage.setItem('eva-forum','demo')")
  user={'name':'EvaSupport','reviewer':True}
  def serve(r):
   path=urlsplit(r.request.url).path.lstrip('/')
   if r.request.url.startswith('https://evahealth.com.au/'):
    if path.startswith(('community/','c/')) and not path.endswith(('.js','.woff2','.svg')):path='community/index.html'
    if Path(path).is_file():return r.fulfill(path=path)
    return r.abort()
   data=None
   if path.endswith('/me'):data=dict(me=user,roles=[''],spaces=[dict(id='trials',name='Clinical trials')],unread=1,decisions={})
   if path.endswith('/feed'):data=dict(items=items,next=None)
   if path.endswith('/review'):data=[]
   if path.endswith('/notices'):data=dict(items=[dict(items[2],active=second['created'],fresh=2,last='Reader')],held=[],at=now)
   if '/thread/' in path:
    if path.endswith(key(1)):data=dict(items[0],replies=[post(30,day)],related=[])
    if path.endswith(key(3)):data=dict(items[2],replies=[reply,second],related=[],following=True)
   if data is None:return r.abort()
   r.fulfill(json=data,headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'})
  page.route('**/*',serve)
  page.goto(base)
  q=page.locator('#supportQueue')
  expect(q).to_contain_text('2 waiting')
  expect(q).to_contain_text('1.0 h')
  expect(q.locator('h3').first).to_have_text('Question 2')
  assert q.bounding_box()['y']<400
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  q.get_by_text('Refresh').click()
  expect(q.locator('h3')).to_have_count(2)
  page.goto(base+'review')
  expect(q).to_contain_text('2 waiting')
  user={'name':'Visitor'}
  page.goto(base)
  expect(page.locator('.boardTop')).to_be_visible()
  expect(q).to_have_count(0)
  page.goto(base+'inbox')
  page.locator('a[href*="#at-"]').first.click()
  expect(page.locator('#r-'+key(11))).to_have_class(__import__('re').compile('linkedReply'))
  expect(page.locator('#r-'+key(11))).to_be_in_viewport()
  page.goto(base+'?t='+key(3)+'#at-'+str(second['created']))
  expect(page.locator('#r-'+key(11))).to_be_in_viewport()
  expect(page.locator('#r-'+key(11))).to_have_class(__import__('re').compile('linkedReply'))
  expect(page.get_by_text('Reply notifications',exact=True)).to_be_visible()
  page.goto(base+'?t='+key(3)+'#at-1700000000000')
  expect(page.locator('article.card h1')).to_contain_text('Question 3')
  expect(page.locator('.linkedReply')).to_have_count(0)
  assert not errors,errors
  print(w,'passed')
  page.close()
 b.close()
