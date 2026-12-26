"""Exercise composer navigation, draft recovery and submission without network access."""
from shutil import which
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect


def respond(route):
    path = urlparse(route.request.url).path
    if path == '/community/new':
        return route.fulfill(path='community/new.html', content_type='text/html')
    if path in ('/language.js', '/community/bundle.js'):
        return route.fulfill(path=path[1:], content_type='application/javascript')
    data = []
    if path.endswith('/me'):
        data = dict(me=dict(name='Member'), spaces=[dict(id='new', name='Newly diagnosed')], roles=[''])
    elif path.endswith('/similar'):
        data = [dict(id=str(i), title='Appointment questions', replies=i) for i in range(3)]
    elif path.endswith('/posts'):
        posts.append(route.request.post_data_json)
        data = dict(id=post_id)
    elif '/thread/' in path:
        data = dict(posts[0], id=post_id, name='Member', created=1, mine=True, replies=[], related=[])
    else:
        return route.abort()
    route.fulfill(json=data, headers={'access-control-allow-origin': '*'})


post_id = '00000000-0000-0000-0000-000000000001'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which('chromium'))
    for w,h in [(320,568),(360,740),(375,667),(390,844),(768,900),(1366,850)]:
        page = browser.new_page(viewport=dict(width=w,height=h),is_mobile=w<760,has_touch=w<760)
        page.set_default_timeout(4000)
        posts = []
        page.route('**/*', respond)
        page.add_init_script("localStorage.setItem('eva-forum','test')")
        page.goto('https://evahealth.com.au/community/new')
        publish = page.locator('#np button[type=submit]')
        expect(publish).to_be_visible()
        if w<760:
            bounds = publish.bounding_box()
            assert bounds['y']+bounds['height'] <= page.locator('#tabs').bounding_box()['y']
        page.locator('#np select').select_option('new')
        page.locator('#nt').press_sequentially('Short')
        publish.click()
        assert not posts and page.locator('#nt').evaluate('x=>x.validity.tooShort')
        page.locator('#nt').fill('My next appointment')
        body = page.locator('#np textarea')
        body.fill('Test details')
        before = body.evaluate('el=>el.offsetTop')
        expect(page.locator('#sim li')).to_have_count(3)
        assert body.evaluate('el=>el.offsetTop') == before
        page.locator(('#tabs' if w<760 else '#top')+' a[href="/community/new"]').click()
        assert not posts
        page.reload()
        expect(body).to_have_value('Test details')
        expect(page.locator('#nt')).to_have_value('My next appointment')
        expect(page.locator('#np select')).to_have_value('new')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        publish.click()
        expect(page.locator('article.card h1')).to_have_text('My next appointment')
        assert len(posts)==1 and not page.evaluate("sessionStorage.getItem('d:new')")
        page.close()
        print(w, 'passed')
    browser.close()
