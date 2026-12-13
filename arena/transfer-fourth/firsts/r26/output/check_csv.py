import csv,json
data=json.load(open('output/handoff.json', encoding='utf-8'))
columns=['id','name','x','y','note','done']
with open('output/records.csv',encoding='utf-8', newline='') as inp:
    rows=csv.DictReader(inp)
    assert rows.fieldnames==columns
    actual=list(rows)
expected=[{k:str(p[k]) if k!='done' else str(p[k]).lower() for k in columns} for p in data['points']]
assert actual==expected, (actual,expected)
print('PASS CSV id,name,x,y,note,done + all records, including commas, quotes, numeric precision, Unicode, and multiline notes')
