"""Compare the actual download from each UI checkpoint to the supplied source and state, all values in cents."""
from pathlib import Path
from collections import Counter
import json,csv,re,sys
here=Path(__file__).resolve().parent
root=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here.parents[1]
runs=[here/x for x in sys.argv[2:]] or [here/'run-01']
read=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
oracle=read(root/'judging/oracle.json')
aliases=['W18','W02','W26','W27']
branches=['main','receipt-limit','invoice-limit','amount','keyboard','touch390','touch320']
orig=read(root/aliases[0]/'ledger.json')
for a in aliases:
 assert orig==read(root/a/'ledger.json')
def link(a):
 return tuple(a[k] for k in oracle['linkOrder'])
def stage(b,f):
 return {'H-filtered':'H','receiver-H':'H','receiver-S6':'S6','local-S6':'S6','reopened-M':'M','undo-S0':'S0','diagnose-S1':'S1','undo-S1':'S1','over':'S1' if b=='receipt-limit' else 'S2','zero':'S2','negative':'S2','empty':'S2','still-selected':'S2','missing':'S2','missing-S0':'S0'}.get(f.stem,f.stem)
def audit(f,b):
 expected=stage(b,f)
 target=oracle['states'][expected]
 wanted=[tuple(oracle['links'][k]) for k in target['activeLinks']]
 flags={};details={}
 if f.suffix=='.json':
  data=read(f)
  flags['allOriginalMetadata']=all(data[k]==v for k,v in orig.items() if k not in ('allocations','history','invoices','receipts'))
  for cat in ('receipts','invoices'):
   rows={r['id']:r for r in data[cat]}
   flags[cat+'AndFields']=len(data[cat])==len(orig[cat]) and all(all(rows[r['id']].get(k)==v for k,v in r.items()) for r in orig[cat])
  flows=[link(a) for a in data['allocations']]
  history=[]
  for action in data['history']:
   operation=action.get('type',action.get('kind'))
   if operation=='undo':history.pop()
   elif operation=='allocate':history.append(link(action.get('allocation') or action.get('after') or action))
   else:raise ValueError(operation)
  flags['activeHistoryOrder']=history==wanted
  details['historyEntries']=len(data['history'])
  details['redoCount']=len(data.get('redo',[]))
  if f.stem in ['zero','negative','empty','missing','over','still-selected']:
   before=read(f.with_name(expected+'.json'))
   flags['sameAllocationsHistory']=all(before.get(k)==data.get(k) for k in ['allocations','history','redo'])
 else:
  with f.open('r',encoding='utf-8-sig',newline='') as source:
   reader=csv.DictReader(source)
   flows=[]
   for row in reader:
    a,i,v=link(row)
    if not re.fullmatch('[0-9]+',v):raise ValueError(v)
    flows.append((a,i,int(v)))
   details['csvColumns']=reader.fieldnames
 flags['integerCents']=all(type(cents) is int and cents>0 for _,_,cents in flows)
 flags['exactMultiset']=Counter(wanted)==Counter(flows)
 rleft={r['id']:r['amountCents'] for r in orig['receipts']}
 ileft={r['id']:r['amountCents'] for r in orig['invoices']}
 for receipt,invoice,cents in flows:
  rleft[receipt]-=cents
  ileft[invoice]-=cents
 observed={'allocated':sum(a[2] for a in flows),'available':sum(rleft.values()),'owed':sum(ileft.values()),'receiptRemaining':[rleft[k] for k in oracle['receiptOrder']],'invoiceRemaining':[ileft[k] for k in oracle['invoiceOrder']]}
 for k,v in observed.items():flags[k]=v==target[k]
 return {'file':str(f.relative_to(here)),'expected':expected,'links':flows,**details,**observed,'criteria':flags,'matches':all(flags.values())}
def ui_check(d,f):
 u=read(d/f)
 records={}
 for t in u['controls']:
  key=t.get('ref','')
  if key.startswith(('PAY-','INV-')):
   values=re.findall(r'\$([\d,]+)\.(\d\d)',t['text'])
   records[key]=[int(x.replace(',',''))*100+int(y) for x,y in values]
 return records
result={}
for a in aliases:
 group=result[a]={}
 for b in branches:
  attempts=[]
  for run in runs:
   d=run/a/b
   if not (d/'trace.json').exists():continue
   t=read(d/'trace.json')
   attempts.append(d)
  if not attempts:continue
  d=attempts[-1]
  reports=[]
  for obj in t['downloads']:
   f=d/obj['file']
   try:
    reports.append(audit(f,b))
   except Exception as ex:
    reports.append({'file':str(f.relative_to(here)),'matches':False,'error':repr(ex)})
  gestures=[e for e in t['events'] if e['kind']=='event']
  focus=[(e['s'],len(e['steps']),e['target']['focusVisible']) for e in t['events'] if e['kind']=='focus']
  screens={}
  for name in t['captures']:
   if 'before' in name or 'focus-' in name:continue
   screens[name]=ui_check(d,name+'.ui.json')
  record={'branch':str(d.relative_to(here)),'completed':t['completed'],'files':reports,'allNativeMatched':all(r['matches'] for r in reports),'visibleMoneyByID':screens,'errors':t['errors'],'blockedRequests':t['offOrigin'],'gestures':dict(Counter(e['type'] for e in gestures)),'allTouchTrusted':all(e['trusted'] for e in gestures),'keyboardFocus':focus}
  group[b]=record
  failed=[Path(r['file']).name for r in reports if not r['matches']]
  print(a,b,'ok' if t['completed'] else 'STOP',len(reports),'mismatches',failed,'focus',focus if focus else '.',record['gestures'] or '')
  if failed:print([r for r in reports if not r['matches']][:1])
destination=here if runs==[here/'run-01'] else runs[-1]
(destination/'readback.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
