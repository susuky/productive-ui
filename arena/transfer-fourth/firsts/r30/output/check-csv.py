import csv, json, re
from decimal import Decimal as D
def read(path):
    with open(path,newline='',encoding='utf-8') as f:
        return list(csv.reader(f,strict=True))
def check(path,standards,unknowns):
    body=read(path)
    assert body[0]==['id','label','response','concentration']
    assert [r[0:3] for r in body[1:]]==unknowns
    selected=[(D(r[2]),D(r[3])) for r in standards if r[4]=='true']
    n=len(selected)
    sumx=sum(x for x,y in selected)
    sumy=sum(y for x,y in selected)
    slope=(n*sum(x*y for x,y in selected)-sumx*sumy)/(n*sum(x*x for x,y in selected)-sumx**2)
    intercept=(sumy-slope*sumx)/n
    for row in body[1:]:
        expected=(D(row[2])-intercept)/slope
        assert re.match(r'^-?\d+\.\d{6,}$',row[3])
        assert abs(D(row[3])-expected)<D('0.000000000001'), (row,expected)
    print('PASS',path,'CSV order, exact labels/responses, OLS inversion within 1e-12 mg/L, >= 6 decimals')
standards=read('input/samples/standards.csv')
unknowns=read('input/samples/unknowns.csv')
check('output/initial-results.csv',standards[1:],unknowns[1:])
standards[6][-1]='false'
assert read('output/excluded.csv')==standards
check('output/clean-results.csv',standards[1:],unknowns[1:])
standards[3][3]='0.56321009876'
unknowns[2][2]='0.82'
assert read('output/modified.csv')==standards
check('output/modified-results.csv',standards[1:],unknowns[1:])
novel=read('output/novel-std.csv')
assert novel[0]==standards[0] and novel[1:]==[['01','A, "1"','0','3.90','true'],['02','A, "1"','10.20','1.60','true'],['03','B\r\n二','15','0.1','false']]
check('output/novel-results.csv',novel[1:],[['12','X, "Q"\r\n三','2.123451234567'],['34','X, "Q"\r\n三','1.1']])
