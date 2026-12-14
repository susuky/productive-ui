from pathlib import Path
import json,csv,datetime,sys,re
from collections import Counter
P=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parents[2]
R=P/'review'/'group-2'
def read(p):return json.loads(p.read_text(encoding='utf-8-sig'))
def write(p,d):p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
oracle=read(P/'judging/oracle.json')
ledger=read(P/'original/ledger.json')
aliases=[o['alias'] for g in read(P/'comparison.json')['groups'] if g['group']==2 for o in g['entries']]
def stateid(f):
 k=f.stem
 return {'M':'M','reopened-M':'M','undo-M':'S6','undo-H':'S6','received-H':'H','H-filtered':'H','receipt-over':'S1','invoice-over':'S2','zero':'S2','negative':'S2','blank':'S2','no-invoice':'S0','no-invoice-S2':'S2','missing-diagnostic':'S1','diagnostic':'S1','undo':'S0' if f.parent.name=='keys' else 'S1','removed':'S0','undo-edit':'S1','undo-remove':'S1','updated':'C','send':'S1','continued':'C'}.get(k,k)
def expect(state):
 if state=='C':return [['PAY-902','INV-2402',12000]]
 return [oracle['links'][x] for x in oracle['states'][state]['activeLinks']]
def sourceErrors(d):
 out=[]
 for k,v in ledger.items():
  if k in ['allocations','history']:continue
  if k in ['receipts','invoices']:
   actual={x['id']:x for x in d.get(k,[])}
   if len(v)!=len(d.get(k,[])):out.append(k+'.length')
   for x in v:
    for name,value in x.items():
     observed=actual.get(x['id'],{}).get(name)
     if type(observed)!=type(value) or observed!=value:out.append(x['id']+'.'+name)
  elif d.get(k)!=v or type(d.get(k))!=type(v):out.append(k)
 return out
def parse(f):
 state=stateid(f);base=f.parent
 detail={'file':f.relative_to(R).as_posix(),'expected':state}
 if f.suffix=='.csv':
  with f.open(encoding='utf-8-sig',newline='') as fp:
   reader=csv.DictReader(fp)
   detail['headers']=reader.fieldnames
   columns={re.sub(r'[^a-z]','',k.lower()):k for k in reader.fieldnames}
   rows=list(reader)
   fields=[next(columns[s] for s in choices if s in columns) for choices in [('receiptid','receipt'),('invoiceid','invoice'),('amountcents','cents','amountincents')]]
   values=[[r[k] for k in fields] for r in rows]
   links=[[p,i,int(c) if re.fullmatch('[0-9]+',c) else c] for p,i,c in values]
   detail['csvRows']=values
 else:
  d=read(f)
  links=[[r[k] for k in oracle['linkOrder']] for r in d['allocations']]
  detail.update(fieldDifferences=sourceErrors(d),historyLength=len(d['history']),receiptCount=len(d['receipts']),invoiceCount=len(d['invoices']))
  prior={'receipt-over':'S1','invoice-over':'S2','zero':'S2','negative':'S2','blank':'S2','no-invoice-S2':'S2','reopened-M':'M','H-filtered':'H','received-H':'H-filtered'}.get(f.stem)
  if prior:detail['historyUnchangedFromPrevious']=d['history']==read(base/(prior+'.json'))['history']
  if f.stem=='no-invoice': detail['historyUnchangedFromPrevious']=d['history']==[]
 detail.update(links=links,integerCents=all(type(c)==int and c>0 for p,i,c in links),exactMultiset=Counter(map(tuple,links))==Counter(map(tuple,expect(state))))
 if detail['integerCents']:
  receipts={r['id']:r['amountCents'] for r in ledger['receipts']}
  invoices={r['id']:r['amountCents'] for r in ledger['invoices']}
  for p,i,n in links:
   receipts[p]-=n
   invoices[i]-=n
  balances=dict(allocated=sum(c for _,_,c in links),available=sum(receipts.values()),owed=sum(invoices.values()),receiptRemaining=[receipts[z] for z in oracle['receiptOrder']],invoiceRemaining=[invoices[z] for z in oracle['invoiceOrder']])
  detail.update(balances)
  if state!='C':detail['exactBalances']=all(oracle['states'][state][k]==v for k,v in balances.items())
 return detail
def native():
 for a in aliases:
  results=[]
  for exp in ['visual','visual-correction','core','retry*']:
   for folder in sorted(R.glob(exp)):
    for f in sorted((folder/a).glob('*/*')):
     if f.suffix not in ['.json','.csv'] or f.name=='record.json':continue
     detail=parse(f)
     results.append(detail)
     if detail.get('fieldDifferences') or any(detail.get(k,True)==False for k in ['integerCents','exactMultiset','exactBalances','historyUnchangedFromPrevious']):print(detail)
  write(R/('native-'+a+'.json'),results)
  print(a,len(results),'downloads parsed',sum(x['file'].endswith('.csv') for x in results),'CSV')
if __name__=='__main__':native()