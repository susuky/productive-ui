import csv, sys, os
from pathlib import Path
from decimal import Decimal
source=Path(sys.argv[1]) if len(sys.argv)>1 else Path(os.environ.get('WORK_PRODUCTS_OUTPUT_DIR','.artifacts/work-products'))/'bill.csv'
with source.open(encoding='utf-8-sig',newline='') as f:
 data=list(csv.reader(f))
for row in data[1:]:
 assert sum(map(Decimal,row[3:])) == Decimal(row[2])
for col in range(2,len(data[0])):
 assert sum(Decimal(row[col]) for row in data[1:-3]) + Decimal(data[-2][col]) == Decimal(data[-1][col])
print(data)
