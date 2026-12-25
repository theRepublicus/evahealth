"""Second pass on private drafts. Preserve drug spellings and quantities in flagged lines."""
from pathlib import Path
import re,sys,json
from opencc import OpenCC
import ctranslate2 as ct,sentencepiece as sp
model=Path(sys.argv[1])
token=sp.SentencePieceProcessor(model_file=str(model/'sentencepiece.model'))
translator=ct.Translator(str(model/'model'),device='cpu',compute_type='int8',intra_threads=4)
cc=OpenCC('s2t')
drug=r'(?i:\b(?:[a-z]{3,}(?:mab|nib|lib|sertib|lisib|tecan|rubicin|taxel|olimus|trant|parib|platin|zole|phamide|tansine|estrant)|pumitamig|sapu003|rezatapopt|seviteronel|sofe-m|kesonotide|psilocybin|lidocaine|dexamethasone)\b)'
pat=re.compile(r'('+drug+r'|(?:[<>≤≥=±×]+\s*)?[A-Za-z0-9./+-]*\d[A-Za-z0-9./%+-]*|\b[A-Z]{2,}(?:-[A-Z]+)*\b|[≤≥<>±×]+)')
def clean(z):return z.replace('▁',' ').replace('⁇','').strip()
def issue(en,zh):
 return sorted(re.findall(r'\d+',en))!=sorted(re.findall(r'\d+',zh)) or re.search(r'(.{1,18})\1{4,}',zh) or not zh or any(x not in zh for x in re.findall(drug,en)) or '⁇' in zh
def translate(pieces):
 fragments=list(dict.fromkeys(x.strip() for x in pieces if re.search('[a-zA-Z]',x)))
 if not fragments:return {}
 out=translator.translate_batch([token.encode(x,out_type=str) for x in fragments],max_batch_size=36,beam_size=3,max_decoding_length=155,no_repeat_ngram_size=4)
 return {x:clean(token.decode(y.hypotheses[0])) for x,y in zip(fragments,out)}
for f in Path(sys.argv[2]).glob('*[0-9].json'):
 d=json.loads(f.read_text())
 parts={i:pat.split(l[1]) for i,l in enumerate(d['lines']) if issue(l[1],l[2])}
 mt=translate([p for a in parts.values() for p in a[::2]])
 for i,l in enumerate(d['lines']):
  z=clean(l[2])
  if i in parts:
   z=' '.join((mt.get(p.strip()) or p.strip()) if j%2==0 else p for j,p in enumerate(parts[i]) if p.strip())
  l[2]=z;l[3]=cc.convert(z)
  if len(l)==4:l.append([])
  if i in parts:l[4].append('Check segment order')
  if issue(l[1],z):l[4].append('Check numbers or terminology')
  if re.search(r'\b(?:unless|except|not|negative|without|no)\b',l[1],re.I):l[4].append('Check negation')
  if re.search('[≤≥<>]',l[1]):l[4].append('Check threshold')
 f.write_text(json.dumps(d,ensure_ascii=False))
