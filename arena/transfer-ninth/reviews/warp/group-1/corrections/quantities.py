from pathlib import Path
from collections import Counter
import json,csv,re,sys
ref=json.load(open('../../judging/reference.json'))
cones={r['yarn']:float(r['metres']) for r in csv.DictReader(open('../../original/cones.csv'))}
def read(p):return json.loads(p.read_text())
def save(p,r):p.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def pairs(t,exp):
  return [t,exp,t==exp]
def quantities(q,k):
  r=ref[k]['result']
  check={}
  for code,y in r['byYarn'].items():
    row=next((t for t in q['rows'] if code in t),None)
    if row:
      vals=[float(f) for f in re.findall(r'\b\d+(?:\.\d+)?\b',row.split(code,1)[1])]
      pull,available,balance=(vals[-3:] if len(vals)>=3 else [None]*3)
      short=('short' in row.lower() or '−' in row or bool(re.search(r'-\d',row)))
      check[code]={'observed':row,'pull':pairs(pull,y['pullM']),'stock':pairs(available,cones[code]),'balanceMagnitude':pairs(balance,round(abs(cones[code]-y['pullM']),2)),'short':pairs(short,y['shortM']>0)}
    else:
      check[code]={'missingRow':row}
  sumM=round(sum((v.get('pull',[0])[0] or 0) for v in check.values()),2)
  label=' '.join(q['body'].split())[:270]
  metrics={t:r[t] for t in ['ends','widthCm','woundPerEndCm']}
  match={}
  for key,val in metrics.items():
    match[key]=bool(re.search(r'(?<![.\d])'+re.escape(str(val).removesuffix('.0'))+r'(?![.\d])',label))
    if key=='woundPerEndCm' and f"{val/100:.2f} m" in label:match[key]=True
    if key=='widthCm' and k=='extra' and '39.38' in label:match[key]=True
  ok=all((len(v)==5 and all(a[2] for k,a in v.items() if k!='observed')) for v in check.values()) and sumM==r['totalM'] and all(match.values())
  return dict(reference=k,header=label,expected=metrics,match=match,rows=check,totalM=pairs(sumM,r['totalM']),matches=ok)
cases={'W03-W04-stock':'Breakwater','W05-edit':'edited','W06-added':'extra','W06-undo':'extra','W07-resume':'edited','W09-reopen':'received','W11-dusk':'Dusk','W12-resume':'Steps'}
for a in sys.argv[1:]:
 for d in sorted(Path('corrections/center',a).glob('*x*')):
  out={}
  for stem,k in cases.items():
   f=d/(stem+'.json')
   if not f.exists(): print(d,'absent',stem);continue
   q=read(f)
   rec=quantities(q,k)
   out[stem]=rec
   if not rec['matches']:print(d,stem,rec['header'][:155],rec['match'],[code for code,row in rec['rows'].items() if len(row)!=5 or any(not v[2] for k,v in row.items() if k!='observed')])
  actions=list(map(json.loads,(d/'actions.ndjson').read_text().splitlines()))
  counts=Counter(r[1] for r in actions)
  counts['Tab navigation']=sum(r[4] for r in actions if r[1]=='keyboardTarget')
  fields={f.name:read(f)['errors'] for f in sorted(d.glob('*-fields.json'))}
  print(d,len(fields),'逐欄',[(f,e) for f,e in fields.items() if e],sum(t['matches'] for t in out.values()),'用量',dict(counts))
  save(d/'readback.json',dict(quantities=out,fields=fields,actions=counts,trace='actions.ndjson',notation='[實際值, 工坊值, 是否相同]，不足符號單列。總米數依畫面各紗取用量加總。'))

