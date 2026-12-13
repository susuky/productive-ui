"""以 Python 標準函式庫比對 Chrome 下載內容及畫面文字。"""
from pathlib import Path
import csv, json, re,sys
root=Path(__file__).parent
def read(p):return json.loads(p.read_text())
people={'p1':'Priya Shah','p2':'Tom Bennett','p3':'Marta Silva','p4':'Elliot Green'}
def clock(s):
 h,m=map(int,s.split(':'))
 return f"{h%12 or 12}:{m:02d} {'PM' if h>=12 else 'AM'}"
def expected(rows):
 yield ['Date','Start','End','Session','Workbench','Volunteers','Notes','Overlaps']
 for s in sorted(rows,key=lambda x:x['start']):
  busy=[people[v]+' / '+t['title'] for v in s['volunteers'] for t in rows if s!=t and v in t['volunteers'] and max(s['start'],t['start'])<min(s['end'],t['end'])]
  yield ['2026-12-05',s['start'],s['end'],s['title'],s['station'],'; '.join(people[i] for i in s['volunteers']),s['notes'],'; '.join(busy)]
def compare(p):
 j=read(p.with_suffix('.json'))
 fields=list(expected(j['sessions']))
 actual=list(csv.reader(p.open(encoding='utf-8-sig',newline=''),strict=True))
 issues=[]
 if len(actual)!=len(fields):issues.append(['行數',len(actual),len(fields)])
 for i,(a,b) in enumerate(zip(actual,fields)):
  if len(a)!=len(b):issues.append(['欄數',i,len(a),len(b)])
  for k,(x,y) in enumerate(zip(a,b)):
   if x!=y:issues.append([i,fields[0][k],x,y])
 ui=p.with_suffix('.txt')
 ui_issues=[];checked=0
 if ui.exists():
  blocks=ui.read_text().split('    - article:')[1:]
  if len(blocks)!=len(j['sessions']):ui_issues.append(['活動數',len(blocks)])
  for s,block in zip(sorted(j['sessions'],key=lambda x:x['start']),blocks):
   attrs=[s['title'],clock(s['start']),clock(s['end']),s['station']]
   if 'button "Edit notes for ' in block:attrs.append(' '.join(s['notes'].split()))
   for attr in attrs:
    checked+=1
    if attr not in block:ui_issues.append([s['id'],attr])
   checked+=1
   who=re.search('(?:- text: |": )((?:(?:Priya Shah|Tom Bennett|Marta Silva|Elliot Green) ?)+)',block)
   if not who or who[1].strip()!=' '.join(people[x] for x in s['volunteers']):ui_issues.append([s['id'],'volunteers',who[1] if who else ''])
 return {'file':str(p.relative_to(root)),'cells':sum(map(len,actual)),'csv_diffs':issues,'ui_checked':checked,'ui_diffs':ui_issues}
batches=[compare(p) for p in sorted(root.glob('[0-9][0-9]-*/*.csv'))]
summary={'csv_count':len(batches),'cells':sum(b['cells'] for b in batches),'ui_checked':sum(b['ui_checked'] for b in batches),'csv_diffs':sum(len(b['csv_diffs']) for b in batches),'ui_diffs':sum(len(b['ui_diffs']) for b in batches),'same_initial':read(root/'03-format/baseline.json')==read(root/'03-format/candidate.json')}
print(summary);print([x for x in batches if x['csv_diffs'] or x['ui_diffs']][:5])
(root/sys.argv[1]).write_text(json.dumps({'summary':summary,'files':batches},ensure_ascii=False,indent=2)+'\n')
