"""Generate server-readable tool pages from the same content and data as English."""
import re,json,html
from datetime import datetime
from pathlib import Path
from html.parser import HTMLParser
from cn_content import load,sources,valid
langs=['zh-Hans','zh-Hant']
roots=['/zh','/zh-hant']
ordered=['breast-screening','pathology-report','appointment-questions','care-finder','travel-costs','trial-access','breast-cancer-statistics']
def js(s,d,i):
 def z(a,b):return [a,b][i]
 for key in ('Travel and parking','Accommodation','Enter a nightly cost, including 0 for a free stay.','Enter the number of nights away.','Check your entries. Use whole visits and nights, and costs to two decimal places.','Choose a question to start.','Back to HER2 ↑','Next · ','Choose two different groups.','No title or ID matches. Try a shorter term or clear the search.','Under 40? Speak with your GP about your individual needs. Routine BreastScreen appointments start at 40.','New cases per 100,000 Australian women','Age in years','Age group','Choose a bar to compare ages. Source · AIHW, Cancer data in Australia. Population rates can’t predict individual risk.','Studies can appear in several states. Listings don’t confirm local openings.','Breast cancer by age','Trial access by state','Open service finder ↗','1 confirmed private site · No public site confirmed by Eva yet.','0 confirmed sites for this search.','Search by location in this national directory.','Unverified summary','Original reply not checked.','Original thread unavailable.','No reviews on Eva','No matches in this directory. Try clearing a filter or ','search Healthdirect ↗','Reviews &amp; mentions'):
  s=s.replace(key,d[key])
 for a,b in [
 ("selected.length+(selected.length===1?' question':' questions')+' selected'",z("'已选 '+selected.length+' 个问题'","'已選 '+selected.length+' 個問題'")),
 ("'Result '+(i+1)+' of '+sections.length","'第 '+(i+1)+' / '+sections.length+' 項'".replace('項',z('项','項'))),
 ("' cases per 100,000 at '","' 例／10万人 · '".replace('万',z('万','萬'))),("' versus '","' 岁，对比 '".replace('岁，对','歲，對') if i else "' 岁，对比 '"),("' at '","' 例／10"+z('万','萬')+"人 · '"),("'. Absolute difference: '","' "+z('岁，绝对差值','歲，絕對差值')+" '"),("' per 100,000.'","' 例／10"+z('万','萬')+"人。'"),("' cases'","' 病例'"),(" distinct studies listed below.",z(" 项研究"," 項研究")),(' distinct studies · ',z(' 项研究 · ',' 項研究 · ')),('Ages ',z('年龄 ','年齡 ')),(" projected'"," "+z('预测','預測')+"'"),(" observed'"," "+z('实际','實際')+"'"),(" recorded'"," "+z('实际','實際')+"'"),(' cases in this age group.',z(' 例（该年龄组）',' 例（該年齡組）')),(' per 100,000"',z(' 例／10万人"',' 例／10萬人"'))]:
  s=s.replace(a,b)
 if 'totalcare' in s:
  pairs=re.findall(r"'([^']+)':\[?'([^']+)'",s.split('const safe')[0])
  labels={k:d[k] for k,v in pairs};labels['MRI-guided breast biopsy']=d['MRI-guided breast biopsy']
  for k,v in pairs:s=s.replace(v,d[v])
  s=s.replace('const health=', 'const zh='+json.dumps(labels,ensure_ascii=False)+';const health=').replace('new Option(name,name)','new Option(zh[name]||name,name)').replace("safe(k)","safe(zh[k]||k)").replace("(title[job]||job+'s')","zh[job]").replace('g.label=label','g.label='+json.dumps({k:d[k] for k in ['Specialists','Tests','Care and support']},ensure_ascii=False)+'[label]')
  s=s.replace("found.length+' specialist'+(found.length===1?'':'s')","found.length+' 位"+z('专科医生','專科醫生')+"'").replace(" verified across two sources",z(" 位经两个来源核实"," 位經兩個來源核實"))
  for k in ['Specialist','Listing','Sources']:s=s.replace('>'+k+'<','>'+d[k]+'<')
  s=s.replace("?'✓ Verified':'Unverified'","?'✓ "+d['Verified']+"':'"+d['Unverified']+"'").replace('Show more ',z('查看更多 ','查看更多 ')).replace(' left)',z(' 位待显示)',' 位待顯示)')).replace(' reviews on Doctify',z(' 条 Doctify 评价',' 則 Doctify 評價')).replace('v=>v.toLowerCase()',"""v=>Object.entries(zh).reduce((text,[en,cn])=>text.replaceAll(cn,en),v).replace(/活检|活檢/g,'biopsy').toLowerCase()""")
 return s
def publish(root,pages,base,write):
 data=load('translations/tool-copy')
 ui=load('translations/ui')
 briefs=load('translations/briefs')
 current=dict(sources())
 for i,prefix in enumerate(roots):
  lang=langs[i]
  d={k:v[i] for k,v in {**ui,**data}.items()}
  def tx(x):
   x=' '.join(x.split())
   # Snapshot counts change independently of the translation dictionary.
   m=re.fullmatch(r'(\d+) studies list an Australian state or territory\. ‘State only’ means Eva has no linked hospital for that study in that region\. Ask the study team about places before travelling\.',x)
   if m:
    n=m[1]
    return [f'{n}项研究列有澳大利亚州或领地。仅列地区表示 Eva 未能关联该地区的医院。出发前请向研究团队确认名额。',f'{n}項研究列有澳大利亞州或領地。僅列地區表示 Eva 未能關聯該地區的醫院。出發前請向研究團隊確認名額。'][i]
   if x in d:return d[x]
   m=re.fullmatch(r'\((\d{4})-(\d{2})-(\d{2}), (\d+) studies\) and',x)
   if m:
    y,mo,day,n=m.groups()
    return ['（'+y+'年'+str(int(mo))+'月'+str(int(day))+'日，'+n+' 项研究）及','（'+y+'年'+str(int(mo))+'月'+str(int(day))+'日，'+n+' 項研究）及'][i]
   m=re.fullmatch(r'\((\d{4})-(\d{2})-(\d{2}), (\d+) additional studies after matching registrations\)\.',x)
   if m:
    y,mo,day,n=m.groups()
    return ['（'+y+'年'+str(int(mo))+'月'+str(int(day))+'日，匹配注册记录后另有 '+n+' 项研究）。','（'+y+'年'+str(int(mo))+'月'+str(int(day))+'日，配對註冊紀錄後另有 '+n+' 項研究）。'][i]
   if re.fullmatch(r'\d{1,2} [A-Za-z]+ \d{4}',x):
    try:
     day=datetime.strptime(x,'%d %B %Y')
     return f'{day.year}年{day.month}月{day.day}日'
    except ValueError:pass
   m=re.search(r'\b(?:ACTRN|NCT)\d+',x)
   if m:
    key=m[0];row=briefs.get(key)
    if key in current and valid(row,current[key]):
     return row[['hans','hant'][i]][0]+' · '+key+(' · '+['仅列地区','僅列地區'][i] if 'State only' in x else '')
   m=re.fullmatch(r'(.*?) (\(\d+\))',x)
   if m:return d.get(m[1],m[1])+' '+m[2]
   m=re.fullmatch('Browse (.*) trials by hospital →',x)
   if m:return ['按医院查看','按醫院查看'][i]+' '+m[1]+' '+['试验','試驗'][i]+' →'
   return x
  for name in ['care.js','planner.js','pathology.js','explore.js']:
   write(prefix+'/tools/'+name,js((root/name).read_text(),d,i))
  hub=prefix+'/tools/'
  cards=[]
  for slug in ordered+['']:
   orig='/tools/'+slug+'/' if slug else '/explore/'
   path=hub+(slug+'/' if slug else '')
   source=root/(orig[1:]+'index.html')
   en=source.read_text()
   alt=''.join(f'<link rel="alternate" hreflang="{code}" href="{base}{u}">' for code,u in [('en-AU',orig),*zip(langs,[p+path[len(prefix):] for p in roots]),('x-default',orig)])
   if not i:
    en=en.replace('</head>',alt+'</head>',1).replace('</main>','<nav aria-label="Chinese tools"><a lang="zh-Hans" href="/zh'+path[len(prefix):]+'">简体中文</a><a lang="zh-Hant" href="/zh-hant'+path[len(prefix):]+'">繁體中文</a></nav></main>',1)
    source.write_text(en)
   name=tx(re.search('<h1[^>]*>(.*?)</h1>',en,re.S)[1]) if slug else d['Australian breast cancer tools']
   if slug:cards.append(f'<article><a href="{path}">{name} →</a></article>')
   desc=[f'{name}。澳大利亚乳腺癌患者和家人可使用 Eva 中文工具，了解相关服务并准备就诊。',f'{name}。澳洲乳癌患者及家人可使用 Eva 中文工具，了解相關服務並準備就診。'][i]
   if slug:
    intro=next((tx(v) for v in re.findall(r'<p[^>]*>([^<>]+)</p>',en) if re.search('[一-鿿]',tx(v)) and len(tx(v))>=12),None)
    if intro:desc=name+'。'+intro[:145]
   title=name+' | Eva Health'
   pages[path]=title
   class Render(HTMLParser):
    def __init__(self):
     super().__init__();self.parts=[];self.mode=''
    def handle_starttag(self,t,attrs):
     tag=self.get_starttag_text()
     if t in ('script','style','title'):self.mode=t
     if t=='script' and dict(attrs).get('type')=='application/ld+json':self.mode='schema'
     if t=='html':tag=f'<html lang="{lang}">'
     if t=='link' and dict(attrs).get('rel')=='canonical':tag=f'<link rel="canonical" href="{base+path}">'
     if t=='meta':
      val={'description':desc,'og:description':desc,'og:title':title,'og:url':base+path}.get(dict(attrs).get('property') or dict(attrs).get('name'))
      if val:tag=re.sub('content="[^"]*"','content="'+html.escape(val)+'"',tag)
     if t=='p' and dict(attrs).get('class')=='nswLanguage':tag='<p class="nswLanguage">'
     if t=='a':
      if dict(attrs).get('class')=='nswHelp':tag=tag.replace('https://www.breastscreen.nsw.gov.au/community-support/multicultural-women','https://www.breastscreen.nsw.gov.au/chinese-'+['simplified','traditional'][i]+'/')
      tag=re.sub(r'href="([a-z]+\.csv)"',lambda m:'href="'+orig+m[1]+'"',tag)
      tag=tag.replace('href="/tools/','href="'+hub).replace('href="/explore/','href="'+hub)
     if t=='script':
      tag=re.sub(r'src="(?:../../|/)(care|planner|pathology|explore)\.js','src="'+hub+r'\1.js',tag)
     if t=='option' and slug=='care-finder' and not attrs:tag='<option>'
     tag=tag.replace('Name, suburb or test',['姓名、地区或检查','姓名、地區或檢查'][i]).replace('Try surgery or HER2',['例如手术或 HER2','例如手術或 HER2'][i])
     self.parts.append(tag)
    def handle_endtag(self,t):
     if t in ('title','script','style'):self.mode=''
     self.parts.append('</'+t+'>')
    def handle_data(self,x):
     if self.mode=='schema':
      g=json.loads(x);g.update(url=base+path,name=name,description=desc,inLanguage=lang)
      if 'mainEntity' in g:g['mainEntity']['name']=name
      x=json.dumps(g,ensure_ascii=False).replace('<',r'\u003c')
     elif self.mode=='title':x=title
     elif self.mode=='script':x=js(x,d,i)
     elif not self.mode and x.strip():
      x=html.escape(x.replace(x.strip(),tx(x)),quote=False)
     self.parts.append(x)
    def handle_decl(self,x):self.parts.append('<!'+x+'>')
   r=Render()
   en=re.sub('<nav aria-label="Chinese tools">.*?</nav>','',en)
   if slug=='care-finder':en=re.sub('<option>(Public|Private|Verified|Unverified)</option>',r'<option value="\1">\1</option>',en)
   if not slug:en=re.sub('<main>.*?</main>','<main><h1>'+name+'</h1><div class="grid">'+''.join(cards)+'</div></main>',en,flags=re.S)
   r.feed(en);r.close()
   page=''.join(r.parts).replace(path+'sites.csv',orig+'sites.csv').replace(path+'incidence.csv',orig+'incidence.csv')
   page=page.replace('</head>','<style>html[lang^=zh] main{line-height:1.7;overflow-wrap:anywhere}html[lang^=zh] main :is(h1,h2,h3){letter-spacing:0;line-height:1.35}html[lang^=zh] main h1{font-size:clamp(29px,4vw,48px)}.zhTools{font:500 15px/1.55 system-ui;color:#70445a;margin:0 0 14px}.zhTools a{display:inline-block;padding:8px 0;margin-right:18px}@media print{.zhTools a{display:none}}</style></head>',1)
   page=page.replace('<main>','<main><div class="zhTools"><a href="'+hub+'">'+d['Patient tools']+'</a><a href="'+orig+'?lang=en">'+d['English version']+'</a><div>'+d['Translation pending clinical review']+'</div></div>',1)
   write(path+'index.html',page)
