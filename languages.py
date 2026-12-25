"""Shared language picker for the finder and translated directories."""
LANGS={'en':('/', 'English','Language'),'es':('/es/','Español','Idioma'),'zh-Hans':('/zh/','简体中文','语言'),'zh-Hant':('/zh-hant/','繁體中文','語言')}
def picker(lang):
    links=''.join(f'<a href="{url}" lang="{code}" hreflang="{code}"'+(' aria-current="page"' if code==lang else '')+f'>{name}</a>' for code,(url,name,_) in LANGS.items())
    label=LANGS[lang][2]
    return f'''<details class="evaLang"><summary aria-label="{label}" title="{label}"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.4" ry="10"/><path d="M2 12h20"/></svg><span>{label}</span></summary><div>{links}</div></details>'''
style="""
header details.evaLang{position:relative;flex:none;padding:0;margin:0;background:none;color:#381c34;border:0;font:600 16px system-ui;letter-spacing:normal}
body>header:has(.evaLang[open]){z-index:1050}
header .evaLang summary{display:flex;align-items:center;justify-content:center;gap:7px;min-width:40px;min-height:44px;padding:0 10px;cursor:pointer;list-style:none;color:inherit;background:none;font:inherit}
header .evaLang summary::-webkit-details-marker{display:none}
header .evaLang summary:after{content:"";width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg);margin:-3px 2px 0}
header .evaLang[open] summary:after{transform:rotate(225deg);margin-top:3px}
header .evaLang div{position:absolute;right:0;top:100%;background:white;padding:6px;width:192px;border:1px solid #eadfe2;border-radius:16px;box-shadow:0 10px 32px #381c3420;z-index:1051}
body header .evaLang div a{display:flex!important;align-items:center;justify-content:space-between;min-height:45px;padding:6px 12px;color:#381c34;font:500 16px system-ui;border:0;border-radius:10px;text-decoration:none}
body header .evaLang div a:is(:hover,:focus-visible,[aria-current]){background:#fff0ed;color:#901945}
header .evaLang [aria-current]:after{content:"✓"}
header .evaLang :focus-visible{outline:2px solid #98234d;outline-offset:1px}
@media(max-width:940px){.finderNav .evaLang summary span{display:none}.finderNav .evaLang summary{padding:0 2px;gap:4px}}
@media(max-width:390px){.finderNav .evaLang summary:after{display:none}.finderNav .evaLang summary{min-width:34px}}
"""
style+="""
body header .logo, body header .evaLogo,body footer .logo,body footer .evaLogo {font-family:Georgia,serif!important;font-weight:700!important;letter-spacing:-.035em!important}
header .evaLang div{box-sizing:border-box}
@media(max-width:630px){header .evaLang summary span,header .evaLang summary:after{display:none}header .evaLang summary{padding:0 2px;min-width:32px}html[lang=es] .finderNav>a{font-size:13px;padding-inline:5px}html[lang=es] .finderNav{gap:3px}html[lang=es] header .logo svg{display:none}}
@media(max-width:360px){html[lang=es] .finderNav>a{font-size:12px}}
html:not([lang^=en]) :is(.trialTitle,.cardBrief,.trial,.patientOverview,.finderNav,.option){overflow-wrap:anywhere}
"""
events='<script defer src="/language.js"></script>'

def publish_languages(write,pages):
    from pathlib import Path
    from cn_content import load,sources,valid
    import json
    table=load('translations/briefs')
    spanish=load('translations/es')
    records={}
    for key,source in sources():
        row=table.get(key)
        es=spanish.get(key,{})
        records[key]=[row['hans'] if valid(row,source) else None,row['hant'] if valid(row,source) else None,es.get('es') if es.get('source')==source['source'] else None]
    write('/language.js',Path('localize.js').read_text().replace('null/*MENU*/',json.dumps(picker('en'))).replace('null/*STYLE*/',json.dumps(style)))
    for i,(lang,(path,name,label)) in enumerate((k,LANGS[k]) for k in ('zh-Hans','zh-Hant','es')):
        pack=dict(ui={k:v[i] for k,v in load('translations/ui').items()},briefs={k:v[i] for k,v in records.items() if v[i]})
        write('/locales/'+lang+'.json',json.dumps(pack,ensure_ascii=False,separators=(',',':')))
        write(path+'index.html',f'''<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><link rel="icon" href="/favicon.png"><link rel="icon" href="/favicon.svg"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><title>Eva · {name}</title><link rel="canonical" href="https://evahealth.com.au{path}"><script>location.replace("/?lang={lang}"+location.hash)</script></head><body><a href="/?lang={lang}">{name}</a></body></html>''')

def forum_language(page,script):
    """Keep the forum's content policy hash-based, including on fallback routes."""
    import base64,hashlib
    def sha(s):
        return 'sha256-'+base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()
    css=style+"""#top .evaLang summary span,#top .evaLang summary:after{display:none}
#top .evaLang summary{min-width:32px;padding:0}
#top .evaLang div a{box-sizing:border-box}
@media(max-width:600px){#top .logo svg{display:none}#top #find{min-width:24px}#top #find input{width:100%;min-width:0}#top .btn.txt{padding-inline:5px}}"""
    page=page.replace('script-src ',f"script-src '{sha(script)}' ",1).replace('style-src ',f"style-src '{sha(css)}' ",1)
    page=page.replace("connect-src ","connect-src 'self' ",1)
    return page.replace('</head>',f'<style>{css}</style></head>',1).replace('</body>',f'<script src="/language.js?v={hashlib.sha256(script.encode()).hexdigest()[:12]}" integrity="{sha(script)}"></script></body>',1)
