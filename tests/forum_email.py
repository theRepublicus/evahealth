"""Offline account tests. Block all live email, forum and subscription requests."""
from shutil import which
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect

def handle(route):
    req=route.request
    path=urlparse(req.url).path
    if path in ['/community/bundle.js','/language.js']:
        return route.fulfill(path=path[1:],content_type='application/javascript')
    if path in ['/community/new','/community/inbox','/community/signin']:
        return route.fulfill(path=path[1:]+'.html',content_type='text/html')
    headers={'Access-Control-Allow-Origin':'https://evahealth.com.au','Access-Control-Allow-Headers':'Content-Type,Authorization','Access-Control-Allow-Methods':'POST,OPTIONS,GET'}
    if req.method=='OPTIONS':
        return route.fulfill(status=204,headers=headers)
    action=path.split('/')[-1]
    if path.startswith('/account/'):
        actions.append(action)
        if action not in ('request','verify'):
            assert req.headers['authorization']=='Bearer verified'
        if action=='link':
            assert req.post_data_json=={'name':'Reader','key':'fixture'}
            state['name']='Reader'
        if action=='topic':
            state['topics']=[dict(topic='NSW',changed=123,seen=0)] if req.post_data_json['active'] else []
        data=dict(request=dict(challenge='c'),verify=dict(token='verified'),state=state,link=dict(session='forum'),resume=dict(session='forum'),topic={})[action]
    elif action=='me':
        data=dict(me=dict(name='Reader') if req.headers.get('authorization')=='Bearer forum' else None,roles=[''],spaces=[dict(id='new',name='Newly diagnosed',about='')])
    elif action=='join':
        assert req.post_data_json['agree'] and 'linkEmail' not in req.post_data_json
        data=dict(name='Reader',key='fixture')
    elif action=='name':data=dict(free=True)
    elif action in ['notices','feed']:data=dict(items=[],held=[])
    else:return route.abort()
    route.fulfill(json=data,headers=headers)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    for width,height in [(320,568),(390,844),(1366,850)]:
        for test in ['post','trial','return']:
            actions=[]
            state=dict(address='a@example.invalid',topics=[],books=[],name='Reader' if test=='return' else None)
            page=browser.new_page(viewport=dict(width=width,height=height),is_mobile=width<760)
            page.on('pageerror',lambda e:print(e))
            page.set_default_timeout(3500)
            page.route('**/*',handle)
            page.goto('https://evahealth.com.au/community/'+('new?space=new' if test!='trial' else 'inbox?topic=NSW'))
            page.fill('[name=email]',state['address'])
            page.click('#evaMember .go')
            page.fill('[name=code]','012345')
            page.click('#evaMember .go')
            if test=='trial':
                page.wait_for_selector('[data-member=add]')
                assert 'topic' not in actions
                page.click('[data-member=add]')
                page.click('[data-member=stop]')
                expect(page.locator('[data-member=add]')).to_be_visible()
                assert not state['topics']
            else:
                if test=='post':
                    page.fill('#un','Reader')
                    page.check('[name=agree]')
                    page.click('[data-f=join] .go')
                expect(page.locator('#np select')).to_have_value('new')
                assert ('link' if test=='post' else 'resume') in actions
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            print(width,test,'passed')
            page.close()
    browser.close()
