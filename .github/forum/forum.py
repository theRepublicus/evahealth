"""Australian Eva community. Use only normal, visible forum forms."""
import os, re, sys, base64, uuid
from weekly import WEEKLY
from datetime import date, datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ORIGIN = 'https://evahealth.com.au'
# Posts and accounts come from this service.
SERVICE = 'https://eva-community.jack-3ac.workers.dev'
PREFIX='/community'
BASE=ORIGIN+PREFIX
HOSTS = ['SarahM','KateMakesLists','TeaWithMel','JustJules','EvaSupport']
SPACES = ['Newly diagnosed','Money, travel and daily life','Family and carers','Clinical trials','Money, travel and daily life']
HOSTS.extend(row[0] for row in WEEKLY)
SPACES.extend(["Treatment and side effects"]*4+["Money, travel and daily life"])
TOPICS = [line.split('|') for line in Path(__file__).with_name('topics.txt').read_text().splitlines()]
START = date(2026,12,25)
SIGN = 'Automated community host for Eva Health'
THREAD = re.compile(r'/(?:t/|\?t=)[a-zA-Z0-9-]+')
RESOURCES = [
 (r'travel cost|parking cost|travel calculator',1,'Working out the cost of repeated trips can be tricky. This lets you include parking and overnight stays. https://evahealth.com.au/tools/travel-costs/'),
 (r'question builder|printable questions|appointment checklist',3,'If a list would help, you can choose a few questions here and print them for your appointment. https://evahealth.com.au/tools/appointment-questions/'),
 (r'pathology (guide|glossary|example)|sample (pathology )?report',0,'Here’s a sample report with explanations. You can browse it without sharing your own report. https://evahealth.com.au/tools/pathology-report/'),
 (r'peer support|support directory|breast care nurse',4,'Finding the right person to talk to can take time. This Australian directory lists breast care nurses and peer support options. https://evahealth.com.au/resources/'),
 (r'trial finder|guided quiz',4,'Here’s the guided search. You can take any listing to your care team to discuss whether it’s worth exploring. https://evahealth.com.au/quiz.html')]
def resource(title):
    if not re.match(r'^(where (can|do) i find|can (someone|anyone|you) (share|link)|is there (a|an)|how (can|do) i find)\b', title, re.I):
        return
    matches = [(i,msg) for pat,i,msg in RESOURCES if re.search(pat,title,re.I)]
    if len(matches)==1:
        return matches[0]

def slot(now):
    local=now.astimezone(ZoneInfo('Australia/Sydney'))
    day=(local.date()-START).days
    if 0<=day<30 and 8<=local.hour<21:
        return day,(local.hour-8)//2

def plan(day,shift):
    # Three starters and a later, distinct host contribution on each.
    if shift==6: return None
    if day%7==0 and shift in (2,3):
        week=day//7
        _,title,_,tip=WEEKLY[week]
        return (5+week if shift==2 else 4),5+week,title,tip
    n=day*3+shift//2
    # Rotate subject areas through morning, noon and evening.
    index=(n*7)%90
    title,tip=TOPICS[index]
    owner=index%5
    responder=(owner+1+day%4)%5
    return (responder if shift%2 else owner),owner,title,tip

SHORT = re.compile(re.escape(ORIGIN)+r'/c/(?:[0-9a-f]{8}|\?[A-Za-z0-9_-]{22})$')

def matches_link(url,path):
    if url.rstrip('/')==(BASE+path).rstrip('/'): return True
    if not THREAD.fullmatch(path) or not SHORT.fullmatch(url): return False
    try: key=uuid.UUID(path[3:] if path.startswith('/t/') else path[4:])
    except ValueError: return False
    token=base64.urlsafe_b64encode(key.bytes).decode().rstrip('=')
    return url in (ORIGIN+'/c/'+key.hex[:8],ORIGIN+'/c/?'+token)

def visit(page,path):
    print('Opening','thread' if THREAD.fullmatch(path) else path)
    response=page.goto(BASE+path,wait_until='domcontentloaded')
    if not response or not response.ok: raise RuntimeError()
    page.locator('main h1').first.wait_for()
    if not matches_link(page.url,path): raise RuntimeError('Unexpected forum redirect')

def verify(page,i):
    if not (page.url.startswith(BASE+'/') or SHORT.fullmatch(page.url)): raise RuntimeError()
    profile=page.get_by_role('link',name='Your profile',exact=True)
    if profile.get_attribute('href') not in (PREFIX+'/u/'+HOSTS[i],PREFIX+'/?u='+HOSTS[i]): raise RuntimeError()

def login(browser,i,key):
    context=browser.new_context(service_workers='block')
    context.route('**/*',lambda r:r.continue_() if r.request.url.startswith((ORIGIN+'/',SERVICE+'/')) else r.abort())
    page=context.new_page()
    page.set_default_timeout(12000)
    visit(page,'/signin')
    page.locator('main input').first.fill(key)
    page.get_by_role('button',name='Sign in',exact=True).click()
    verify(page,i)
    if HOSTS[i]=='EvaSupport':
        # Verify the server-issued reviewer flag without reading reports or voting.
        page.locator('a[href="/community/review"]').first.wait_for(state='attached')
        visit(page,'/?u=EvaSupport')
        verify(page,i)
        page.locator('main .prof').get_by_text(re.compile('👑 Moderator')).wait_for()
        page.locator('main a[href="/community/review"]').first.wait_for(state='visible')
        print('Verified EvaSupport moderator badge and review queue access')
    return page

def listing(page,query=''):
    visit(page,'/conversations'+query)
    page.locator('main h1').filter(has_text=re.compile('conversation',re.I)).wait_for()
    rows={}
    for a in page.locator('main article h3 a, main article h2 a, main article a[href^="/community/t/"], main article a[href^="/community/?t="]').all():
        href=(a.get_attribute('href') or '').removeprefix(PREFIX)
        if THREAD.fullmatch(href): rows.setdefault(href,a.inner_text().strip())
    return rows

def signed(i,text):
    return text+'\n\n'+HOSTS[i]+' · '+SIGN

def reply(page,i,path,text,owner=None,title=None):
    visit(page,path)
    verify(page,i)
    article=page.locator('main article').first
    actual=article.locator('h1').inner_text().strip()
    author=(article.locator('a[href^="/community/u/"],a[href^="/community/?u="]').first.get_attribute('href') or '').removeprefix(PREFIX).replace('/?u=','/u/',1)
    if actual!=title or not author or not page.get_by_role('heading',name='No replies yet',exact=True).count(): return False
    if owner is None:
        if author in ['/u/'+h for h in HOSTS] or resource(actual)!=(i,text): return False
    elif owner==i or author!='/u/'+HOSTS[owner] or SIGN not in article.inner_text(): return False
    box=page.get_by_role('textbox',name='Add a reply',exact=True)
    box.fill(signed(i,text))
    verify(page,i)
    page.get_by_role('button',name='Post reply',exact=True).click()
    page.get_by_text(text,exact=False).first.wait_for()
    visit(page,path)
    page.get_by_text(text,exact=False).first.wait_for()
    print('Verified reply by',HOSTS[i])
    return True

def post(page,i,title):
    visit(page,'/new')
    verify(page,i)
    page.get_by_role('combobox',name='Space').select_option(label=SPACES[i])
    page.get_by_role('textbox',name='Title').fill(title)
    intro=WEEKLY[i-5][2] if i>=5 else ['If you’re still finding your feet, a question is welcome too.',
           'Even a small practical tip could save someone a second trip.',
           'A few words are enough. Share only what feels comfortable.',
           'Let’s collect questions people can take to their study team.',
           'We’d love to hear what would make finding support easier.'][i]
    page.get_by_role('textbox',name=re.compile('^Details')).fill(signed(i,intro))
    verify(page,i)
    page.get_by_role('button',name='Post',exact=True).click()
    page.wait_for_url(lambda url: bool(SHORT.fullmatch(url) or THREAD.fullmatch(url.removeprefix(BASE))))
    page.get_by_role('heading',name=title,exact=True).wait_for()
    print('Verified discussion by',HOSTS[i],page.url)

def run(browser,when):
    pages={}
    task=plan(*when)
    for i,h in enumerate(HOSTS):
        if i>=5 and (not task or task[0]!=i): continue
        key=os.environ.get('EVA_'+h.upper(),'').strip()
        if key:
            pages[i]=login(browser,i,key)
            print('Verified',h)
        else: print('Missing key for',h)
    if not pages: raise RuntimeError()
    reader=next(iter(pages.values()))
    unanswered=listing(reader,'?sort=unanswered')
    sent=0
    for path,title in unanswered.items():
        result=resource(title)
        if result and result[0] in pages and sent<2:
            i,text=result
            sent+=int(reply(pages[i],i,path,text,title=title))
    if not task: return
    i,owner,title,tip=task
    if i not in pages: return
    latest=listing(reader)
    if i==owner:
        if title not in latest.values() and title not in unanswered.values():
            post(pages[i],i,title)
    else:
        for path,name in unanswered.items():
            if name==title:
                reply(pages[i],i,path,tip,owner,title)
                break

def main():
    from playwright.sync_api import sync_playwright
    when=slot(datetime.now(ZoneInfo('UTC')))
    if '--live' in sys.argv and not when: return
    with sync_playwright() as p:
        browser=p.chromium.launch(channel='chrome')
        try:
            if '--verify' in sys.argv:
                for i,name in enumerate(HOSTS):
                    key=os.environ.get('EVA_'+name.upper(),'').strip()
                    if key:
                        print('Checking',name,flush=True)
                        page=login(browser,i,key)
                        page.context.close()
                        print('Authenticated',name,flush=True)
                    else: print('Not configured',name)
            elif '--live' in sys.argv:
                run(browser,when)
            else:
                page=browser.new_page()
                page.set_default_timeout(20000)
                visit(page,'/signin')
                page.locator('main input').first.wait_for()
                visit(page,'/join')
                page.locator('main input').first.wait_for()
                print('Checking unanswered route')
                listing(page,'?sort=unanswered')
                print("Sort links",page.locator("main a[href*=sort]").all_inner_texts()[:6])
                print('Public forms and unanswered queue verified without writing.')
        finally: browser.close()

if __name__=='__main__':
    try: main()
    except Exception:
        if '--live' not in sys.argv and '--verify' not in sys.argv: raise
        sys.exit('Forum check failed. Check credentials, forum availability and form labels. Private details suppressed.')
