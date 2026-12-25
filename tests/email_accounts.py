"""Offline browser contracts. Test-only credentials, no outbound requests."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from shutil import which
from playwright.sync_api import sync_playwright,expect
import json,time

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
host='https://example.supabase.co'
script=Path('account.js').read_text().replace("host='', key=''","host='"+host+"', key='sb_publishable_test'")
row=None
calls=[]
def mock(route):
    global row
    req=route.request
    if req.url.startswith(base+'/account.js'):
        return route.fulfill(content_type='text/javascript',body=script)
    if req.url.startswith(base+'/'):return route.continue_()
    if not req.url.startswith(host+'/'):return route.abort()
    path=req.url[len(host):]
    def reply(data=None,status=200):
        route.fulfill(status=status,json=data if data is not None else {},
          headers={'Access-Control-Allow-Origin':base,'Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,PATCH,OPTIONS'})
    if req.method=='OPTIONS':return reply()
    data=req.post_data_json if req.post_data else None
    calls.append((path,data))
    if path=='/auth/v1/otp':return reply()
    if path=='/auth/v1/verify':
        if data['token']!='123456':return reply({},400)
        return reply(dict(access_token='test',refresh_token='refresh',expires_at=int(time.time())+3600,
                     user=dict(id='fixture',email=data['email'],email_confirmed_at='now')))
    assert req.headers.get('authorization')=='Bearer test'
    if path.startswith('/auth/v1/logout'):return reply()
    if path=='/functions/v1/delete-eva-account':
        if data['code']!='123456':return reply({},403)
        row=None
        return reply()
    assert path.startswith('/rest/v1/eva_accounts')
    if req.method=='GET':return reply([row] if row else [])
    if req.method=='PATCH' and path.split('eq.')[-1]!=str(row['revision']):return reply([])
    if req.method=='POST' and row:return reply({},409)
    row={**(row or {}),**data,'revision':row['revision']+1 if row else 1}
    return reply([row])

def login(p):
    p.click('#accountControl')
    p.fill('.evaAccount input','person@example.invalid')
    p.click('.evaAccount .primary')
    expect(p.locator('#sendAgain')).to_be_disabled()
    p.fill('.evaAccount input','000000')
    p.click('.evaAccount .primary')
    expect(p.locator('.evaAccount [role=alert]')).to_contain_text('expired')
    p.fill('.evaAccount input','123456')
    p.click('.evaAccount .primary')
    expect(p.locator('#addAnswers')).to_be_visible()
def open_page(browser,width):
    p=browser.new_page(viewport={'width':width,'height':844},reduced_motion='reduce')
    p.set_default_timeout(4500)
    p.route('**/*',mock)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(base+'/saved.html')
    expect(p.locator('#accountControl')).to_be_visible()
    return p
def ready(p):
    expect(p.locator('#accountControl')).to_have_text('Account')
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=which('chromium'))
    errors=[]
    p=open_page(browser,320)
    p.evaluate("""()=>{localStorage.setItem(savedKey,'["NCT07085767"]');localStorage.setItem(profileKey,'{"0":53}') }""")
    p.reload()
    login(p)
    assert not row and not p.is_checked('#addAnswers') and not p.is_checked('#addTrials')
    p.check('#addTrials')
    p.click('.evaAccount .primary')
    ready(p)
    assert row['saved']==['NCT07085767'] and row['answers'] is None
    assert p.evaluate('Object.keys(answers).length')==0
    p.evaluate('answers[0]=44;persist()')
    assert row['answers'] is None
    p.click('#accountControl')
    p.check('#shareAnswers')
    p.click('.evaAccount .primary')
    ready(p)
    assert row['answers']=={'0':44}
    q=open_page(browser,1440)
    login(q)
    q.click('.evaAccount .primary')
    ready(q)
    assert q.evaluate('answers[0]')==44 and q.evaluate('saved.has("NCT07085767")')
    q.evaluate('toggle("NCT07085767")')
    ready(q)
    assert not row['saved'] and q.evaluate('localStorage.getItem(savedKey)') is None
    p.evaluate('answers[0]=55;persist()')
    expect(p.locator('#accountControl')).to_have_text('Retry sync')
    assert row['answers']=={'0':44}
    p.on('dialog',lambda d:d.accept())
    p.click('#accountControl')
    p.click('#retrySync')
    ready(p)
    p.click('#accountControl')
    p.click('#signOut')
    expect(p.locator('#accountControl')).to_have_text('Sign in')
    assert p.evaluate('answers[0]')==53 and p.evaluate('saved.has("NCT07085767")')
    q.click('#accountControl')
    q.uncheck('#shareAnswers')
    q.click('.evaAccount .primary')
    ready(q)
    assert row['answers'] is None
    q.click('#accountControl')
    q.click('#deleteAccount')
    q.fill('.evaAccount input','123456')
    q.click('.evaAccount .primary')
    expect(q.locator('#accountControl')).to_have_text('Sign in')
    assert row is None and not errors, errors
    print('PASS: codes, import consent, two devices, revision conflicts, guest isolation, revoke, deletion')
    for lang,title in [('es','Guardar en otros dispositivos'),('zh-Hans','在多台设备上保存'),('zh-Hant','在多部裝置上儲存')]:
        tab=open_page(browser,375)
        tab.evaluate("l=>localStorage.setItem('eva-language',l)",lang)
        tab.reload()
        tab.click('#accountControl')
        expect(tab.locator('#acctTitle')).to_have_text(title)
        assert tab.evaluate('document.documentElement.scrollWidth<=innerWidth')
        tab.close()
        print(lang,'passed')
    browser.close()
