import csv,json,os
from decimal import Decimal
from fractions import Fraction
os.chdir(os.path.dirname(os.path.abspath(__file__)))
def parse(path):
    with open(path, encoding='utf-8-sig') as f:
        return list(csv.reader(f))
def cents(field):
    return int(Decimal(field)*100)
def inspect(case):
    d=json.load(open('bill3-'+case+'.json'))['bill']
    people=d['people']
    hist=[Fraction(0) for _ in people]
    paid=[0 for _ in people]
    out=[]
    table=parse('bill3-'+case+'.csv')
    def record(name,val,owes):
        row=table[len(out)+1]
        got=[cents(x) for x in row[2:]]
        expected=[val,*owes]
        out.append({'item':name,'expected_cents':expected,'csv_cents':got,'balanced':sum(got[1:])==got[0],'agree':got==expected and row[0]==d['name'] and row[1]==name})
    for item in d['items']:
        q=item['shares']
        exact=[Fraction(item['amount']*s,sum(q)) for s in q]
        floor=[int(v) for v in exact]
        how_many=item['amount']-sum(floor)
        hist=[h+v for h,v in zip(hist,exact)]
        outstanding=[h-p-f for h,p,f in zip(hist,paid,floor)]
        eligible=sorted([i for i,a in enumerate(q) if a],key=lambda i:-outstanding[i])
        for index in eligible[:how_many]:floor[index]+=1
        paid=[p+v for p,v in zip(paid,floor)]
        record(item['name'],item['amount'],floor)
        out[-1].update({'exact':[str(v) for v in exact],'cumulative_due_before_extra':[str(v) for v in outstanding]})
    subtotal=sum(paid)
    record('Subtotal',subtotal,paid)
    exact_discount=Fraction(d['discount']*subtotal,10000) if d['mode']=='percent' else Fraction(d['discount'])
    discount=int(exact_discount+Fraction(1,2))
    exact_share=[Fraction(discount*v,subtotal) for v in paid]
    share=[int(v) for v in exact_share]
    for i in sorted(range(len(share)),key=lambda i: share[i]-exact_share[i])[:discount-sum(share)]:share[i]+=1
    record('Discount',-discount,[-s for s in share])
    record('Total',subtotal-discount,[p-s for p,s in zip(paid,share)])
    result={'people':people,'exact_discount_cents':str(exact_discount),'discount_fractions':[str(v) for v in exact_share],'expected_printed':d['expected'],'checks':out}
    result['pass']=table[0]==['Receipt','Item',d['currency'],*people] and len(out)==len(table)-1 and d['expected']==subtotal-discount and all(r['agree'] and r['balanced'] for r in out)
    return result
res={s:inspect(s) for s in ['sunday','service','amount','percent','readback','undo-export']}
json.dump(res,open('cent.json','w'),ensure_ascii=False,indent=2)
for s,r in res.items():print(s,r['pass'],r['exact_discount_cents'],r['checks'][-1]['csv_cents'])
assert all(r['pass'] for r in res.values())
