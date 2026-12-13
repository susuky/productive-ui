import csv, json, decimal
from decimal import Decimal
for w in [1280,390,320]:
    with open('output/download-%d.json'%w) as f:
        doc=json.load(f,parse_float=Decimal)
    with open('output/download-%d.csv'%w,encoding='utf-8',newline='') as f:
        rows=list(csv.DictReader(f))
    assert len(rows)==len(doc['dimensions'])
    for row,d in zip(rows,doc['dimensions']):
        assert row['assemblyName']==doc['name'] and row['assemblyId']==doc['id']
        for field in ['name','id','unit']: assert row[field]==d[field]
        for field in ['nominal','lower','upper','direction']:assert Decimal(row[field])==d[field]
        assert Decimal(row['span_mm'])==Decimal(d['upper']-d['lower'])/(1000 if d['unit']=='µm' else 1)
        assert [Decimal(row[k]) for k in ['gap_nominal_mm','gap_min_mm','gap_max_mm']]==[Decimal('0.01'),Decimal('-0.02'),Decimal('0.075')]
print('CSV parsed as UTF-8. All 13 fields checked on all exported rows at three viewport sizes.')
