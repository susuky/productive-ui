import re,json,sys,csv
from pathlib import Path
from collections import Counter
from copy import deepcopy
def load(f):return json.loads(Path(f).read_text())
ref=load('../../judging/reference.json')
ref['wide']=deepcopy(ref['Breakwater']);ref['wide']['card']['stripes'][2]['ends']=8;ref['wide']['result'].update(ends=240,widthCm=30,totalM=636)
stock={r['yarn']:float(r['metres']) for r in csv.DictReader(open('../../original/cones.csv'))}
cases={'W01':'Breakwater','W02-wide':'wide','W02-undo':'Breakwater','W03':'Breakwater','W04':'Breakwater','W05':'edited','W06-added':'extra','W06-deleted':'edited','W06-restored':'extra','W06-removed':'edited','W07':'edited','W07-settings':'edited','W08-open':'edited','W08-settings':'edited','W09-reopened':'received','W11':'Dusk','W11-settings':'Dusk','W12-reopened':'Steps'}
for d in sorted(Path('functional').glob('*/*')):
 if not d.is_dir() or not (d/'finished.json').exists() or len(sys.argv)>1 and d.parent.name not in sys.argv:continue
 events=[json.loads(v) for v in (d/'actions.ndjson').read_text().splitlines()];counts=Counter(e['act'] for e in events)
 print(d,'tabs',sum(x.get('tabs',0) for x in events),'taps',counts['tap']+counts['tap field'],'swipes',counts['swipe'],'interruptions',counts['interruption'])
 table={}
 for name,case in cases.items():
  obs=load(d/(name+'.json')); refcard=ref[case]['card']; expect=ref[case]['result']; body=' '.join(obs['body'].split()); aria=obs['aria']
  reads={'view':obs['viewport'],'checks':[]}
  def record(k,actual,expected):reads['checks'].append(dict(field=k,observed=actual,target=expected,match=actual==expected))
  def val(key): 
   m=re.search(key+r' *(\d+(?:\.\d+)?) *(cm|m)?',body)
   return None if not m else float(m[1])*(100 if key=='Per end' and m[2]=='m' else 1)
  record('name',refcard['name'] if refcard['name'] in body else None,refcard['name'])
  record('width',val('Width'),expect['widthCm']);record('ends',val('Ends'),expect['ends']);record('perEndCm',val('Per end'),expect['woundPerEndCm'])
  if 'Total yarn' in body:record('totalM',val('Total yarn'),expect['totalM'])
  inp=dict(re.findall(r'textbox "([^"]+)": "(\d+(?:\.\d+)?)"',aria))
  if name not in ['W03','W04','W07-settings','W08-settings','W11-settings']:
   record('stripeEnds',[int(n) for label,n in inp.items() if 'stripe' in label.lower()] or [int(y) for _,y in re.findall(r'Stripe \d+, (\w+), (\d+) ends',aria)],[r['ends'] for r in refcard['stripes']])
   if 'Repeat' in inp or 'Repeats' in inp:record('repeat',int(inp.get('Repeat',inp.get('Repeats','0'))),refcard['repeat'])
   seq=re.findall(r'\b(?:C01|I07|T11|R03|I09|S08|F04|M15)\b',body.split('Yarn stock')[0])
   if 'combobox "Stripe ' in aria:seq=re.findall(r'option "[^"]*?([A-Z][0-9]{2})" \[selected\]',aria)
   if not seq:seq=[x for x,_ in re.findall(r'Stripe \d+, (\w+), (\d+) ends',aria)]
   record('yarnCodes',seq[:len(refcard['stripes'])],[r['yarn'] for r in refcard['stripes']])
  if name in ['W03','W07-settings','W08-settings','W11-settings']:
   for label,key in zip(['Sett','Cloth','Pieces','Gap|Between','Loom','Take-up'],['endsPerCm','clothCm','pieces','gapCm','loomCm','takeUpPct']):
    record(key,next((float(x) for k,x in inp.items() if re.match(label,k)),None),refcard[key])
  if name in ['W04','W05','W06-added','W06-restored','W07','W09-reopened','W11','W12-reopened']:
   stockfile=d/(name+'-stock.json')
   stockview=load(stockfile) if stockfile.exists() else obs
   text=stockview['aria']
   rows=re.findall(r'\brow "([^"]*)"',text)
   pull=[]
   for yarn,total in expect['byYarn'].items():
    row=next((s for s in rows if yarn in s),'')
    vals=[float(n) for n in re.findall(r'(\d+\.\d+)',row)]
    if len(vals)>=3:
     pull.append(vals[0]);record(yarn+' pull',vals[0],total['pullM']);record(yarn+' stock',vals[1],stock[yarn]);record(yarn+' shortage',vals[2] if re.search(r'short|−',row,re.I) else 0,total['shortM'])
    else: record(yarn+' stock row',row,'read visually')
   record('summedMetres',round(sum(pull),2),expect['totalM'])
  issues=[v for v in reads['checks'] if not v['match']]
  if issues:print(name,issues[:3])
  table[name]=reads
 (d/'screen-readback.json').write_text(json.dumps(table,ensure_ascii=False,indent=2)+'\n')
