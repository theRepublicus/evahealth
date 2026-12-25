"""Chinese navigation and appointment preparation. Keep clinical text in source language."""
from pathlib import Path
from html import escape as e
import json

def publish_chinese(write,pages,base,rows,states,stamp):
    anz=json.loads(Path('anzctr.json').read_text())
    records={}
    for s in rows+anz['studies']:
        regions={l.get('state') for l in s.get('locations',s.get('sites',[]))}
        records[s['id']]=(s['name'],[k for k in states if k in regions])
    assert len(records)==len(rows)+len(anz['studies'])
    questions=[
      ('这项研究在这家医院还有名额吗？','這項研究在這家醫院還有名額嗎？','Is this hospital still accepting people for the study?'),
      ('我需要符合哪些条件？','我需要符合哪些條件？','Which requirements would I need to meet?'),
      ('我需要转诊信吗？','我需要轉介信嗎？','Do I need a referral?'),
      ('可以安排普通话或粤语口译员吗？','可以安排普通話或粵語傳譯員嗎？','Can you arrange a Mandarin or Cantonese interpreter?'),
      ('我需要到医院多少次？有哪些自费项目？','我需要到醫院多少次？有哪些自費項目？','How many hospital visits are involved and what would I pay for?'),
      ('有哪些风险和其他选择？','有哪些風險和其他選擇？','What are the risks and what other options do I have?')]
    from cn_content import sources,load,valid,status
    source=dict(sources())
    table=load('translations/briefs')
    write('/quiz-zh.js',Path('quiz-zh.js').read_text())
    for trad in (False,True):
        def t(a,b):return b if trad else a
        path=t('/zh/','/zh-hant/')
        lang=t('zh-Hans','zh-Hant')
        heading=t('查找澳洲乳腺癌临床试验','尋找澳洲乳癌臨床試驗')
        title=heading+' | Eva Health'
        desc=t('按州或领地查找澳大利亚乳腺癌研究，准备中英文看诊问题，寻找中文支持服务。','按州或領地尋找澳洲乳癌研究，準備中英文覆診問題，尋找中文支援服務。')
        pages[path]=title
        schema=json.dumps({'@context':'https://schema.org','@type':'WebPage','name':title,'url':base+path,'inLanguage':lang},ensure_ascii=False)
        cards=''
        script=t('hans','hant')
        for sid,(name,loc) in records.items():
            src=source[sid]
            row=table.get(sid)
            fresh=valid(row,src)
            q=e(json.dumps({k:src[k] for k in ['age','rule','conditional']}))
            label=t('中文翻译更新中','中文翻譯更新中')
            descpart=''
            if fresh:
                summary,inc,exc=map(e,row[script])
                label=t('已通过临床审核','已通過臨床審核') if status(row,script) else t('中文初译 · 待临床审核','中文初譯 · 待臨床審核')
                low,high=src['age']
                age=t('年龄','年齡')+' '+(str(low)+'–'+str(high) if low!=None and high!=None else '≥ '+str(low) if low!=None else '≤ '+str(high))
                if src['conditional']:age=t('18岁及以上，12至17岁须经安全审查委员会批准','18歲或以上，12至17歲須經安全審查委員會批准')
                if low==high==None:age=''
                descpart=f"""<h3>{summary}</h3><details><summary>{t('查看主要入选和排除条件','查看主要入選和排除條件')}</summary>
                <h4>{t('主要入选条件','主要入選條件')}</h4><p>{inc}。{age}</p>
                <h4>{t('可能排除的情况','可能排除的情況')}</h4><p>{exc}。</p>
                <p>{t('这里只列出部分条件，请与研究团队核对完整标准和例外情况。','這裡只列出部分條件，請與研究團隊核對完整標準和例外情況。')}</p>
                <details><summary>{t('对照英文摘要','對照英文摘要')}</summary><div lang="en">{''.join('<p>'+e(x)+'</p>' for x in src['en'])}</div></details></details>"""
            cards+=f"""<li data-quiz="{q}" data-area="{' '.join(loc)}"><small class="reason" hidden></small><small>{label}</small>{descpart}<a lang="en" href="/trial.html?id={sid}">{e(name)} <span>→</span></a><small>{sid} · {' · '.join(loc)}</small></li>"""
        checks=''.join(f'<label><input type="checkbox"><span>{item[trad]}<small lang="en">{item[2]}</small></span></label>' for item in questions)
        names=dict(zip(['NSW','VIC','QLD','WA','SA','TAS','ACT','NT'],t('新南威尔士州 维多利亚州 昆士兰州 西澳大利亚州 南澳大利亚州 塔斯马尼亚州 首都领地 北领地','新南威爾士州 維多利亞州 昆士蘭州 西澳洲 南澳洲 塔斯曼尼亞州 首都領地 北領地').split()))
        options=''.join(f'<option value="{k}">{k} · {names[k]}</option>' for k,v in states.items())
        body=f"""<!doctype html><html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
<title>{title}</title><meta name="description" content="{desc}"><link rel="canonical" href="{base+path}">
<link rel="alternate" hreflang="zh-Hans" href="{base}/zh/"><link rel="alternate" hreflang="zh-Hant" href="{base}/zh-hant/">
<link rel="icon" href="/favicon.svg"><link rel="icon" href="/favicon.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><script type="application/ld+json">{schema}</script>
<style>
*{{box-sizing:border-box}}body{{background:#fffaf6;color:#361d33;margin:0;font:17px/1.6 system-ui,"PingFang SC","Microsoft YaHei",sans-serif}}
a{{color:#8a234e;text-decoration:none}}a:hover{{text-decoration:underline}}header,main{{width:min(92%,900px);margin:auto}}header,nav,.fields{{display:flex;align-items:center;gap:16px;flex-wrap:wrap}}header{{justify-content:space-between;padding:14px 0}}header a,nav a{{display:inline-flex;align-items:center;min-height:44px}}header strong{{font:700 34px Georgia;color:#361d33}}
header [aria-current]{{border-bottom:3px solid #a51f50}}section,.intro{{border:1px solid #f1dedf;border-radius:22px;background:white;margin-bottom:20px;padding:clamp(18px,4vw,34px)}}.intro{{background:linear-gradient(120deg,#ffe4d5,#f9e4ed)}}h1,h2,p{{margin:0 0 12px}}h1{{font-size:clamp(26px,5vw,44px);line-height:1.3}}h2{{font-size:23px}}nav a,button{{background:#411e39;color:white;border:0;border-radius:24px;padding:10px 18px;font:600 16px system-ui;cursor:pointer}}nav a+a{{background:white;color:#7b2146}}
select,input[type=search]{{width:100%;padding:12px;border-radius:12px;background:white;border:1px solid #b694a1;color:inherit;font:inherit}}.fields label{{flex:1 1 240px;font-weight:600}}ul{{list-style:none;padding:0;margin:0 0 14px}}li,#ask label{{border-top:1px solid #f0e2e6;padding:14px 0}}li a{{display:flex;justify-content:space-between;gap:12px;font-weight:600;overflow-wrap:anywhere}}small,output{{display:block;color:#6c5364;font-size:15px}}output{{padding:14px 0}}#ask label{{display:flex;gap:12px;cursor:pointer}}input[type=checkbox]{{width:20px;height:20px;accent-color:#a51f50;flex:none}}button:disabled{{opacity:.5;cursor:default}}#support a{{display:block;padding:10px 0}}[hidden]{{display:none!important}}@media(max-width:500px){{header,nav{{gap:9px}}header{{font-size:14px}}nav a{{padding:10px 12px;font-size:15px}}}}
@media print{{header,.intro,#search,#support,button,input,#ask label:not(:has(:checked)),#ask p{{display:none!important}}#ask{{border:0}}#ask:before{{content:'Eva Health · Questions for my doctor'}}}}

#quizbox button{{margin:4px 6px 4px 0}}#quizbox input{{padding:12px;font:inherit;width:105px;border-radius:12px;margin-right:8px}}progress{{width:100%;accent-color:#952448;margin-top:14px}}
li h3,li h4{{margin:8px 0;line-height:1.45}}li{{overflow-wrap:anywhere}}li a{{font-size:15px;margin:12px 0 4px}}details{{background:#fff4ef;padding:12px;border-radius:12px}}summary{{cursor:pointer;color:#872048;font-weight:600}}.reason{{color:#116043;font-weight:600}}#ranked{{padding:14px;background:#f8edf2;border-radius:16px}}#ranked button{{margin-top:8px}}
</style></head><body><header><a href="/"><strong>eva</strong></a><a href="/zh/" lang="zh-Hans" {'aria-current="page"' if not trad else ''}>简体中文</a><a href="/zh-hant/" lang="zh-Hant" {'aria-current="page"' if trad else ''}>繁體中文</a><a href="/" lang="en">English</a></header><main>
<div class="intro"><h1>{heading}</h1><p>{desc}</p><nav><button id="guided">{t('引导找试验','引導找試驗')}</button><a href="#search">{t('查找试验','尋找試驗')} ↓</a><a href="#ask">{t('准备看诊问题','準備看診問題')}</a><a href="#support">{t('中文支持','中文支援')}</a></nav><div id="quizbox"></div></div>
<section id="search"><h2>{t('按地区查找研究','按地區尋找研究')}</h2>
<p>{t('中文摘要尚未全部通过临床审核，不能用于判断参加资格。列出某个地区并不代表当地医院还有名额，请向研究团队确认。','中文摘要尚未全部通過臨床審核，不能用於判斷參加資格。列出某個地區並不代表當地醫院還有名額，請向研究團隊確認。')}</p>
<div class="fields"><label>{t('州或领地','州或領地')}<select id="region"><option value="">{t('全澳大利亚','全澳洲')}</option>{options}</select></label><label>{t('中英文关键词或研究编号','中英文關鍵字或研究編號')}<input type="search" id="term" placeholder="HER2, BRCA, NCT…"></label></div>
<div id="ranked" tabindex="-1" hidden>{t('优先显示本地及已知条件相符的研究。未注明的条件仍需核实，所有研究均保留。','優先顯示本地及已知條件相符的研究。未註明的條件仍需核實，所有研究均保留。')}<br><button id="resetQuiz">{t('清除答案','清除答案')}</button></div><output aria-live="polite"></output><ul id="results">{cards}</ul>
<button hidden id="more">{t('显示更多','顯示更多')}</button> <button hidden id="clear">{t('查看全部研究','查看全部研究')}</button>
<p><small>ClinicalTrials.gov · {stamp}　ANZCTR · {anz['asOf']}　<a href="/sources/">{t('数据来源（英文）','資料來源（英文）')}</a></small></p></section>
<section id="ask"><h2>{t('看诊问题清单','看診問題清單')}</h2><p>{t('勾选问题，打印或保存为 PDF，带去看医生。','勾選問題，列印或儲存為 PDF，帶去看醫生。')}</p>{checks}<button id="print" disabled>{t('打印所选问题','列印所選問題')} · PDF</button></section>
<section id="support"><h2>{t('中文支持服务','中文支援服務')}</h2><a href="https://www.cancarecentre.org.au/en/service/chatswood/">Chatswood · {t('悉尼粤语互助小组','悉尼粵語互助小組')} ↗</a><a href="https://cccis.org.au/cancer-support-groups-2/">Victoria · {t('维州普通话及粤语互助小组','維州普通話及粵語互助小組')} ↗</a></section></main>
<script>
const get=id=>document.getElementById(id),region=get('region'),term=get('term'),items=[...document.querySelectorAll('li')]
let limit=6
function draw(){{
 let n=0
 for(const row of items){{
 const match=(!region.value||row.dataset.area.split(' ').includes(region.value))&&row.textContent.toLowerCase().includes(term.value.trim().toLowerCase())
 row.hidden=!match||++n>limit
 }}
 document.querySelector('output').textContent=n?'共 '+n+' {t('项研究','項研究')}':'{t('没有找到相关研究。请尝试其他关键词或查看全澳研究。','找不到相關研究。請嘗試其他關鍵字或查看全澳研究。')}'
 get('more').hidden=n<=limit
 get('clear').hidden=!region.value&&!term.value
}}
region.onchange=term.oninput=()=>{{limit=6;draw()}}
get('clear').onclick=()=>{{region.value=term.value='';limit=6;draw();region.focus()}}
get('more').onclick=()=>{{limit+=6;draw()}}
get('ask').onchange=()=>{{get('print').disabled=!document.querySelector('#ask input:checked')}}
get('print').onclick=()=>window.print()
draw()
</script><script src="/quiz-zh.js"></script></body></html>"""
        write(path+'index.html',body)
