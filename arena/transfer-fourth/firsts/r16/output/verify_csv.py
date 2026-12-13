import csv, json, re
from decimal import Decimal as D, getcontext
from pathlib import Path
getcontext().prec=52
def rows(path):
    with open(path, encoding='utf-8-sig',newline='') as f:
        return list(csv.reader(f))
def close(x,y):
    assert abs(x-y)<D('1e-12')*max(1,abs(x),abs(y)), (x,y)
def verify(standards,unknowns,results):
    std=rows('output/'+standards)
    assert std[0]==['id','label','concentration','response','included']
    pairs=[(D(x),D(y)) for _,_,x,y,t in std[1:] if t=='true']
    n=len(pairs)
    sx=sum(x for x,y in pairs); sy=sum(y for x,y in pairs)
    sxx=sum(x*x for x,y in pairs); sxy=sum(x*y for x,y in pairs)
    slope=(n*sxy-sx*sy)/(n*sxx-sx*sx)
    intercept=(sy-slope*sx)/n
    actual=rows('output/'+results)
    assert actual[0]==['id','label','response','concentration']
    assert [r[:3] for r in actual[1:]]==unknowns
    for _,_,r,c in actual[1:]:
        assert re.fullmatch(r'-?\d+\.\d{6,}',c), c
        close((D(r)-intercept)/slope,D(c))
    print('PASS',results, 'decimal inverse, field order, IDs, labels, raw readings, >=6 decimal places')
base=rows('input/samples/unknowns.csv')[1:]
work=json.loads(Path('output/session.json').read_text())
current=[[row[k] for k in ('id','label','response')] for row in work['unknowns']]
verify('initial-standards.csv',base,'initial-results.csv')
verify('excluded-standards.csv',base,'excluded-results.csv')
verify('edited-standards.csv',current,'edited-results.csv')
verify('reopened-standards.csv',current,'reopened-results.csv')
verify('quoted.csv',[['a','A "x"\r\n第二筆','2.32'],['b','多次','0.124589123456']],'quoted-results.csv')
assert rows('output/quoted-input.csv')==rows('output/quoted.csv')
assert rows('output/initial-standards.csv')==rows('input/samples/standards.csv')
print('PASS independent CSV parsing with UTF-8 BOM, multiline CRLF/LF, commas, escaped quotes, labels and duplicate names')
