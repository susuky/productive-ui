import json,glob,os
for f in sorted(glob.glob('workflow*/Q*/results.json')):
 print(f)
 data=json.load(open(f))
 for key,d in data.items():
  if isinstance(d,dict) and 'nodes' in d:
   print(key,'8/9' if d['nodeSet'] and d['edgeSet'] else (len(d['nodes']),len(d['edges'])), [n['id'] for n in d['nodes'] if n['selected']=='true'], 'D' if d['exactDesign'] else ('A' if d['exactAccess'] else str(d.get('note',''))[:5]),('original' if d['exactOriginal'] else ('with comment' if d['exactComment'] else 'other')))
  elif isinstance(d,dict):print(key,d.get('selected'),d.get('view'),d.get('design'),d.get('access'),d.get('exactComment'))
for f in sorted(glob.glob('matrix/Q*/results.json')):
 d=json.load(open(f));print(f, 'original',d['a-initial']['exactOriginal'],'sent-original',d['sent']['exactOriginal'],'editor', d.get('editor'))
