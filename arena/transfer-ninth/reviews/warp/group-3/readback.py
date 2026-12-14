import csv,json,re,sys
from pathlib import Path
from decimal import Decimal,ROUND_CEILING
from collections import Counter
def load(f):return json.loads(Path(f).read_text())
def dump(f,v):Path(f).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
ref=load('../../judging/reference.json')
stock={x['yarn']:Decimal(x['metres']) for x in csv.DictReader(open('../../original/cones.csv'))}
def calc(c):
    ends=Counter()
    for row in c['stripes']:ends[row['yarn']]+=row['ends']*c['repeat']
    count=sum(ends.values())
    l=c['pieces']*c['clothCm']*(Decimal(1)+Decimal(c['takeUpPct'])/100)+(c['pieces']-1)*c['gapCm']+c['loomCm']
    cm=int(l.to_integral_value(rounding=ROUND_CEILING))
    return dict(ends=count,widthCm=count/c['endsPerCm'],exactPerEndCm=float(l),woundPerEndCm=cm,totalM=count*cm/100,byYarn={y:dict(ends=v,pullM=v*cm/100,shortM=float(max(0,Decimal(v*cm)/100-stock[y]))) for y,v in ends.items()})
def fields(expected,actual,key=''):
    if isinstance(expected,dict):
        for k,e in expected.items():yield from fields(e,actual.get(k) if isinstance(actual,dict) else None,key+'.'+k)
    elif isinstance(expected,list):
        yield dict(field=key+'.length',expected=len(expected),actual=len(actual) if isinstance(actual,list) else None,same=isinstance(actual,list) and len(expected)==len(actual))
        for i,e in enumerate(expected):yield from fields(e,actual[i] if isinstance(actual,list) and i<len(actual) else None,key+'['+str(i)+']')
    else:yield dict(field=key,expected=expected,actual=actual,same=expected==actual and not isinstance(actual,bool))
for f in sorted(Path('functional').glob('*/*/finished.json')):
    d=f.parent
    if len(sys.argv)>1 and d.parent.name not in sys.argv:continue
    receipts=[v for v in map(json.loads,(d/'actions.ndjson').read_text().splitlines()) if v['act']=='download']
    reads=[]
    for code,case in [('W08','edited'),('W09','received'),('W12','Steps')]:
        for r in receipts:
            file=Path(r['name'])
            if not file.name.startswith(code):continue
            c=load(file); result=list(fields(ref[case]['card'],c,'card'))
            check=calc(c)
            expected={k:ref[case]['result'][k] for k in check}
            derived=list(fields(expected,check,'calculation'))
            reads.append(dict(origin=r,reference=case,fields=result,recalculated=derived,additionalKeys=sorted(set(c)-set(ref[case]['card'])),differences=[t for t in result+derived if not t['same']]))
    print(d,[len(r['fields']) for r in reads],[r['differences'] for r in reads])
    dump(d/'readback.json',reads)

