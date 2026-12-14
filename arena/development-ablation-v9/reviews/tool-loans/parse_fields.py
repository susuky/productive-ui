from pathlib import Path
from collections import Counter
from datetime import datetime, timezone
import csv,json,re,copy
p=Path('review')
def read(f):
 return json.loads((p/f).read_text())
def save(f,d):
 (p/f).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def stamp():
 return datetime.now(timezone.utc).isoformat()
def getevents(folder):
 return [json.loads(s) for s in (p/folder/'events.ndjson').read_text().splitlines()]
actions=['press','text entry','touch','swipe','choose file']
def measure(e):
 counts={k:sum(x['type']==k for x in e) for k in actions}
 return {'total':sum(counts.values()),'byKind':counts}
sample=read('../sample.json')
h_ref=read('../judging/expected-H.json')
today='2026-12-14'
due='2026-12-21'
note='Bench repair, "blue"\nAprès la classe.'
old='研習，借出\nÉté'
aliases=['G26','G83']
def item(n):
 return 'T-%03d'%n
def member(n):
 return 'M-%03d'%n
def expected(case):
 data=copy.deepcopy(sample)
 def lend(n,who,what,notes,already):
  loan={'id':'L-%03d'%n,'memberId':member(who),'borrowedOn':today,'dueOn':due,'note':notes,'items':[{'assetId':item(asset),'returnedOn':today if asset in already else None} for asset in what]}
  data['loans'].insert(0,loan)
  data['history'].append({'type':'checkout','loanId':loan['id']})
  for a in already:data['history'].append({'type':'return','loanId':loan['id'],'assetId':item(a)})
 if case=='intact':return data
 if case.startswith('legacy'):lend(9,3,[4],old,[4] if case=='legacy-return' else [])
 elif case=='revision':lend(9,7,[2,9],'',[])
 else:
  returns={'S3':[],'partial':[2],'H':[3],'complete':[2,3],'next':[2,3],'continue':[3,2],'visual':[2]}[case]
  lend(9,1,[2,3],'Bench repair' if case=='visual' else note,returns)
  if case=='next':lend(10,8,[3],'',[])
 return data
def inspect(filename,case):
 data=read(filename);want=expected(case);errors=[]
 def match(a,b,key):
  if isinstance(a,dict) and isinstance(b,dict):
   for k in sorted(set(a)|set(b)):
    if k not in a or k not in b:errors.append({'path':key+'.'+k,'actual':a.get(k),'expected':b.get(k),'missing':True})
    else:match(a[k],b[k],key+'.'+k)
  elif isinstance(a,list) and isinstance(b,list):
   if len(a)!=len(b):errors.append({'path':key+'.length','actual':len(a),'expected':len(b)})
   for i,(u,v) in enumerate(zip(a,b)):match(u,v,key+'['+str(i)+']')
  elif a!=b:errors.append({'path':key,'actual':a,'expected':b})
 match(data,want,'workspace')
 allitems=[it for loan in data['loans'] for it in loan['items']];out=[it['assetId'] for it in allitems if it['returnedOn'] is None]
 available=[a['id'] for a in data['assets'] if a['id'] not in out]
 s0={l['id']:l for l in sample['loans']}
 fields=['id','memberId','borrowedOn','dueOn','note','items']
 baseline={loan['id']:{key:loan[key]==s0[loan['id']][key] for key in fields} for loan in data['loans'] if loan['id'] in s0}
 return {'file':filename,'comparedWith':case,'asOf':data['asOf'],'members':len(data['members']),'assets':len(data['assets']),'loans':len(data['loans']),'items':len(allitems),'outstanding':len(out),'available':len(available),'outIds':out,'availableIds':available,'duplicateOutstanding':[k for k,v in Counter(out).items() if v>1],'originalLoansByField':baseline,'membersByIdAndName':data['members']==sample['members'],'assetsByIdAndName':data['assets']==sample['assets'],'addedLoans':[l for l in data['loans'] if l['id'] not in s0],'history':data['history'],'differences':errors}
def inspectCSV(filename):
 with (p/filename).open('r',newline='',encoding='utf-8-sig') as f:
  rows=list(csv.DictReader(f))
 want=expected('H')
 members={m['id']:m['name'] for m in sample['members']}
 assets={t['id']:t['name'] for t in sample['assets']}
 projected=[]
 for l in want['loans']:
  for t in l['items']:
   projected.append({'Loan ID':l['id'],'Member ID':l['memberId'],'Member':members[l['memberId']],'Asset tag':t['assetId'],'Tool':assets[t['assetId']],'Borrowed':l['borrowedOn'],'Due':l['dueOn'],'Status':'Returned' if t['returnedOn'] else 'On loan','Returned':t['returnedOn'] or '','Note':l['note']})
 results=[];differences=[]
 for i,r in enumerate(rows):
  b=projected[i] if i<len(projected) else {}
  compare={k:r.get(k)==b.get(k) for k in sorted(set(r)|set(b))}
  results.append({'record':i+1,'fields':r,'matches':compare})
  if not all(compare.values()):differences.append({'record':i+1,'actual':r,'expected':b})
 if len(rows)!=13:differences.append({'rowCount':len(rows)})
 return {'file':filename,'rowCount':len(rows),'comparisons':len(rows)*10,'records':results,'differences':differences}
cases={
'TL01':{'intact':'intact'},'TL02':{'before':'legacy','return':'legacy-return','after':'legacy'},
'TL03':{'S3':'S3'},'TL04':{'revised':'revision'},'TL05':{'unavailable':'intact','empty':'intact','twice':'intact'},
'TL06':{'partial':'partial','reverted':'S3','partialAgain':'partial'},'TL07':{'undo':'S3','correct':'H'},
'TL08':{'H':'H'},'TL09':{},'TL10':{'undo':'S3','one':'partial','completed':'complete','next':'next','reopened':'next'},
'TL11':{'both':'S3','correct':'H'},'TL12':{'both':'S3','correct':'H'}}
def fields(a):
 checks={}
 for id,files in cases.items():
  folder='core/'+a+'/'+id
  exports=[inspect(folder+'/'+short+'-northbank.json',case) for short,case in files.items()]
  if id=='TL09':exports.append(inspectCSV(folder+'/H-loan-items.csv'))
  e=getevents(folder)
  observations=[x for x in e if x['type']=='observation']
  d={'actual':exports,'start':e[0]['at'],'end':e[-1]['at'],'actions':measure(e),'viewports':[dict(x['state']['viewport'],scene=x['name']) for x in observations],'observations':[x['screen'] for x in observations],'errors':[x for x in e if x['type'] in ('external blocked','pageerror')]}
  checks[id]=d
  print(a,id,measure(e)['total'],sum(len(x['differences']) for x in exports),d['errors'],{tuple(k.values())[:3] for k in d['viewports']})
  save(folder+'/field-review.json',d)
  for x in exports:
   if x['differences']:print(x['file'],x['differences'][:2])
 return checks
if __name__=='__main__':
 for a in aliases:
  fields(a)
  for w in [1440,390,320]:
   folder='visual/'+a+'-'+str(w);d=inspect(folder+'/editable-northbank.json','visual');save(folder+'/parsed.json',d);print(folder,d['differences'])
 d=inspect('core/G26/S3-rebuilt/S3-northbank.json','S3');save('core/G26/S3-rebuilt/parsed.json',d);print('restored S3',d['differences'])
 for a in aliases+['original']:
  folder='supplement/'+a;d=inspect(folder+'/restored-northbank.json','intact');save(folder+'/parsed.json',d);print(folder,d['differences'])

