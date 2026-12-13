from pathlib import Path
import csv, json
from decimal import Decimal
root=Path('output/third-test')
def read(file):
 with (root/file).open(encoding='utf-8',newline='') as f:
  table=csv.DictReader(f)
  assert table.fieldnames==["itemId","name","variant","quantity","unit"]
  rows=list(table)
  values={(r['itemId'],r['unit']):Decimal(r['quantity']) for r in rows}
  assert len(values)==len(rows)
  return values
desktop=read('desktop.csv')
assert desktop==read('reopened.csv') and len(desktop)==12
mobile=read('mobile.csv')
for items in (desktop,mobile):
 assert items[('shiitake-fresh','g')]==120 and items[('shiitake-fresh','個')]==6
 assert items[('soy-light','ml')]==Decimal('31.25') and items[('rice-white','g')]==295
assert desktop[('egg','個')]==Decimal('5.5') and mobile[('egg','個')]==6
assert desktop[('pepper-white','g')]==Decimal('0.125') and mobile[('pepper-white','g')]==Decimal('0.25')
assert read('custom.csv')[('a,b','g')]==Decimal('1.5')
assert json.loads((root/'original.json').read_text())==json.loads(Path('input/samples/tofu-soup.json').read_text())
work=json.loads((root/'work.json').read_text())
assert len(work['recipes'])==5 and len(work['plan'])==4 and work['active']=='tofu-soup'
print('PASS: UTF-8 CSV via csv.DictReader + Decimal, original JSON and work JSON')
print('Fresh mushrooms: 120 g, 6 個. Eggs: 5.5 → 6 個. White pepper: 0.125 → 0.25 g.')
