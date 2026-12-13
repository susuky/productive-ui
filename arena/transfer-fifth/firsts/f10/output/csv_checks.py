import csv, json, decimal, pathlib, itertools
D=decimal.Decimal
for kind,width in itertools.product(['fixture','initial'],[320,390,1360]):
    source='input/cover.json' if kind=='initial' else 'output/fixture.json'
    obj=json.load(open(source),parse_float=D)
    parts=obj['dimensions']
    with open(f'output/{kind}-{width}.csv',encoding='utf-8',newline='') as stream:
        rows=list(csv.DictReader(stream))
    assert len(rows)==len(parts)
    def scale(part):return D(1 if part['unit']=='mm' else '.001')
    values=[sum(p['direction']*(p['nominal']+p[k])*scale(p) for p,k in zip(parts,ends)) for ends in itertools.product(('lower','upper'),repeat=len(parts))]
    nominal=sum(p['direction']*p['nominal']*scale(p) for p in parts)
    for row,p in zip(rows,parts):
        assert row['assemblyId']==obj['id'] and row['assemblyName']==obj['name']
        for k in ['id','name','unit']:assert row[k]==p[k],(k,row,p)
        for k in ['direction','nominal','lower','upper']:assert D(row[k])==p[k],(k,row,p)
        assert D(row['span_mm'])==(p['upper']-p['lower'])*scale(p)
        assert D(row['gap_nominal_mm'])==nominal
        assert D(row['gap_min_mm'])==min(values)
        assert D(row['gap_max_mm'])==max(values)
    print('PASS',kind,width,len(rows),'rows',min(values),nominal,max(values))
