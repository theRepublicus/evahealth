"""Prepare private line-aligned translations for clinical review. Never copy these into public pages."""
from pathlib import Path
import re,json,sys,hashlib,os
from anzctr import read,clean
from opencc import OpenCC
import sentencepiece as sp,ctranslate2 as ct
D=Path(sys.argv[1])
model=Path(sys.argv[2])
out=Path(sys.argv[3]);out.mkdir(exist_ok=True)
get=lambda f:json.loads(Path(f+'.json').read_text())
data={}
for s in get('au')['studies']:
 parts=re.split(r'(?im)^\s*(?:\*+\s*)?(?:key |main )?exclusion criteria\s*:?|Participants are excluded from the study if any of the following criteria apply:',s['criteria'],maxsplit=1)
 if len(parts)!=2:
  parts=re.split(r'(?i)exclusion criteria\s*:?',s['criteria'],maxsplit=1)
 assert len(parts)==2,s['id']
 data[s['id']]=[s['summary'],*parts]
anz={s['id']:s for s in get('anzctr')['studies']}
for k,(x,d) in {**read(D/'breast.xls'),**read(D/'coded.xls')}.items():
 sid='ACTRN'+str(x[1])
 if sid in anz:
  assert clean(x[4])==anz[sid]['title']
  data[sid]=[str(x[i] or '').strip() for i in (61,12,19)]
assert set(anz)<=data.keys()
(out/'sources.json').write_text(json.dumps(data,ensure_ascii=False))
token=sp.SentencePieceProcessor(model_file=str(model/'sentencepiece.model'))
translator=ct.Translator(str(model/'model'),device='cpu',compute_type='int8',intra_threads=4)
conv=OpenCC('s2t')
def split(text):
 for line in text.splitlines():
  line=line.strip()
  if not line:continue
  while len(token.encode(line))>125:
   i=len(line)*105//len(token.encode(line))
   cut=max(line.rfind(p,0,i) for p in ('. ', '; ', ', '))
   if cut<i//2:cut=line.rfind(' ',0,i)
   cut=cut+1 if cut>0 else i
   yield line[:cut].strip()
   line=line[cut:].strip()
  if line:yield line
for sid,texts in data.items():
 target=out/(sid+'.json')
 version=hashlib.sha256(json.dumps(texts).encode()).hexdigest()
 if target.exists() and json.loads(target.read_text())['version']==version:continue
 lines=[(key,l) for key,text in zip(['summary','inclusion','exclusion'],texts) for l in split(text)]
 res=translator.translate_batch([token.encode(l,out_type=str) for key,l in lines],beam_size=2,max_batch_size=32,max_decoding_length=220,repetition_penalty=1.1)
 rows=[]
 for (key,l),r in zip(lines,res):
  z=token.decode(r.hypotheses[0]).strip()
  rows.append([key,l,z,conv.convert(z)])
 target.write_text(json.dumps(dict(id=sid,version=version,review='unreviewed',lines=rows),ensure_ascii=False))
 print(sid,len(rows),flush=True)
