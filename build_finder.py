"""Run python3 build_finder.py after changing finder sources or registry data.
GitHub Pages compresses the HTML. Embed the dated public snapshot and assets
to avoid serial round trips on the critical path. Keep scripts in classic scope.
"""
from pathlib import Path
import json,re
root=Path(__file__).resolve().parent
def read(name):
    return (root/name).read_text()
import subprocess
import sys,shutil,tempfile
if '--bundle-only' not in sys.argv:
    with tempfile.TemporaryDirectory() as work:
        source=Path(work)/'source'
        shutil.copytree(root,source,ignore=shutil.ignore_patterns('.git','public','cities','guides','studies'))
        subprocess.run([sys.executable,'build.py'],cwd=source,check=True)
        subprocess.run([sys.executable,'check.py'],cwd=source,check=True)
        subprocess.run([sys.executable,'performance.py'],cwd=source,check=True)
        shutil.copytree(source/'public',root,dirs_exist_ok=True)
    sys.exit(0)
subprocess.run(['node','build_guides.cjs'],cwd=root,check=True)
html=read('finder.template.html').replace('<body>','<body><template id="homeTemplate">'+read('landing.html').replace('<!--GUIDES-->',read('guide-links.html'))+'</template>')
from languages import picker,style,events
html=html.replace('<!--LANGUAGE-->',picker('en')).replace('</body>',events+'</body>').replace('</head>','<style>'+style+'</style></head>')
html=html.replace('<!--SITE-NAV-->',read('site-nav.html').strip(),1)
html=html.replace('</head>','<style>'+read('site-nav.css')+'</style></head>',1)
html=re.sub('<link rel="preload"[^>]+>', '',html)
html=re.sub(r'<link rel="stylesheet" href="./([^"]+)">',lambda m:'<style>'+read(m[1])+'</style>',html)
# Trim inline stylesheet formatting in the generated finder only.
# Keep line breaks between rules, licence comments and original source files.
def compact_style(match):
    css=re.sub(r'^[ \t]*/\*(?!\!)[^*]*\*/[ \t]*$', '', match[1], flags=re.M)
    return '<style>'+'\n'.join(line.strip() for line in css.splitlines() if line.strip())+'</style>'
html=re.sub(r'<style>(.*?)</style>',compact_style,html,flags=re.S)
scripts=re.findall(r'<script defer src="./([^"]+)"></script>',html)
html=re.sub(r'<script defer src="./([^"]+)"></script>', '',html)
# Preserve evidence for each reviewed question using the same normalisation as
# studyChecks. Full registry text is only needed for study details and PDFs.
snapshot=json.loads(read('au.json'))
reviews=json.loads(read('review.json'))
for study in snapshot['studies']:
    text=' '.join(study.pop('criteria').replace('\\','').split()).lower()
    study.pop('summary')
    checks=reviews.get(study['id'],{}).get('checks',[])
    study['anchors']=[c[4] for c in checks if c[4].lower() in text]
data=json.dumps(dict(snapshot=snapshot,reviews=reviews),ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
import hashlib
for nct,record in json.loads(read('access.json')).items():
    assert re.fullmatch(r'NCT[0-9]{8}', nct) and record['source'].startswith('https://')
    assert re.fullmatch(r'\d{4}-\d{2}-\d{2}', record['updated'])
    for site in record['satellites']:
        assert site['primary'] and site['name'] and site['source'].startswith('https://')
        assert re.fullmatch(r'\d{4}',site['postcode'])
def hospital_pages():
    # Studies with their own page on a hospital group's website, and the hospitals that page names.
    pages={}
    for row in json.loads(read('hospital-sources.json'))['listings']:
        if row.get('study') and row.get('listed',row['open']):pages.setdefault(row['study'],[]).append([row['group'],row['url'],row.get('sites',[])])
    return pages
bundle=read('freshness.js')+'\n;const hospitalPages='+json.dumps(hospital_pages(),ensure_ascii=False,separators=(',',':'))+';\n'+read('forum-counts.js')+';\nwindow.evaAccess='+read('access.json')+';window.evaSnapshot='+data+';\n'+'\n;\n'.join(read(name) for name in scripts)
# Strip comments and formatting while preserving global names used by inline handlers.
bundle=subprocess.run(['node','node_modules/terser/bin/terser','--mangle','--comments','/^!/'],input=bundle,text=True,capture_output=True,check=True).stdout
version=hashlib.sha256(bundle.encode()).hexdigest()[:16]
(root/'finder-app.js').write_text(bundle)
from browse import dropdown
startup='<script>'+dropdown()+'</script><script defer src="/explore.js"></script><script data-app="./finder-app.js?v='+version+'">'+read('start.js').replace('STEPS_VERSION',hashlib.sha256(read('next-steps.js').encode()).hexdigest()[:16])+'</script>'
html=html.replace('</body>',startup+'</body>')
# Direct study links need the finder immediately, unlike the homepage.
finder_preload=f'<link rel="preload" as="script" fetchpriority="high" href="./finder-app.js?v={version}">'
finder=html.replace('<style>',finder_preload+'<style>',1)
# finder.html stays for links shared before each screen had its own page.
for name,title in [('finder','Australian breast cancer trials'),('trials','Breast cancer trials in Australia'),('saved','Saved trials'),('recommended','Saved trials'),('profile','Profile'),('quiz','Guided quiz'),('trial','Breast cancer trial')]:
    (root/(name+'.html')).write_text(re.sub('<title>[^<]*</title>','<title>'+title+' · Eva</title>',finder,count=1))
preload='<link rel="preload" as="font" type="font/woff2" href="/fast/fraunces.woff2" crossorigin>'
for size,condition in [('small','max-width: 750px'),('large','min-width: 751px')]:
    preload+=f'<link rel="preload" as="image" fetchpriority="high" media="({condition})" href="/fast/portrait-{size}.webp">'
(root/'index.html').write_text(html.replace('<style>',preload+'<style>',1))
