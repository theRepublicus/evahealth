"""Only reply to exact reviewed public thread snapshots. Never log member text."""
import hashlib, json, os, re, sys
from pathlib import Path
from urllib import request

class Direct(request.HTTPRedirectHandler):
    def redirect_request(self,*args): return None

client=request.build_opener(Direct)
url='https://eva-community.jack-3ac.workers.dev/community/api/'
headers={'Origin':'https://evahealth.com.au','Referer':'https://evahealth.com.au/community/',
         'Content-Type':'application/json','User-Agent':'EvaHealth-Forum-Administration/1.0 (+https://evahealth.com.au/community/)'}

def api(path,data=None):
    req=request.Request(url+path,None if data is None else json.dumps(data).encode(),headers)
    with client.open(req,timeout=18) as r:
        if path=='signin':
            headers['Authorization']='Bearer '+r.headers['x-eva-session']
        return json.load(r)

def snapshot(t):
    fields=[t['id'],t['title'],t['body'],t['name'],[[r['id'],r['name'],r['body']] for r in t['replies']]]
    return hashlib.sha256(json.dumps(fields,separators=(',',':')).encode()).hexdigest()

def run():
    queue=json.loads(Path(__file__).with_name('replies.json').read_text())
    if not queue: return
    api('signin',dict(key=os.environ.pop('SUPPORT_KEY').strip()))
    me=api('me')['me']
    if not me or me['name']!='EvaSupport' or not me.get('reviewer'):
        sys.exit('Moderator identity not verified')
    if set(queue)=={'editAnnouncement'}:
        edit=queue['editAnnouncement']
        thread=edit['id']
        if not re.fullmatch('[0-9a-f-]{36}',thread): sys.exit('Invalid thread')
        current=api('thread/'+thread)
        if current.get('gone') or current['space']!='trials' or current['name']!=me['name']:
            sys.exit('This is not a live EvaSupport trial announcement')
        if current['body']==edit['body']: return
        if hashlib.sha256(current['body'].encode()).hexdigest()!=edit['before']:
            sys.exit('Announcement changed since review')
        api('edit',dict(post=thread,body=edit['body']))
        if api('thread/'+thread)['body']!=edit['body']: sys.exit('Check edit manually')
        print('Verified announcement edit',thread)
        return
    offset=0
    ids=set()
    while True:
        page=api('feed?from='+str(offset))
        ids.update(p['id'] for p in page['items'])
        if not page.get('next') or len(ids)>=500: break
        if page['next']<=offset: break
        offset=page['next']
    if set(queue)=={'announcement'}:
        post=queue['announcement']
        if post['space']!='trials' or len(post['body'])>4000 or re.search(r'https?://|utm_',post['body'],re.I):
            sys.exit('Check announcement')
        for identifier in ids:
            old=api('thread/'+identifier)
            if old['name']=='EvaSupport' and old['title']==post['title']:
                sys.exit('Already posted')
        result=api('posts',post)
        public=api('thread/'+result['id'])
        if public['name']!='EvaSupport' or any(public[k]!=v for k,v in post.items()):
            sys.exit('Check publication manually')
        print('Published',result['id'])
        return
    for thread in sorted(ids):
        if not re.fullmatch('[0-9a-f-]{36}',thread): continue
        if not queue: break
        t=api('thread/'+thread)
        token=snapshot(t)
        if token not in queue or t.get('gone') or t.get('host') or t.get('team') or t['name']=='EvaSupport': continue
        body=queue[token].replace('{author}',t['name'])
        if any(r['name']=='EvaSupport' and r['body']==body for r in t['replies']): continue
        if re.search(r'chatgpt|openai[.]com|utm_|https?://\S*[?#]',body,re.I): sys.exit('Unclean link')
        if snapshot(api('thread/'+thread))!=token: continue
        api('replies',dict(parent=thread,body=body))
        if not any(r['name']=='EvaSupport' and r['body']==body for r in api('thread/'+thread)['replies']):
            sys.exit('Check publication manually')
        del queue[token]
        print('Verified reply',flush=True)
    if queue: sys.exit('Unmatched or changed threads. Review before any retry.')
if __name__=='__main__':
    run()
