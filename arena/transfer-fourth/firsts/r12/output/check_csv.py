import csv,json
with open('output/handoff.csv', newline='', encoding='utf8') as f:
    rows=list(csv.reader(f))
with open('output/handoff.json', encoding='utf8') as f:
    points=json.load(f)['points']
headers=['id','name','x','y','note','done']
assert rows[0]==headers
expected=[[str(p[k]) if k!='done' else str(p[k]).lower() for k in headers] for p in points]
assert rows[1:]==expected
print('PASS CSV header and all fields match independently parsed JSON, including newlines, quote, comma and emoji:',len(points))
