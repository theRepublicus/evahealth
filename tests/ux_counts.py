"""Exercise the production origin offline with every network request intercepted."""
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
origin='https://evahealth.com.au/'
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=which('chromium'))
 for width,device in [(390,'m'),(1440,'d')]:
  events=[]
  def route(r):
   req=r.request
   if req.url=='https://eva-visit-counts.khalaresearch.chatgpt.site/ux':
    events.append((req.post_data, req.headers))
    return r.fulfill(status=204,headers={'Access-Control-Allow-Origin':origin[:-1]})
   if req.url.startswith(origin):
    f=Path(req.url[len(origin):].split('?')[0])
    if f.is_file() and f.resolve().is_relative_to(Path.cwd()):return r.fulfill(path=f)
   r.abort()
  p=b.new_page(viewport={'width':width,'height':844},reduced_motion='reduce')
  p.set_default_timeout(3500)
  p.route('**/*',route)
  p.add_init_script("Object.defineProperty(navigator,'webdriver',{value:false})")
  p.goto(origin+'trials.html')
  p.wait_for_function('ready&&!checking')
  first=p.locator('.trial').first
  first.locator('.saveAction').click()
  first.locator('.openTitle').click(force=True)
  p.wait_for_selector('#studySites')
  p.evaluate("""()=>{
    evaJourney('view');evaJourney('open');evaJourney('options')
    document.body.insertAdjacentHTML('beforeend','<div id="info" style="position:fixed;top:200px;z-index:999999"><a href="tel:123">Test link</a></div>')
    document.addEventListener('click',e=>e.preventDefault(),true)
  }""")
  p.locator('#info a').click()
  p.locator('#info a').click()
  p.wait_for_timeout(200)
  codes=[x for x,h in events]
  assert sorted(codes)==sorted(device+x for x in 'lasvwoecki'),codes
  assert all('referer' not in h and 'cookie' not in h for x,h in events)
  p.evaluate("""()=>{
    sessionStorage.clear()
    const original=Storage.prototype.setItem;Storage.prototype.setItem=function(...args){if(this===localStorage)throw Error('disabled');return original.apply(this,args)}
    toggle(all.find(row=>!saved.has(row.id)).id)
    Storage.prototype.setItem=function(){throw Error('disabled')}
    evaJourney('list')
  }""")
  p.reload();p.wait_for_function('ready&&!checking');p.wait_for_timeout(200)
  p.evaluate("""()=>{sessionStorage.clear();Object.defineProperty(navigator,'globalPrivacyControl',{value:true});evaJourney('save')}""")
  p.wait_for_timeout(200)
  assert len(events)==len(codes)+1,events
  print(width,codes)
  p.close()
