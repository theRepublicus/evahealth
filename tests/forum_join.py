"""Registration and return to post or nested reply. All requests are intercepted."""
from shutil import which
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

thread = '00000000-0000-0000-0000-000000000001'
reply = '00000000-0000-0000-0000-000000000002'


def handle(route):
    path = urlparse(route.request.url).path
    if path in ['/community/bundle.js','/language.js']:
        return route.fulfill(path=path[1:],content_type='application/javascript')
    if path in ['/community/new','/community/','/c/','/community/join']:
        return route.fulfill(path='community/index.html',content_type='text/html')
    data = {}
    if path.endswith('/me'):
        data = dict(me=dict(name='Reader') if joined else None,roles=['','Family or carer'],
                    spaces=[dict(id='new',name='Newly diagnosed',about='')])
    elif '/thread/' in path:
        post = dict(name='Example',created=12345,body='Test post')
        data = dict(post,id=thread,title='Appointment questions',space='new',related=[],
                    replies=[dict(post,id=reply,parent=thread,helped=0,hugs=0)])
    elif path.endswith('/join'):
        joined.append(route.request.post_data_json)
        data = dict(name='Reader',key='synthetic-test-only')
    elif path.endswith('/name'):
        data = dict(free=True)
    else:
        return route.abort()
    route.fulfill(json=data,headers={'Access-Control-Allow-Origin':'*'})


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    for width,height in [(360,740),(1366,850),(320,568),(390,844),(768,900)]:
        for nested in [False,True,'prompt']:
            joined = []
            page = browser.new_page(viewport=dict(width=width,height=height),is_mobile=width<760)
            page.set_default_timeout(3000)
            page.route('**/*',handle)
            page.goto('https://evahealth.com.au/community/'+('?t='+thread if nested else 'new?space=new'))
            if nested == 'prompt':
                page.locator('#reply a.go').click()
            elif nested:
                page.locator('button[data-quote]').click()
            page.locator("[data-member=skip]").click()
            form = page.locator('form[data-f=join]')
            expect(form).to_be_visible()
            submit = form.locator('.go')
            box = submit.bounding_box()
            print(width,nested,box['y']+box['height'])
            assert box['y']+box['height'] <= height
            expect(form.locator('a[href="/community/privacy"]')).to_have_attribute('target','_blank')
            page.locator('#un').fill('Reader')
            submit.click()
            assert not joined
            page.locator('input[name=agree]').check()
            submit.click()
            expect(page.locator('#key')).to_be_visible()
            assert len(joined)==1 and joined[0]['agree']
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            expect(page.locator('#next .go')).to_be_disabled()
            page.evaluate("Object.defineProperty(navigator, 'clipboard', {value:undefined})")
            page.locator('[data-copy]').click()
            expect(page.locator('#keyStatus')).to_contain_text('Key selected')
            page.locator('#kept').check()
            page.locator('#next .go').click()
            if nested:
                expect(page.locator('#reply textarea')).to_be_focused()
                if nested is True:
                    expect(page.locator('#qt [data-q]')).to_have_attribute('data-q',reply)
            else:
                expect(page.locator('#np select')).to_have_value('new')
            page.close()
    browser.close()
