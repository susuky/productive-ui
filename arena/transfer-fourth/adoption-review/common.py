from pathlib import Path as P
import json,csv,sys,re,copy,os
from fractions import Fraction as F
from collections import Counter,defaultdict
from datetime import datetime,timezone
H=P(__file__).resolve().parent
B=P(os.getenv('BLIND',H.parent/'blind'))
tasks=['checkin-desk','curve-desk','map-rounds']
def read(p):return json.loads(p.read_text(encoding='utf-8-sig'))
def write(p,z):p.write_text(json.dumps(z,ensure_ascii=False,indent=2)+'\n')
def rows(p):
 with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
def now():return datetime.now(timezone.utc).isoformat()
def clone(x):return copy.deepcopy(x)
co,cu,ma=[B/t/'original'/'samples' for t in tasks]
baseC=read(co/'evening.json')
baseM=read(ma/'round.json')
baseS=rows(cu/'standards.csv')
baseU=rows(cu/'unknowns.csv')
p11='已到場，2 人\n請備字幕'
p11phone='已到場，3 人\n已備字幕'
m4='已固定, 留 2 條\n線槽 🌿'
m4phone='已複查，留 1 條\n線槽 🌿'
def curve(k):
 s=clone(baseS)
 if k!='allSix':s[5]['included']='false'
 if k=='correctS3':s[3]['response']='0.76'
 if k=='correctSecondA1':s[2]['response']='0.54'
 points=[(F(r['concentration']),F(r['response'])) for r in s if r['included']=='true']
 n=len(points);x=sum(i for i,j in points)/n;y=sum(j for i,j in points)/n
 a=sum((i-x)*(j-y) for i,j in points)/sum((i-x)**2 for i,j in points)
 b=y-a*x
 residuals={r['id']:F(r['response'])-b-a*F(r['concentration']) for r in s}
 u=[dict(r,concentration=(F(r['response'])-b)/a) for r in baseU]
 return s,u,dict(slope=str(a),intercept=str(b),residuals={i:str(val) for i,val in residuals.items()},unknowns={r['id']:str(r['concentration']) for r in u})
states={k:curve(k) for k in ['allSix','excludedS5','correctSecondA1','correctS3']}
def viewerr(v,ref):
 if v.get('layer')!=ref['layer'] or v.get('zoom')!=ref['zoom'] or len(v.get('center',[]))!=2:return 'layer/zoom/center'
 return max(abs(a-b) for a,b in zip(v['center'],ref['center']))*2**ref['zoom']
def mrows(stage,newid=None):
 a=clone(baseM['points'])
 if stage!='input':a[3].update(name='A-12 接線',note=m4 if stage!='phone' else m4phone,x=365.625,y=435.375,done=stage!='phone')
 if newid:a.append(dict(id=newid,name='備用燈',note='晚場使用',x=180.5,y=150.25,done=False))
 return a
def crows(stage):
 a=clone(baseC['attendees'])
 if stage in ('first','phone','second','third'):a[10].update(checkedIn=True,notes=p11phone if stage in ('phone','third') else p11)
 if stage=='undo12':a[11].update(checkedIn=False,notes='')
 if stage=='second':a[8].update(checkedIn=True,notes='已領證件')
 if stage=='third':a[13].update(checkedIn=True,notes='補發票卡')
 return a
def checkrows(rows,expected,header=False):
 err=[]
 if header and rows and expected and list(rows[0])!=list(expected[0]):err.append('columns')
 if len(rows)!=len(expected):err.append('row count')
 for i,(r,s) in enumerate(zip(rows,expected)):
  for k,e in s.items():
   v=r.get(k)
   if k in ('concentration','response','x','y'):
    try:
     if isinstance(e,F) and k=='concentration':
      ok=abs(F(str(v))-e)<=F(1,10**6) and (e.denominator==1 or re.fullmatch(r'[-+]?\d+\.\d{6,}',str(v)))
     else:ok=F(str(v))==F(str(e))
    except:ok=False
   elif k in ('included','checkedIn','done'):ok=str(v).lower()==str(e).lower()
   else:ok=v==e
   if not ok:err.append(f'{i}/{k} {v!r} expected {e!r}')
 return err

