from pathlib import Path as P
import csv,json,re,math
from fractions import Fraction as F
def source(p):return P(__file__).parent/p if str(p).startswith('../../') else P(p)
def load(p):return json.loads(source(p).read_text(encoding='utf-8'))
def save(p,data):P(p).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def csvrows(p):
 with open(source(p),encoding='utf-8-sig',newline='') as f: return list(csv.reader(f,strict=True))
oracle=load('../../curve-expectations.json')
sizes=['%sx%s'%tuple(s) for s in load('../../review.json')['viewports']]
aliases=['V02','V06','V08','V24']
headers,*std=csvrows('../../original/samples/standards.csv')
uheaders,*unk=csvrows('../../original/samples/unknowns.csv')
def raw(state):
 rows=[r[:] for r in std]
 if state!='allSix': rows[5][4]='false'
 if state=='correctS3':rows[3][3]='0.76'
 if state=='correctSecondA1':rows[2][3]='0.54'
 return rows
def fit(rows,unknown):
 active=[(F(str(r[2])),F(str(r[3]))) for r in rows if str(r[4]).lower()=='true']
 n=len(active);mx=sum(x for x,y in active)/n; my=sum(y for x,y in active)/n
 m=sum((x-mx)*(y-my) for x,y in active)/sum((x-mx)**2 for x,y in active);b=my-m*mx
 residuals={r[0]:F(str(r[3]))-m*F(str(r[2]))-b for r in rows if str(r[4]).lower()=='true'}
 results={r[0]:(F(str(r[2]))-b)/m for r in unknown}
 return dict(slope=str(m),intercept=str(b),residuals={k:str(v) for k,v in residuals.items()},unknowns={k:str(v) for k,v in results.items()})
states=['allSix','excludedS5','correctSecondA1','correctS3']
def expected(s):return [F(a) for a in oracle[s]['unknowns'].values()]
def close(x,y):return abs(F(str(x))-F(str(y)))<=F(str(oracle['numericTolerance']))
def records(actual,reference,kind):
 errors=[]
 if len(actual)!=len(reference):errors.append('row count')
 for i,(r,ref) in enumerate(zip(actual,reference)):
  if len(r)!=len(ref):errors.append('field count at '+str(i));continue
  for col,(a,b) in enumerate(zip(r,ref)):
   if col<2:ok=a==b
   elif kind=='standards' and col==4:ok=str(a).lower()==b
   else:ok=F(str(a))==F(str(b))
   if not ok:errors.append([i,col,a,b])
 return errors
def parsefile(p):
 tag=p.parent.name
 s='correctS3'
 if tag.startswith('both-'):s='allSix'
 if p.parts[0]=='numeric':
  s=tag.split('-')[0];s='excludedS5' if s=='reverted' else s
 if p.parts[0] in ('touch','touch-retry','receive','received-retry') and p.parts[2]!=sizes[0]:s='excludedS5'
 errs=[]
 out={'state':s,'errors':errs}
 if p.suffix=='.csv':
  header,*rows=csvrows(p);kind='standards' if tag.endswith('standards') else 'results'
  out.update(kind=kind,header=header,rows=rows)
  required=headers if kind=='standards' else uheaders+['concentration']
  if header!=required:errs.append(['header',header])
  if any(len(row)!=len(required) for row in rows):errs.append('column count')
  if kind=='standards':errs.extend(records(rows,raw(s),kind))
  else:
   errs.extend(records([r[:3] for r in rows],unk,kind))
   out['absErrorMgL']=[];out['decimalPlaces']=[]
   for r,v in zip(rows,expected(s)):
    value=r[3];places=len(value.partition('.')[2].split('e')[0]);out['decimalPlaces'].append(places)
    out['absErrorMgL'].append(float(abs(F(value)-v)))
    if not close(value,v):errs.append(['concentration',r[0],value,str(v)])
    if v.denominator!=1 and places<6:errs.append(['precision',r[0],value])
 elif p.suffix=='.json':
  j=load(p);rs=[[r[k] for k in headers] for r in j['standards']];us=[[r[k] for k in uheaders] for r in j['unknowns']]
  errs.extend(records(rs,raw(s),'standards'));errs.extend(records(us,unk,'unknowns'))
  calc=fit(rs,us)
  out.update(kind='work',standards=rs,unknowns=us,derived=calc,undoCount=len(j.get('undo',[])),selection=j.get('selected',j.get('selection')),name=j.get('name'))
  if calc!=fit(raw(s),unk):errs.append('derived results')
  if 'analysis' in j:
   analysis=j['analysis'];out['stored']=analysis
   if not all(close(analysis[k],oracle[s][k]) for k in ['slope','intercept']):errs.append("stored coefficients")
   if 'residuals' in analysis:
    for ix,y in enumerate(analysis['residuals'][:5]):
     if not close(y,oracle[s]['residuals']['s'+str(ix)]):errs.append('stored residual '+str(ix))
   predictions=analysis.get('concentrations',[r['concentration'] for r in analysis.get('results',[])])
   if predictions and (len(predictions)!=3 or not all(close(x,y) for x,y in zip(predictions,expected(s)))):errs.append('stored predictions')
 elif p.suffix=='.svg':
  data=load('chart/parsed.json')['data'];out.update(kind='chart',opened='chart/opened.png',render=data)
  if data['root']!='svg' or data['paths']==0 or not all(t in ' '.join(data['text']) for t in ['0.0206','0.1','殘差','mg/L','AU']):errs.append('SVG rendering')
 else:errs.append('unsupported native artifact')
 return out
def numbers(text):return re.findall(r'(?<!\w)[+-]?\d+(?:\.\d+)?(?!\w)',text.replace("−","-"))
def displays(value,ref):
 abserr=abs(F(value)-F(ref));places=len(value.partition('.')[2]);return abserr<=min(F(1,2*10**places),F(1,10000))
def inspect_ui(p,s,with_unknowns=True):
 t=P(p).read_text();errs=[]
 def mismatch(msg):errs.append(msg)
 rows=[line.strip()[7:].split(' 編輯')[0].rstrip('":').replace('\\"','"') for line in t.splitlines() if line.strip().startswith('- row "')]
 stdrows=[r for r in rows if re.search(r'\bs[0-5]\b',r)]
 unkrows=[r for r in rows if re.search(r'\bu0[1-3]\b',r)]
 if len(stdrows)!=6:mismatch('standard count '+str(len(stdrows)))
 if len(unkrows)!=(3 if with_unknowns else 0):mismatch('unknown count '+str(len(unkrows)))
 if not all(unit in t for unit in ['mg/L','AU','殘差']):mismatch('units or residuals')
 mm=re.search(r'y = ([\d.]+)x \+ ([\d.]+)',t) or re.search(r'text: = ([\d.]+)\s+- emphasis: x\s+- text: \+ ([\d.]+)',t)
 if mm:
  m,b=mm.groups()
  if not displays(m,oracle[s]['slope']) or not displays(b,oracle[s]['intercept']):mismatch(['fit',m,b])
 else:m=b=None;mismatch('no visible fit')
 seen={};pred={}
 for row,ref in zip(stdrows,raw(s)):
  id,label,conc,resp,inc=ref;included=inc=='true'
  if id not in row or label.replace('\n',' ') not in row:mismatch(['id/label',id,row])
  check=next((l for l in t.splitlines() if '- checkbox ' in l and id in l),'')
  if not check or ('[checked]' in check)!=included:mismatch(['included',id,check])
  cols=numbers(row.replace(label.replace('\n',' '),''))
  rd=cols.pop() if included else None
  if included and not displays(rd,oracle[s]['residuals'][id]):mismatch(['residual',id,rd])
  if not all(F(x)==F(y) for x,y in zip(cols[-2:],[conc,resp])) or len(cols)<2:mismatch(['values',id,cols])
  seen[id]=dict(concentration=cols[-2],response=cols[-1],included='[checked]' in check,residual=rd)
 for row,ref in zip(unkrows,unk):
  id,label,resp=ref
  if id not in row or label.replace('\n',' ') not in row:mismatch(['id/label',id,row])
  cols=numbers(row)
  if len(cols)<2 or F(cols[-2])!=F(resp) or not displays(cols[-1],oracle[s]['unknowns'][id]):mismatch(['predictions',id,cols])
  pred[id]=cols[-1]
 return dict(state=s,slope=m,intercept=b,standards=seen,predictions=pred,errors=errs)
def desktop(a):return P('retry' if a=='V02' else 'views')/a/sizes[0]
def receive(a,sz):return P('received-retry' if a in ['V02','V24'] else 'receive')/a/sz
def touch(a,sz):return P('touch-retry' if a=='V06' and sz=='320x568' else 'touch')/a/sz
def main():
 files={};screens={};exact={}
 for s in states:
  exact[s]=fit(raw(s),unk)
  for key,val in exact[s].items():
   if isinstance(val,dict):assert all(F(v)==F(oracle[s][key][k]) for k,v in val.items())
   else:assert F(val)==F(oracle[s][key])
 for p in sorted(P('.').glob('**/native/*/*')):
  if p.parts[0].startswith('replay.'):continue
  try:files[str(p)]=parsefile(p)
  except Exception as e:files[str(p)]={'errors':[str(e)]}
 def observe(folder,tag,s,with_unknowns=True):
  p=str(folder/(tag+'.txt'))
  try:screens[p]=inspect_ui(p,s,with_unknowns)
  except Exception as e:screens[p]={'errors':[str(e)]}
 for a in aliases:
  for s in states:observe(P('numeric')/a,s,s)
  observe(P('numeric')/a,'reverted','excludedS5')
  for sz in sizes:
   for label,s in [('allSix','allSix'),('excludedS5','excludedS5'),('active','correctS3')]:observe(P('views')/a/sz,label,s)
   observe(receive(a,sz),'received-first','correctS3')
   if sz!=sizes[0]:
    for base in [receive(a,sz),touch(a,sz)]:
     for label,s in [('received-first','correctS3'),('back-70','excludedS5'),('allSix','allSix'),('excludedS5','excludedS5')]:
      for name in ([label] if label=="received-first" else [label,label+"-predictions",label+"-fit"]):observe(base,name,s)
  for label,s in [('revert-s3','excludedS5'),('correctSecondA1','correctSecondA1'),('revert-s2','excludedS5'),('correctS3','correctS3'),('reloaded','correctS3'),('reopened','correctS3')]:observe(desktop(a),label,s)
  blank=P('other-retry')/a/'empty-1440x900'
  t=(blank/'empty.txt').read_text()
  screens[str(blank/'empty.txt')]={'state':'empty','errors':['nonempty'] if re.search(r'- row ".*?\b(?:s[0-5]|u0[123])\b',t) else []}
  observe(blank,'standards-only','allSix',False)
  observe(blank,'both-original','allSix');observe(blank,'received-first','correctS3')
  observe(P('return')/a,'undo-receive','excludedS5' if a in ('V02','V08') else 'allSix')
  observe(P('return')/a,'redo-receive','correctS3')
 for name,obj in [('native',files),('screens',screens)]:
  problems={k:v['errors'] for k,v in obj.items() if v['errors']}
  print(name,len(obj),'errors',len(problems),list(problems.items())[:3])
  save(name+'.json',obj)
 save('recomputed.json',exact)
if __name__=='__main__':main()
