import json,re
from pathlib import Path
def read(f):return json.loads(f.read_text())
def save(f,j):f.write_text(json.dumps(j,ensure_ascii=False,indent=2)+'\n')
ref=read(Path('../../judging/reference.json'))['edited']
for f in sorted([*Path("core").glob("*/*/W10-A4.txt"),*Path("corrections").glob("*/*/*/W10-A4.txt")]):
 d=f.parent
 source=Path(read(d/"W08-handoff-fields.json")["file"])
 card=read(source)
 txt=f.read_text()
 pages=['\n'.join(' '.join(t.split()) for t in s.splitlines() if t.strip()) for s in txt.split('\f') if s.strip()]
 yarnLines=[]
 seq=[]
 for i,page in enumerate(pages):
  for line in page.splitlines():
   code=re.search(r'\b(C01|I07|T11|R03)\b',line)
   if not code:continue
   yarnLines.append({'page':i+1,'text':line})
   if re.search(r'\d+[–-]\d+',line):seq.append((i+1,line,code.group()))
 data={'paper':str(f.with_suffix('.pdf')),'file':str(source),'pages':pages,'yarnLines':yarnLines,'lines':[],'expectedInFixedOrder':ref['card']==card}
 n=0
 for i,x in enumerate(card['stripes']*(card['repeat'] if d.parent.name=='Z11' else 1)):
  code=x['yarn']
  cnt=x['ends']
  exp=f'{n+1}–{n+cnt}'
  n+=cnt
  p,line,actual=seq[i] if i<len(seq) else (None,'','')
  data['lines'].append({'position':i+1,'expected':[code,cnt,exp],'page':p,'actual':line,'matches':code==actual and exp in line and bool(re.search(r'\b'+str(cnt)+r'\b',line))})
 data['observedByCode']={code:[x['text'] for x in yarnLines if code in x['text'] and re.search(r'\d+\.\d\d',x['text'])] for code in ['C01','I07','T11','R03']}
 save(d/'W10-A4-reading.json',data)
 print(d,len(pages),len(seq),sum(x['matches'] for x in data['lines']),data['expectedInFixedOrder'])

