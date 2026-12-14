from pathlib import Path
import json,re,sys
def load(f):
 return json.loads(Path(f).read_text())
def save(f,d):
 Path(f).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
ref=load('../../judging/reference.json')
checks={'W01':'Breakwater','W02-wide':'wide','W02-undo':'Breakwater','W03-setup':'Breakwater','W04-stock':'Breakwater','W05':'edited','W05-stock':'edited','W06-added':'extra','W06-stock':'extra','W06-removed':'edited','W06-restored':'extra','W06-restored-stock':'extra','W06-final':'edited','W07-reopened':'edited','W07-setup':'edited','W07-stock':'edited','W08-import':'edited','W09-reopened':'received','W09-stock':'received','W11-Dusk':'Dusk','W11-stock':'Dusk','W12-reopened':'Steps','W12-stock':'Steps'}
for a in sys.argv[1:]:
 for d in sorted(Path('functional',a).glob('*x*')):
  allObs=[]; issues=[]
  for step,case in checks.items():
   f=d/(step+'.txt')
   if not f.exists():issues.append('missing '+step);continue
   s=f.read_text()
   lines=[l.strip() for l in s.splitlines() if ('row "' in l or 'short' in l or 'definition:' in l or re.search(r'm?cm .*ends|m total|Total yarn|Length / end| / end|[Ee]nds × |\[selected\]|textbox "(Sett|Cloth|Pieces|Gap|Take-up|Loom|Repeats?)|spinbutton "(Sett|Cloth|Pieces|Gap|Take-up|Loom|Repeats?)|img "|Change yarn for stripe|Stripe \d yarn,|textbox "(Stripe \d ends|Ends for stripe)|spinbutton "Stripe \d ends"',l))]
   obs=dict(step=step,input=case,screen=lines)
   if step.endswith('-stock'):
    totals=ref[case]['result'];rows=[l for l in lines if 'row "' in l]
    for code,t in totals['byYarn'].items():
     match=[l for l in rows if code in l];needle=f"{t['pullM']:.2f}"
     if not any(needle in l for l in match):issues.append((step,code,needle,match))
     if t['shortM'] and f"{t['shortM']:.2f}" not in s:issues.append((step,code,'short'))
   if step in ['W01','W02-wide','W02-undo','W05','W06-added','W06-removed','W06-restored','W06-final','W07-reopened','W08-import','W09-reopened','W11-Dusk','W12-reopened']:
    wanted=ref[case if case!='wide' else 'Breakwater']['card']['stripes']
    want=[(x['yarn'],x['ends']) for x in wanted]
    if case=='wide':want[2]=('T11',8)
    yarns=re.findall(r'(?:option "[^"\n]*?([A-Z]\d\d)" \[selected\]|button "(?:Stripe \d+ yarn,|Change yarn for stripe \d+,)[^"\n]*?([A-Z]\d\d)")',s)
    nums=re.findall(r'(?:textbox|spinbutton) "(?:Stripe \d+ ends|Ends for stripe \d+)": "(\d+)"',s)
    vals=list(zip([x or y for x,y in yarns],map(int,nums)))
    obs['readStripes']=vals
    if vals!=want:issues.append((step,vals))
    n=ref[case]['result']['ends'] if case!='wide' else 240
    if not re.search('(?<![.0-9])'+str(n)+'(?=[^0-9.]|$)',s):issues.append((step,n))
   allObs.append(obs)
  save(d/'ui-readback.json',allObs)
  print(d,'matches',len(allObs),'compare manually',issues)

