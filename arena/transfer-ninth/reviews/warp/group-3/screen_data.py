import json,sys,re
from pathlib import Path
from collections import Counter
for d in sorted(Path('functional').glob('*/*')):
 if not d.is_dir() or not (d/'finished.json').exists() or len(sys.argv)>1 and d.parent.name not in sys.argv:continue
 print(d)
 a=[json.loads(line) for line in (d/'actions.ndjson').read_text().splitlines()]
 count=Counter(v['act'] for v in a);print(sum(v.get('tabs',0) for v in a),'tabs',count['tap']+count['tap field'],'taps',count['swipe'],'swipes')
 for f in sorted(d.glob('W*.json')):
  obj=json.loads(f.read_text())
  if 'body' not in obj:continue
  b=obj['body'].replace('\n',' ').replace('\t',' '); b=' '.join(b.split())
  ar=obj['aria'];texts=re.findall(r'textbox "(.*?)": "?(.*?)"?$',ar,re.M)
  if '-stock' in f.stem or f.stem=='W04' or (f.stem in ['W05','W06-added','W06-restored','W07','W09-reopened','W11','W12-reopened'] and not (d/(f.stem+'-stock.json')).exists()):
   rows=re.findall(r'row "([^"]*(?:I07|C01|R03|T11|S08|I09|F04|M15)[^"]*)"',ar)
   print(f.stem,' / '.join(rows or [b[-290:]]))
  if '-stock' not in f.stem and not f.stem.startswith('W10'):
   print(f.stem,' '.join(x[1] for x in texts),b[b.find('Width'):b.find('Width')+77])

