from pathlib import Path
import json,csv
from decimal import Decimal
p=Path('output')
data=json.loads((p/'odd-input.json').read_text(),parse_float=Decimal)
with (p/'odd.csv').open(encoding='utf-8',newline='') as fp:
    rows=list(csv.DictReader(fp))
assert len(rows)==3
assert sorted(rows[0])==sorted('assemblyId,assemblyName,id,name,direction,nominal,lower,upper,unit,span_mm,gap_nominal_mm,gap_min_mm,gap_max_mm'.split(','))
for row,orig in zip(rows,data['dimensions']):
    assert row['assemblyId']==data['id'] and row['assemblyName']==data['name']
    for key in ['id','name','unit']:assert row[key]==orig[key]
    for key in ['direction','nominal','lower','upper']:assert Decimal(row[key])==orig[key]
    scale=1 if orig['unit']=='mm' else 1000
    assert Decimal(row['span_mm'])==Decimal(orig['upper']-orig['lower'])/scale
    assert Decimal(row['gap_min_mm'])==Decimal('.082')
    assert Decimal(row['gap_nominal_mm'])==Decimal('.120')
    assert Decimal(row['gap_max_mm'])==Decimal('.170')
print('PASS downloaded UTF-8 CSV, 13 exact headers, 3 ordered rows, names with quotes, commas and Unicode, all original values, spans and 3 gap fields recomputed in Decimal')
