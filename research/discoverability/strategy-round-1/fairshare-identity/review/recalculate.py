"""Independent reconciliation: use integer cents and exact rational fractions from browser downloads."""
import csv,json
from decimal import Decimal
from fractions import Fraction
from pathlib import Path
from datetime import datetime,timezone
here=Path(__file__).resolve().parent
def readj(path):
    return json.loads(path.read_text())
def readc(path):
    with path.open(encoding="utf-8-sig",newline="") as fp:
        header,*lines=list(csv.reader(fp))
    return header,[(r[0],r[1],*[int(Decimal(v)*100) for v in r[2:]]) for r in lines]
def calc(b):
    n=len(b['people']); owed=[0]*n; ideal=[Fraction(0)]*n; out=[]
    def row(name,x):
        out.append((b['name'],name,sum(x),*x))
    for item in b['items']:
        a=item['amount'];w=item['shares']
        exact=[Fraction(a*x,sum(w)) for x in w]
        ideal=[a+b for a,b in zip(ideal,exact)]
        amounts=[int(x) for x in exact]
        eligible=sorted((i for i,x in enumerate(exact) if x.denominator>1),key=lambda i:owed[i]+amounts[i]-ideal[i])
        for i in eligible[:a-sum(amounts)]:amounts[i]+=1
        assert sum(amounts)==a
        row(item['name'],amounts)
        owed=[x+y for x,y in zip(owed,amounts)]
    row('Subtotal',owed)
    discount=b['discount'] if b['mode']=='amount' else (sum(owed)*b['discount']+5000)//10000
    proportional=[Fraction(x*discount,sum(owed)) for x in owed]
    credits=[int(x) for x in proportional]
    for i in sorted(range(n),key=lambda i:credits[i]-proportional[i])[:discount-sum(credits)]:credits[i]+=1
    row('Discount',[-x for x in credits])
    row('Total',[a-b for a,b in zip(owed,credits)])
    return out
def evaluate(directory,filename,csvs):
    src=readj(directory/filename)
    b=src.get('bill',src)
    lines=calc(b)
    assert lines[-1][2]==b['expected']
    if filename=='sample.json':assert lines[-1][2:]==(4050,1387,1288,1375)
    if filename in ('edited.json','imported.json'):assert lines[-1][2:]==(4054,1388,1291,1375)
    for file in csvs:
        header,found=readc(directory/file)
        assert header==['Receipt','Item',b['currency'],*b['people']]
        assert found==lines,(directory,file,found,lines)
        assert all(line[2]==sum(line[3:]) for line in found)
        for col in range(2,len(header)):assert sum(row[col] for row in found[:-3])==found[-3][col] and found[-3][col]+found[-2][col]==found[-1][col]
    return dict(input=str((directory/filename).relative_to(here)),csv=csvs,people=b['people'],recomputed_cents=lines,printed_cents=b['expected'])
def evaluate_all():
    findings=[]
    for alias in ['original','P02','P04','P06']:
        for width in ['1440','390','320']:
            d=here/'roundtrip'/alias/width
            test=readj(d/'run.json');screens=test['screens']
            assert test['completed'] and not test['issues']
            assert '40.54' in screens['10-reopened']['text'] and '40.54' in screens['13-transferred']['text']
            assert all('Table for three' in screens[k]['text'] for k in ('10-reopened','13-transferred'))
            assert readj(d/'edited.json')==readj(d/'imported.json')
            for label in ('sample','edited','imported'):findings.append(evaluate(d,label+'.json',[label+'.csv']))
            d=here/'links'/alias/width;proof=readj(d/'links.json')
            assert proof['completed'] and not proof['issues']
            findings.append(evaluate(d,'sample.json',['export-sample.csv']+(['split.csv'] if alias!='original' else [])))
            if alias!='original':
                n={'P02':'service-charge','P04':'table-fee','P06':'service'}[alias]
                findings.append(evaluate(d,n+'.json',[n+'.csv','export-'+n+'.csv']))
    print('Browser JSON cases',len(findings),'CSV files',sum(len(e['csv']) for e in findings))
    for x in findings:
        if '/320/' in x['input']:print(x['input'],x['recomputed_cents'][-1][2:])
    (here/'arithmetic.json').write_text(json.dumps(dict(checked=datetime.now(timezone.utc).isoformat(),cases=findings),indent=2)+'\n')
if __name__=='__main__':evaluate_all()
