"""Read unmodified native exports, complete source records and expected states."""
import csv,json,sys
from collections import Counter
from pathlib import Path
here=Path(__file__).resolve().parent
base=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else here.parent.parent
runs=sys.argv[2:] or ['core']
read=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
oracle=read(base/'judging/oracle.json')
aliases=['W17','W06','W36','W15']
def parse(path,alias,state):
    src=read(base/alias/'ledger.json')
    expected=oracle['states'][state]
    exp=[tuple(oracle['links'][k]) for k in expected['activeLinks']]
    keys=oracle['linkOrder']
    report={'path':str(path.relative_to(here)),'state':state}
    if path.suffix=='.json':
        b=read(path)
        report['unchangedMetadata']={k:b.get(k)==v for k,v in src.items() if k not in ('receipts','invoices','allocations','history')}
        report['unchangedRecords']={}
        for group in ('receipts','invoices'):
            report['unchangedRecords'][group]={row['id']:all(any(
                a['id']==row['id'] and a.get(k)==v for a in b[group]) for k,v in row.items()) for row in src[group]}
        report['recordCounts']=[len(b[g]) for g in ('receipts','invoices')]
        report['recordNotes']=[a.get('note',a.get('reference')) for a in b['invoices']+b['receipts']]
        report['allOriginalFields']=all(report['unchangedMetadata'].values()) and all(all(g.values()) for g in report['unchangedRecords'].values()) and report['recordCounts']==[6,5]
        report['history']=b['history']
        rows=[tuple(a[k] for k in keys) for a in b['allocations']]
        report['integerCents']=all(type(row[2]) is int for row in rows)
    else:
        with path.open('r',encoding='utf-8-sig',newline='') as stream:
            reader=csv.DictReader(stream)
            report['header']=reader.fieldnames
            arr=list(reader)
        report['integerCents']=all(row[keys[2]].isdecimal() for row in arr)
        rows=[(row[keys[0]],row[keys[1]],int(row[keys[2]])) for row in arr]
    report['links']=rows
    report['sumCents']=sum(r[2] for r in rows)
    report['sameMultiset']=Counter(rows)==Counter(exp)
    report['missing']=list((Counter(exp)-Counter(rows)).elements())
    report['extra']=list((Counter(rows)-Counter(exp)).elements())
    for j,(group,field) in enumerate([('receipts','receiptRemaining'),('invoices','invoiceRemaining')]):
        report[field]=[a['amountCents']-sum(r[2] for r in rows if r[j]==a['id']) for a in src[group]]
    report['allBalancesMatch']=all(report[k]==expected[k] for k in ['receiptRemaining','invoiceRemaining'])
    return report
for alias in aliases:
    for folder in runs:
        root=here/folder/alias/'1440'
        if not root.exists(): continue
        native={}
        for file,state in [('main/PM07-H.json','H'),('main/PM08-H.csv','H'),('main/PM09-S8.json','S8'),('main/PM09-S8.csv','S8'),('PM04-receipt/after-rejection.json','S1'),('PM04-invoice/after-rejection.json','S2'),('PM05/PM05-S2.json','S2')]:
            if (root/file).exists():
                p=native[file]=parse(root/file,alias,state)
                print(folder,alias,file,'links',len(p['links']),'cents',p['sumCents'],'history',len(p.get('history',[])),'exact',p['integerCents'] and p['sameMultiset'] and p['allBalancesMatch'],'source',p.get('allOriginalFields','CSV'))
        if native:(root/'native-observations.json').write_text(json.dumps(native,ensure_ascii=False,indent=2)+'\n')

