import sys,os,json,csv
os.chdir(os.path.dirname(__file__))
prefix=sys.argv[1]
source=json.load(open(prefix+'-source.json'))
lookup={m['id']:m['name'] for m in source['meters']}
with open(prefix+'-book.csv',encoding='utf8',newline='') as handle:
 rows=list(csv.reader(handle))
assert rows[0]==['meterId','meterName','readingId','at','kWh','note']
assert rows[1:]==[[r['meterId'],lookup[r['meterId']],r['id'],r['at'],format(r['kWh'],'.3f'),r['note']] for r in source['readings']]
print('PASS full UTF-8 CSV, six columns, all',len(rows)-1,'readings, exact notes and original order')
