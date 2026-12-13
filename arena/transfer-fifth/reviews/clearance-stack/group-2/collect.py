from pathlib import Path
import sys,json,datetime,subprocess,csv,re
from decimal import Decimal
from itertools import product
root=Path(__file__).resolve().parent
judge=root.parent.parent/'judging'
seen=['Z18','Z33','Z22','Z21']
load=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
jtxt=lambda x:json.dumps(x,ensure_ascii=False,indent=2)
aliasRuns={}
original=load(judge/'clearance/assembly.json')
revised=load(judge/'clearance/assembly.json')
revised['dimensions'][3]['nominal']=190
def check_download(f,kind):
 o={'path':str(f.relative_to(root)), 'type':kind}
 if kind=='project':
  doc=load(f)
  o.update(versions=[v['name'] for v in doc['versions']],correctDrawing=doc['drawing']==revised,matchingVersions=[v['drawing'] for v in doc['versions']]==[original,revised])
  return o
 args=['python3','-B',str(judge/'verify.py'),'clearance',str(f) if kind=='json' else '-',str(f) if kind=='csv' else '-']
 out=subprocess.run(args,text=True,capture_output=True)
 o['verification']=[line.replace(str(root)+'/','') for line in out.stdout.splitlines() if 'SKIP' not in line];o['exit']=out.returncode
 if kind=='json':
  doc=load(f);o['parsed']=doc
 if kind=='csv':
  with f.open(encoding='utf-8-sig',newline='') as stream:o['parsed']=list(csv.DictReader(stream,strict=True))
 return o
def triple(v):
 nums=re.findall(r'[-+]?\d+\.\d+',v['reading'].replace('−','-'))[:3]
 return [nums[0],nums[1],nums[2]] if v['reading'].startswith('Nominal gap') else [nums[1],nums[0],nums[2]] if len(nums)==3 else None
def count(t,start,end):
 timeline=t['timeline']
 index=lambda x:next(i for i,e in enumerate(timeline) if e.get('label')==x)
 seg=timeline[index(start):index(end)]
 return {'tab':sum(e.get('n',0) for e in seg),'actions':sum(e['op'] not in ('snapshot','input-observed','Tab','chooser-shown') for e in seg)}
def gather(aliases=seen):
 allfiles=[]
 for a in aliases:
  parts={}
  for p in sorted(root.glob('*/'+a+'/*/trace.json')):
   t=load(p);category=p.parent.name
   if t.get('outcome')!='ran':print(a,category,p.relative_to(root),'interruption',t['failure']['failure'].splitlines()[0])
   parts.setdefault(category,[]).append((str(p.parent.relative_to(root)),t))
   for dl in t['downloads']:allfiles.append(check_download(p.parent/dl['path'],dl['kind']))
  aliasRuns[a]=parts
 return allfiles
def selected(a,k):
 return next((p,t) for p,t in aliasRuns[a][k] if t.get('outcome')=='ran')
def audit():
 reads=[]
 for a in seen:
  for k in aliasRuns[a]:
   p,t=selected(a,k)
   ss=t['states']
   assert not t['browserErrors']
   for label,item in ss.items():
    if label in ['C01-pilot','C01-contact','C02-assembly','C03-negative','C03-restored','C03-offset','C04-before','C04-narrowed','C05-mm','C05-micro','C06-original','C06-cancelled','C06-applied','C06-comparison','C06-undo','C06-redo','C06-revised-saved','C07-six','C07-back-to-five','C07-four','C07-undo','C08-intact','C08-corrected','C09-reopened','C11-received','C11-applied','C11-check-saved','C11-restored','named-compare','named-restored','named-undo-restore','contributor-applied','touch-undo','touch-redo','touch-saved']:
     reads.append({'alias':a,'trace':p+'/trace.json','state':label,'nominal_min_max_mm':triple(item),'viewport':item['viewport'],'pageWidth':item['pageWidth'],'scrollX':item['scroll'][0]})
    if label in ['C06-first-edit','C06-second-edit','C11-edit']:
     assert item['focus']['value']==('255' if label=='C11-edit' else '190'),(a,k,label,item['focus'])
   if 'handoff' in k:
    print(a,k,count(t,'C06-original','C06-comparison'),count(t,'C06-cancelled','C06-comparison'),count(t,'C11-received','C11-restored'))
    assert ss['C06-comparison']['comparison'].count('+0.065')==3 and 'w-32' in ss['C06-comparison']['comparison']
   if k=='1440-named':
    print('named pair',a,[e['observed'] for e in t['timeline'] if e['op']=='selected'],ss['named-compare']['comparison'].count('+0.065'))
   if k=='1440-validation':
    rows=[r['text'] for r in ss['C07-undo']['rows'] if any(x['id'] in r['text'] for x in original['dimensions'])]
    assert len(rows)==5 and all(x['id'] in r for r,x in zip(rows,original['dimensions']))
 groups={}
 for row in reads:groups.setdefault(row['state'],set()).add('/'.join(row['nominal_min_max_mm'] or ['?']))
 print(jtxt({k:sorted(v) for k,v in groups.items()}))
 return reads
if __name__=='__main__':
 files=gather()
 print(len(files),'downloads',[(f['path'],f.get('verification')) for f in files if f.get('exit',0)])
 reads=audit()
 (root/'download-review.json').write_text(jtxt(files))
 (root/'observations.json').write_text(jtxt(reads))

