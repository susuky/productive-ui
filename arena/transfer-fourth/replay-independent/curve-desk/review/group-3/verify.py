"""Read UI records, work files and CSV downloads. No product code or state access."""
from pathlib import Path
from fractions import Fraction as F
import json,re,csv
P=Path
base=P(__file__).resolve().parents[2]
oracle=json.load(open(base/'curve-expectations.json'))
aliases=[e['alias'] for e in next(g for g in json.load(open(base/'comparison.json'))['groups'] if g['group']==3)['entries']]
views=['%dx%d'%tuple(v) for v in json.load(open(base/'review.json'))['viewports']]
tol=F(str(oracle['numericTolerance']))
def readCSV(path):
 with open(path,encoding='utf-8-sig',newline='') as f:
  rows=list(csv.reader(f,strict=True))
 assert rows and all(len(r)==len(rows[0]) for r in rows),str(path)
 return rows[0],[dict(zip(rows[0],r)) for r in rows[1:]]
header,s0=readCSV(base/'original/samples/standards.csv')
headu,u0=readCSV(base/'original/samples/unknowns.csv')
def convert(s):
 return s if isinstance(s,bool) else {'true':True,'false':False}[s]
def standard(row):return row['id'],row['label'],F(str(row['concentration'])),F(str(row['response'])),convert(row['included'])
def unknown(row):return row['id'],row['label'],F(str(row['response']))
def expected(state):
 S=[dict(s) for s in s0]
 if state!='allSix':S[5]['included']='false'
 if state=='correctSecondA1':S[2]['response']='0.54'
 if state=='correctS3':S[3]['response']='0.76'
 return S
def compute(S,U):
 records=list(map(standard,S))
 points=[(x,y) for _,_,x,y,inc in records if inc]
 mx,my=[sum(t)/len(points) for t in zip(*points)]
 b=sum((x-mx)*(y-my) for x,y in points)/sum((x-mx)**2 for x,y in points)
 c=my-b*mx
 return dict(slope=b,intercept=c,residuals={i:y-b*x-c for i,_,x,y,inc in records if inc},unknowns={i:(y-c)/b for i,_,y in map(unknown,U)})
def ref(state):
 r=compute(expected(state),u0)
 for key,t in r.items():
  if isinstance(t,dict):
   for sid,val in t.items():assert val==F(oracle[state][key][sid]),(state,sid)
  else:assert t==F(oracle[state][key]),(state,key)
 return r
def display(value,exact):
 decimals=len(value.partition('.')[2])
 return abs(F(value)-exact)<=F(1,2*10**decimals) and (exact==0 or F(value)!=0)
def screen(path,state):
 txt=path.with_suffix('.txt').read_text()
 aria=path.read_text().replace('−','-').replace('\\"','"')
 rows=[line.strip() for line in aria.splitlines() if line.strip().startswith('- row "')]
 ids=lambda key:[m[1] for line in rows if (m:=re.search(r'\b('+key+r')\b',line))]
 si,ui=ids(r's\d+'),ids(r'u\d+')
 er=[]
 def ck(cond,msg):
  if not cond:er.append(msg)
 out={'state':state,'standards':si,'unknowns':ui,'discrepancies':er}
 ck(si==([] if state in ('empty','unknowns-only') else [s['id'] for s in s0]),'IDs or order, standards')
 if path.stem!='csv-received' or ui:
  ck(ui==([] if state in ('empty','standards-only') else [s['id'] for s in u0]),'IDs or order, unknowns')
 if state in ('empty','unknowns-only'):return out
 if state=='standards-only':state='allSix'
 oracleR=ref(state)
 ck(all(s in txt or s in aria for s in ['mg/L','AU','殘差']),'units')
 eq=re.search(r'y\s*=\s*([\d.]+)\s*x\s*\+\s*([\d.]+)',txt)
 if eq:
  out['equation']=eq[0]
  for i,k in enumerate(('slope','intercept'),1):ck(display(eq[i],oracleR[k]),k)
 else:er.append('equation')
 rowsById={m[1]:line for line in rows if (m:=re.search(r'\b([su]\d+)\b',line))}
 ch=[line.strip() for line in aria.splitlines() if '- checkbox "' in line and re.search(r'\bs\d\b',line)]
 out['included']=incl=[re.search(r'\bs\d\b',line)[0] for line in ch if '[checked]' in line]
 ck(incl==list(oracleR['residuals']),'inclusion')
 out['residuals']={};out['responses']={};out['predictions']={}
 for s in expected(state)+(u0 if ui else []):
  k=s['id'];line=rowsById.get(k,'');label=' '.join(s['label'].split())
  ck(label in line,'label '+k)
  val=re.search(r'編輯 '+k+r' 響應 ([0-9.]+) AU',line)
  if not val:val=re.search(r'textbox "[^\n]*?\b'+k+r'\b[^\n]*?": "([0-9.]+)"',aria)
  if val:out['responses'][k]=val[1]
  ck(val and F(val[1])==F(s['response']),'response '+k)
  if k.startswith('s'):
   ck(re.search(r'\s'+re.escape(s['concentration'])+r'\s',line) is not None,'standard concentration '+k)
   if not convert(s['included']):continue
   category='residuals';values=oracleR['residuals']
  else:category='predictions';values=oracleR['unknowns']
  number=re.search(r'([-+]?\d+(?:\.\d+)?)":?$',line)
  if number:out[category][k]=number[1]
  ck(number and display(number[1],values[k]),category+' '+k)
 return out
def download(path,kind,state):
 r=ref(state)
 er=[]
 def ck(cond,msg):
  if not cond:er.append(msg)
 out={'kind':kind,'state':state,'discrepancies':er}
 if kind=='work':
  v=json.loads(path.read_text(encoding='utf-8-sig'),parse_float=str)
  S,U=v['standards'],v['unknowns']
  out['recordState']={'standards':S,'unknowns':U,'selection':v.get('active',v.get('selection'))}
  ck(list(map(standard,S))==list(map(standard,expected(state))),'work standards')
  ck(list(map(unknown,U))==list(map(unknown,u0)),'work unknowns')
  recomputed=compute(S,U)
  ck(recomputed==r,'recomputed OLS')
  out['recomputed']=recomputed
  fit=v.get('analysis',v.get('fit',{}))
  for k in ('slope','intercept'):
   if k in fit:ck(abs(F(fit[k])-r[k])<=tol,'stored '+k)
  for j,x in enumerate(fit.get('residuals',[])):
   if x is None:continue
   sid,val=(x['id'],x['residual']) if isinstance(x,dict) else (S[j]['id'],x)
   ck(abs(F(val)-r['residuals'][sid])<=tol,'stored residual '+sid)
  for j,x in enumerate(fit.get('concentrations',fit.get('results',[]))):
   sid,val=(x['id'],x['concentration']) if isinstance(x,dict) else (U[j]['id'],x)
   ck(abs(F(val)-r['unknowns'][sid])<=tol,'stored prediction '+sid)
  return out
 heads,rows=readCSV(path)
 out.update(header=heads,rows=rows)
 if kind=='standards':
  ck(heads==header,'header')
  ck(list(map(standard,rows))==list(map(standard,expected(state))),'values incl. labels/order/IDs/inclusion')
 elif kind=='results':
  ck(heads==headu+['concentration'],'header')
  ck(list(map(unknown,rows))==list(map(unknown,u0)),'unknowns labels/order/IDs/responses')
  out['errorsMgL']={};out['decimalPlaces']={}
  for row in rows:
   k=row['id'];n=row['concentration'];e=r['unknowns'][k];delta=abs(F(n)-e);dp=len(n.partition('.')[2])
   out['errorsMgL'][k]=float(delta);out['decimalPlaces'][k]=dp
   ck(delta<=tol,'prediction '+k)
   if e.denominator!=1:ck(dp>=6,'precision '+k)
 return out

def run(a):
 cases={}
 def one(path,kind,state):
  f=P(path)
  try:
   found=(screen(f,state) if kind=='screen' else download(f,kind,state))
  except Exception as ex:found={'state':state,'discrepancies':[repr(ex)]}
  cases[str(f)]=found
  if found['discrepancies']:print(f,found['discrepancies'])
 def pages(d,data):
  for f,state in data.items():one(d/(f+'.aria'),'screen',state)
 def files(d,state,*kinds):
  for kind in kinds or ['standards','results']:
   fs=list((d/kind).glob('*'))
   if len(fs)!=1:print('Missing or multiple:',d,kind);cases[str(d/kind)]={'discrepancies':['missing or multiple']};continue
   one(fs[0],kind,state)
 M='correctS3';E='excludedS5';A='allSix'
 d=P('fixed')/a/views[0]
 pages(d,{'allSix':A,'excludedS5':E,'correctSecondA1':'correctSecondA1','undoSecond':E,'correctS3':M,'local-reload':M})
 files(d/'source',A);files(d/'out',M,'standards','results','work')
 r=d.parent/'csv';pages(r,{'csv-received':M});files(r/'reexport',M,'standards')
 r=d.parent/'fresh';pages(r,{'empty':'empty','standards-only':'standards-only','both':A,'resumed':M});files(r/'raw-reimport',A);files(r/'resumed-out',M)
 r=P('reverse-import')/a/views[0]
 pages(r,{'empty':'empty','unknowns-only':'unknowns-only','both':A,'resumed':M});files(r/'raw-reimport',A)
 for v in views:
  q=P('visual')/a/v
  pages(q,{'imported':A,'active':M})
  if v==views[0]:
   pages(q,{'local-reload':M,'local-reopen':M})
   files(q/'out',M,'standards','results','work')
  if v!=views[0]:
   pages(P('fit-visit')/a/v,{'received-first':M,'restore-action':E,'include-action':A,'allSix-equation':A,'exclude-action':E,'five-equation':E})
  for base in ['receive','transfer']:
   q=P(base)/a/v
   if not (q/'events.json').is_file():continue
   pages(q,{'received-first':M})
   if v==views[0]:
    files(q/'out',M,'standards','results','work')
    pages(q,{'reversed':A if a=='V18' else E})
   else:
    pages(q,{'located':M,'restored':E,'restored-results':E,'allSix':A,'allSix-results':A,'five':E,'five-results':E})
    if a=='V36' and v.startswith('320'):pages(q,{'restored-last':E,'allSix-last':A,'five-last':E})
    files(q/'out',E)
 # Include every original retained download, including unsuccessful attempts.
 for path in P('.').glob('*/'+a+'/*/*/*/*'):
  if not path.is_file() or str(path) in cases:continue
  if path.parent.name not in ('work','standards','results'): continue
  state=A if path.parents[1].name in ('raw-reimport','source') else (E if path.parents[2].name.startswith('3') else M)
  one(path,path.parent.name,state)
 out=P('measurements');out.mkdir(exist_ok=True)
 (out/(a+'.json')).write_text(json.dumps(cases,ensure_ascii=False,indent=2,default=str))
 print(a,len(cases),'cases, downloads',sum('kind' in x for x in cases.values()))
if __name__=='__main__':
 for a in aliases:run(a)

