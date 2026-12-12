from decimal import Decimal as D
from pathlib import Path
import csv,json
data={}
for file in sorted(Path('checks').glob('after-*.csv')):
    with file.open(encoding='utf-8-sig',newline='') as f:
        header,*rows=csv.reader(f)
    values=[[D(v) for v in r[2:]] for r in rows]
    for row in values:
        assert row[0]==sum(row[1:]),(file,row)
    for col in zip(*values):
        assert sum(col[:-3])==col[-3] and col[-3]+col[-2]==col[-1],(file,col)
    if file.name.endswith('fee.csv'):
        assert values==[[20,20,0],[10,0,10],[10,5,5],[40,25,15],[-8,-5,-3],[32,20,12]]
    else:
        js=json.loads(Path(str(file).replace('reference.csv','input.json').replace('export.csv','input.json')).read_text())
        assert [a['amount'] for a in js['items']]==[v[0]*100 for v in values[:-3]]
        assert js['items'][0]['shares']==[2,1,0] and header[3:]==js['people']
        assert values[-2][0]*-100==js['discount']
        assert values[-1][0]*100==js['expected']==4050
        assert values[-1][1:]==[D('13.87'),D('12.88'),D('13.75')]
        if file.name.endswith('export.csv'):
            ref=Path(str(file).replace('export.csv','reference.csv'))
            with ref.open(encoding='utf-8-sig',newline='') as f:
                assert list(csv.reader(f))==[header,*rows]
    data[file.name]={'checked_rows':len(rows),'checked_columns':len(values[0]),'total':rows[-1][2:]}
Path('checks/decimal.json').write_text(json.dumps(data,indent=2))
print('Reconciled',len(data),'files in Decimal')
