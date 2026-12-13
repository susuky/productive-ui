import json,csv,glob,subprocess
files=glob.glob('output/finalAudit/*.json')
both=[f for f in files if not f.endswith(('fixed.json','root.json'))]
print('Audit surfaces',len(both))
for f in sorted(both):
 data=json.load(open(f)); findings=data['result']['findings']; axe=data['axe']
 print(f,'axe',len(axe),'audit',len(findings))
 if axe or findings:print([a['id'] for a in axe],findings[:2])
for f in files:
 data=json.load(open(f))
 if 'dim' in data:
  w,page,d,dialog,_=data['dim']
  assert w==page and d==dialog,(f,data['dim'])
print('PASS 200% root & fixed, widths of body and open dialogs')
for name in ('desk','390','320'):
 s=json.load(open('output/replay/'+name+'.json'))
 records=list(csv.DictReader(open('output/replay/'+name+'.csv')))
 assert len(records)==20
 for r in s['entries']:
  c=next(x for x in records if x['entry_id']==r['entry_id'])
  for k,v in r.items(): assert c[k]==str(v if v!=None else ''),(name,k,c[k],v)
  assert c['original_seed_time']==next(x['seed_time'] for x in s['originalEntries'] if x['entry_id']==r['entry_id'])
 print('PASS',name,len(records),'CSV data including notes, original times, comma teams and current lanes')
subprocess.run(['pdftotext','-layout','output/replay/desk.pdf','output/replay/print.txt'],check=True)
pages=open('output/replay/print.txt').read().strip().split('\f')
assert len(pages)==2
for p in pages:assert 'Heat 1' in p and 'Heat 2' in p and 'North, Masters' in p and 'Unseeded' in p
assert 'S007' in pages[0] and '00:30.09' in pages[0] and 'Scratches' in pages[0] and 'Vacant' in pages[0]
assert 'S007' not in pages[1] and '01:12.30' in pages[1]
print('PASS two A4 pages, headings, vacancies, scratch, time, other event')
