from pathlib import Path
import csv,json,re
from collections import Counter
from datetime import datetime,timezone
read=lambda f:json.loads(Path(f).read_text())
def write(f,data): Path(f).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
src=read('../../original/sample.json')
expected=read('../../judging/expected-H.json')
aliases=['Y04','Y32','Y31','Y30']
today=src['asOf']
note=expected['newLoan']['note']
def loan(mid,items,note='',lid='L-009'):
 return dict(id=lid,memberId=mid,borrowedOn=today,dueOn='2026-12-21',note=note,items=[dict(assetId=t,returnedOn=r) for t,r in items])
t2,t3='T-002','T-003'
def two(r1=None,r2=None):return loan('M-001',[(t2,r1),(t3,r2)],note)
states={'s0':[], 'orig':[loan('M-003',[('T-004',None)],'研習，借出\nÉté')], 'prior-return':[loan('M-003',[('T-004',today)],'研習，借出\nÉté')], 's3':[two()], 'keys':[loan('M-007',[(t2,None),('T-009',None)])], 'partial':[two(today)], 'H':[{'id':'L-009',**expected['newLoan']}], 'both':[two(today,today)],'next':[loan('M-008',[(t3,None)],lid='L-010'),two(today,today)]}
plan={'TL01-S0':'s0','TL02-original':'orig','TL02-upgraded':'orig','TL02-returned':'prior-return','TL02-undo':'orig','TL03-S3':'s3','TL04-keyboard':'keys','TL05-unavailable':'s0','TL05-empty':'s0','TL05-duplicate':'s0','TL06-partial':'partial','TL06-undo':'s3','TL06-partial-again':'partial','TL07-reopened':'partial','TL07-undo':'s3','TL08-H':'H','TL10-undo':'s3','TL10-first':'partial','TL10-both':'both','TL10-next':'next','TL10-reopened':'next','TL10-received-next':'next','TL11-send':'s3','TL12-send':'s3','TL11-returned':'H','TL12-returned':'H'}
def compare(f):
 d=read(f);s=plan[f.stem];new=states[s]
 asid=lambda l:sorted(l,key=lambda z:z['id'])
 srcOK={k:asid(d[k])==asid(src[k]) for k in ['assets','members']}
 srcOK['asOf']=d['asOf']==today
 loans=d['loans'];originals=[l for l in loans if l['id'] in [j['id'] for j in src['loans']]]
 added=[l for l in loans if l not in originals]
 srcOK['allOriginalLoanFields']=asid(originals)==asid(src['loans'])
 srcOK['allNewLoanFields']=asid(added)==asid(new)
 items=[i for l in loans for i in l['items']]
 borrowed=[i['assetId'] for i in items if i['returnedOn'] is None]
 available=sorted([t['id'] for t in d['assets'] if t['id'] not in borrowed])
 srcOK['uniqueOpenCopies']=len(set(borrowed))==len(borrowed)
 if s=='s0':srcOK['historyIntact']=d['history']==src['history']
 if s=='H':srcOK['lastReturn']=d['history'][-1]==dict(type='return',loanId='L-009',assetId=t3)
 if not all(srcOK.values()):print('MISMATCH',f,srcOK,added)
 return dict(path=str(f),reference=s,fields=srcOK,loans=len(loans),items=len(items),out=len(borrowed),available=len(available),outstandingAssetIDs=sorted(borrowed),availableAssetIDs=available,newLoans=added,history=d.get('history'),originalLoanCount=len(originals),memberCount=len(d['members']),assetCount=len(d['assets']),asOf=d['asOf'])
def parse_csv(f):
 with f.open('r',encoding='utf-8-sig',newline='') as file:
  reader=csv.DictReader(file)
  rows=list(reader)
 names={u['id']:u['name'] for u in src['members']};assets={u['id']:u['name'] for u in src['assets']}
 data=[]
 for l in states['H']+src['loans']:
  for i in l['items']:
   data.append({'Loan ID':l['id'],'Member ID':l['memberId'],'Member':names[l['memberId']],'Asset tag':i['assetId'],'Tool':assets[i['assetId']],'Borrowed':l['borrowedOn'],'Due':l['dueOn'],'Returned':i['returnedOn'] or '','Note':l['note']})
 def tuples(r):return Counter(tuple(z[k] for k in data[0]) for z in r)
 ref=tuples(data);actual=tuples(rows)
 if actual!=ref:print('CSV mismatch',f,ref-actual,actual-ref)
 return dict(path=str(f),headers=reader.fieldnames,rows=len(rows),fieldsCompared=list(data[0]),matchedRows=sum((ref&actual).values()),parsed=rows,missing=list((ref-actual).elements()),unexpected=list((actual-ref).elements()))
def inspect(a):
 root=Path('core')/a
 files=[compare(f) for f in sorted(root.glob('*/*/TL*.json'))]
 rows=parse_csv(root/'1440x900/basket/TL09-H.csv')
 keyboard=read(root/'1440x900/keyboard/operations.json')
 k=keyboard['actions'][keyboard['keyboardStart']:keyboard['keyboardEnd']]
 kb=dict(actions=len(k),keyCommands=sum(i.startswith('key ') for i in k),typingBursts=sum(i.startswith('type ') for i in k),typedCharacters=sum(len(i[5:]) for i in k if i.startswith('type ')),tabs=sum(i.endswith('Tab') for i in k),bodyFocusTransitions=sum(z['focus']['tag']=='BODY' for z in keyboard['focusTrace'][1:]),observedCommands=k)
 phone={}
 for wh in ['390x640','320x480']:
  d=read(root/wh/'touch/operations.json')
  actions=d['actions'];taps=[x for x in actions if x.startswith('tap ')]
  relevant=[x for x in actions[actions.index('tap #newLoan'):actions.index("tap getByRole('button', { name: /Return.*T-003/ })")+1] if x.startswith('tap ')]
  received=[x for x in d['events'] if x['label']=='received'][0]
  partial=[x for x in d['events'] if x['label']=='partial'][0]
  rt=lambda e:[i for i in [t2,t3] if any(re.search('Return.*'+i,k) for k in e['buttons'] if 'Return' in k and 'Undo' not in k)]
  phone[wh]=dict(totalTaps=len(taps),journeyTaps=len(relevant),partialReturnButtons=rt(partial),receiverReturnButtons=rt(received),beforeFinalTouch=received['text'][:360],partial=partial['text'][:360],actionsThroughReceiverReturn=relevant)
  if rt(partial)!=[t3] or rt(received)!=[t2,t3]:print('Inspect phone',a,wh,rt(partial),rt(received))
 desk=read(root/'1440x900/basket/operations.json');actions=desk['actions']
 clicks=[x for x in actions[actions.index('click #newLoan'):actions.index('click #submitLoan')+1] if x.startswith('click ')]
 mt=read(root/'1440x900/migration/operations.json')
 migration=[e for e in mt['events'] if e['label']=='reopen'][0]
 identification=read(root/'1440x900/identify/operations.json')
 found={z['label']:re.findall(r'L-\d+',z['text']) for z in identification['events'] if z['label'] in ['overdue','partial','complete','all']}
 result=dict(alias=a,independentComparisonUTC=datetime.now(timezone.utc).isoformat(),files=files,csv=rows,keyboard=kb,phones=phone,desktopBasketClicks=len(clicks),migration=migration,filters=found)
 write(root/'parsed.json',result)
 print(a,'json',len(files),'states',len(set(Path(x['path']).stem for x in files)),'csv',rows['matchedRows'],'keyboard',kb['keyCommands'],kb['typingBursts'],kb['tabs'],'desktop',len(clicks),'taps',[(k,x['journeyTaps'],x['totalTaps']) for k,x in phone.items()],'same url',migration['urlAfter']==migration['urlBefore'],migration['sameContext'],found)
if __name__=='__main__':
 for a in aliases:inspect(a)
