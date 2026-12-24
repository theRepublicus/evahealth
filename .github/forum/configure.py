"""Run on a trusted computer with Chrome and an authenticated GitHub CLI."""
import getpass, subprocess
from forum import BASE,HOSTS,login
from playwright.sync_api import sync_playwright

REPO='theRepublicus/evahealth'
def gh(*args, data=None):
    return subprocess.run(['gh',*args,'--repo',REPO],input=data,text=True,check=True,capture_output=True).stdout

def configure(browser):
    existing=set(gh('secret','list','--json','name','--jq','.[].name').split())
    for i,name in enumerate(HOSTS):
        secret='EVA_'+name.upper()
        if secret in existing: continue
        print('Set up',name)
        if i not in (0,4) and input('Register this new host using the approved privacy terms? [y/N] ').lower()=='y':
            page=browser.new_page()
            page.goto(BASE+'/join')
            page.get_by_label('Choose a username').fill(name)
            page.get_by_role('checkbox',name='I agree').check()
            page.get_by_role('button',name='Join',exact=True).click()
            try:
                page.get_by_role('heading',name='Welcome, '+name,exact=True).wait_for(timeout=12000)
                print('Save the issued key securely and use Copy key in the forum.')
            except Exception:
                print('Check the open registration window. No automatic retry.')
        if i==4: print('Use only a staff-provisioned EvaSupport key.')
        key=getpass.getpass('Forum sign-in key for '+name+' (blank skips): ').strip()
        if not key: continue
        try:
            verified=login(browser,i,key)
            gh('secret','set',secret,data=key)
            existing.add(secret)
            verified.context.close()
            print(name,'verified and stored.')
        except Exception:
            print('Could not verify or store',name)
    input('Save any new keys before closing the browser. Press Enter once saved. ')
    if all('EVA_'+name.upper() in existing for name in HOSTS[:5]):
        if input('After pausing the previous posting task, type ENABLE to activate scheduled publishing: ')=='ENABLE':
            gh('variable','set','EVA_FORUM_ACTIVE','--body','true')
            print('Scheduled posting enabled.')
    else: print('Setup incomplete. Run again to continue.')

if __name__=='__main__':
    with sync_playwright() as p:
        configure(p.chromium.launch(channel='chrome',headless=False))
