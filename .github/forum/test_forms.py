"""Exercise both write paths on a fully intercepted browser fixture, never the forum."""
import unittest
from forum import *

@unittest.skipUnless(os.environ.get('EVA_FIXTURE')=='1','Chrome fixture')
class Forms(unittest.TestCase):
    def test_forum(self):
        from playwright.sync_api import sync_playwright
        title='Where can I find a travel calculator?'
        header='<a href="/community/u/KateMakesLists">Your profile</a>'
        body='<main><article><h1>'+title+'</h1><a href="/community/u/Member">Member</a></article>'
        writes=[]
        def handler(route):
            path=route.request.url.removeprefix(BASE)
            if path=='/new':
                html="""<main><h1>Start a conversation</h1>
                <label>Space<select><option>Money, travel and daily life</option></select></label>
                <label>Title<input></label><label>Details<textarea></textarea></label>
                <button onclick="location.href='/community/t/fixture'">Post</button></main>"""
            elif path=='/t/fixture':
                html=body
                if writes: html+='<p>'+writes[0]+'</p>'
                else: html+="""<h2>No replies yet</h2><label>Add a reply<textarea></textarea></label>
                <button onclick="document.querySelector('p').innerText=document.querySelector('textarea').value">Post reply</button><p></p>"""
                html+='</main>'
            else: return route.abort()
            route.fulfill(content_type='text/html',body=header+html)
        with sync_playwright() as p:
            browser=p.chromium.launch(channel='chrome')
            page=browser.new_page()
            page.set_default_timeout(2500)
            page.route('**/*',handler)
            page.expose_function('record',lambda s:writes.append(s))
            page.add_init_script("""document.addEventListener('click',e=>{
              if(e.target.innerText==='Post reply') window.record(document.querySelector('textarea').value)
            })""")
            post(page,1,title)
            self.assertTrue(reply(page,1,'/t/fixture',resource(title)[1],title=title))
            self.assertFalse(reply(page,1,'/t/fixture',resource(title)[1],title=title))
            self.assertEqual(len(writes),1)
            browser.close()
