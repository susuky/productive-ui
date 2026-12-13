from pathlib import Path
import re,json,subprocess,copy,xml.etree.ElementTree as ET
def jsonfile(p):return json.loads(Path(p).read_text())
def record(p,x):Path(p).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n')
def run(*args):return subprocess.check_output(list(map(str,args))).decode()
def nums(v):return [float(x) for x in re.findall(r'[-+]?(?:\d*\.\d+|\d+)(?:e[-+]?\d+)?',v,re.I)]
def tag(e):return e.tag.split('}')[-1]
def close(A,B,tol=0.00001):return len(A)==len(B) and all(abs(x-y)<=tol for x,y in zip(A,B))
def svg(p,expected):
 root=ET.parse(p).getroot()
 out={'page':[root.get('width'),root.get('height'),root.get('viewBox')],'entries':[],'problems':[]}
 if out['page']!=['210mm','297mm','0 0 210 297']:out['problems'].append('page')
 if len(root)!=len(expected):out['problems'].append('count')
 for s,g in zip(expected,root):
  r,m=g[0],g[1]
  t=nums(g.get('transform','')); w,h=float(r.get('width')),float(r.get('height')); col=r.get('fill')
  ink='#fff9eb' if sum(int(col[i:i+2],16)*k for i,k in zip([1,3,5],[.299,.587,.114]))<145 else '#1e2234'
  texts=[n.text for n in g if tag(n)=='text']; kind='unknown'
  if len(m)==9 and all(tag(e)=='ellipse' and nums(e.get('transform'))==[45*i] and [float(e.get(k)) for k in ['cy','rx','ry']]==[-10,5.1,10] for i,e in enumerate(list(m)[:8])) and tag(m[-1])=='circle' and m[-1].get('fill')==col and m[-1].get('r')=='4.5':kind='bloom'
  elif len(m)==1 and tag(m[0])=='path' and m[0].get('d')=='M0 -20 Q1 -1 20 0 Q1 1 0 20 Q-1 1 -20 0 Q-1 -1 0 -20':kind='spark'
  elif len(m)==3 and all(tag(e)=='path' and nums(e.get('transform'))==[0,9*i] and e.get('d')=='M-19 1 0 -8 19 1 19 7 0 -2 -19 7Z' for i,e in zip([-1,0,1],m)):kind='prism'
  elif len(m)==4 and all(tag(e)=='circle' and float(e.get('r'))==4+5*i and e.get('stroke')==ink and e.get('stroke-width')=='2.6' for i,e in enumerate(m)):kind='arc'
  small=min(w,h);square=w/h<1.35
  mx,my,ms=(w/2,h*.32,small*.48/40) if square else (w-small*.42,h/2,small*.66/40)
  fields={'positionRotation':t==[s['x'],s['y'],s['rotation'],s['width']/2,s['height']/2],'size':[s['width'],s['height']]==[w,h],'color':col==s['color'],'motif':kind==s['motif'] and m.get('fill')==ink and close(nums(m.get('transform')),[mx,my,ms]),'textDate':texts==[x for x in [s['text'],s['date']] if x] and all(n.get('fill')==ink for n in g if tag(n)=='text')}
  out['entries'].append({'id':s['id'],'xyAngleLocalCenter':t,'mm':[w,h],'color':col,'motif':kind,'textDate':texts,'fields':fields})
  for k,v in fields.items():
   if not v:out['problems'].append(s['id']+' '+k)
 return out
def pdf(p,expected):
 info=run('pdfinfo',p)
 p.with_suffix('.pdfinfo').write_text(info)
 n=int(re.search(r'Pages:\s+(\d+)',info)[1])
 dims=nums(re.search(r'Page size:\s+(.+?) pts',info)[1])
 result={'pages':n,'points':dims,'mm':[round(v*25.4/72,3) for v in dims],'render':[],'problems':[]}
 if n!=1 or '(A4)' not in info:result['problems'].append('paper')
 run('pdftotext','-layout',p,p.with_suffix('.pdf.txt'))
 for i in range(1,n+1):
  base=p.parent/(p.stem+'-pdf-'+str(i))
  run('pdftoppm','-f',i,'-l',i,'-singlefile','-png','-r',85,p,base)
  vect=base.with_suffix('.svg')
  run('pdftocairo','-f',i,'-l',i,'-svg',p,vect)
  page=ET.parse(vect).getroot()
  paths=[]
  for e in page.iter():
   if tag(e)!='path' or not e.get('fill','').startswith('rgb('):continue
   color='#'+''.join('%02x'%round(c*255/100) for c in nums(e.get('fill')))
   if color not in [s['color'] for s in expected]:continue
   coords=nums(e.get('d')); xs=coords[::2]; ys=coords[1::2]
   mm=[round(v*25.4/72,4) for v in [min(xs),min(ys),max(xs)-min(xs),max(ys)-min(ys)]]
   if mm[2]>25 and mm[3]>25:paths.append({'color':color,'xywhMM':mm})
  result['render'].append({'page':i,'image':str(base)+'.png','vector':str(vect),'shapes':paths})
  if len(paths)!=len(expected):result['problems'].append('shape count')
  for rect,s in zip(paths,expected):
   exp=[s[k] for k in ['x','y','width','height']]
   rect['expected']=exp
   rect['deltaMM']=[round(g-e,4) for g,e in zip(rect['xywhMM'],exp)]
   if rect['color']!=s['color'] or not close(rect['xywhMM'],exp,.1): result['problems'].append(s['id'])
 return result
o=jsonfile('../../original/sample.json')
def change(base,**edits):
 target=copy.deepcopy(base)
 for page in target['pages']:
  for s in page['stickers']:
   if s['id'] in edits:s.update(edits[s['id']])
 return target
team=change(o,**{'studio-21':dict(x=111,y=16,text='Studio pass · team B')})
drag=change(team,guest=dict(x=105,y=109))
edge=change(drag,guest=dict(x=102.5))
final=change(team,guest=dict(x=110,y=108,width=87.5,height=39.5))
rot=change(final,info=dict(rotation=90))
expected={'initial':o,'team':team,'overlap':change(team,**{'studio-21':{'x':100}}),'overlap-undo':team,'outside':change(team,**{'studio-21':{'x':117}}),'outside-undo':team,'guest-drag':drag,'guest-edge':edge,'edge-undo':drag,'info-90':rot,'spare-date':change(final,entry={'date':'2028-08-12'}),'phone-edit':change(final,guest={'width':86.5}),'new':jsonfile('tests2/new.json')}
for k in 'guest-fields guest-reopen info-undo front spare spare-undo spare-reopen restored returned imported phone-undo phone-reopened'.split():expected[k]=final
def diff(want,got,path=''):
 if isinstance(want,dict) and isinstance(got,dict):
  return [d for k in sorted(set(want)|set(got)) for d in diff(want.get(k),got.get(k),path+'/'+str(k))]
 if isinstance(want,list) and isinstance(got,list) and len(want)==len(got):return [d for i,(x,y) in enumerate(zip(want,got)) for d in diff(x,y,path+'/'+str(i))]
 return [] if want==got else [{'field':path,'expected':want,'actual':got}]

if __name__=='__main__':
 import sys
 for a in sys.argv[1:] or ['Q07','Q05','Q30','Q04']:
  d=Path('tests2',a);report={'json':{},'svg':{},'pdf':{},'matrix':[],'missing':[]}
  def compare(p,want):
   got=jsonfile(p);dx=diff(want,got)
   report['json'][str(p)]={'idOrder':[[s['id'] for s in page['stickers']] for page in got['pages']],'differences':dx}
  def inspect_svg(p,doc,state):
   page=doc['pages'][state]['stickers']
   data=svg(p,page)
   if '-printed' not in p.stem:
    actual=jsonfile(p.with_name(p.stem+'-standalone.json'))
    if actual['contentType']!='image/svg+xml' or len(actual['items'])!=len(page):data['problems'].append('standalone')
   report['svg'][str(p)]=data
  for v in jsonfile('../../review.json')['viewports']:
   key=a+'-'+'x'.join(map(str,v));root=Path('continue-fix' if key=='Q07-1440x900' else 'continue',key)
   compare(root/'both.json',team)
   inspect_svg(root/'front.svg',team,0)
   if (root/'spare.svg').exists():inspect_svg(root/'spare.svg',team,1)
   seq=jsonfile(root/'route.json');snap=Path('visual-fix' if a=='Q04' and v[0]==390 else 'visual',key)
   shortlist=snap/('stickers.aria' if a=='Q04' and v[0]<1000 else 'start.aria')
   rows=shortlist.read_text().splitlines()
   report['matrix'].append({'viewport':v,'input':[r for op,r in seq if op=='input'],'undo':[r for op,r in seq if op=='undo result'],'downloads':[r for op,r in seq if op=='download'],'studioChoices':[r.strip() for r in rows if 'button "Studio pass' in r and '2027-03-2' in r],'screen':str(snap/'edited.png')})
  for event,x in [('touch-move',104),('touch-right-edge',99),('touch-undo',104)]:
   compare(Path('focus',a+'-390x844',event+'.json'),change(team,guest={'x':x,'y':108}))
  for root in [Path('tests',a),d]:
   for k,want in expected.items():
    if (root/(k+'.json')).exists():compare(root/(k+'.json'),want)
    elif root==d and k not in ['new','restored','returned']:report['missing'].append(k)
   inspect_svg(root/'info.svg',rot,0)
  for name in ('edited','original'):
   root=Path('revisit',a,name);doc=final if name=='edited' else o
   for k in ['before','new','restored','returned']:compare(root/(k+'.json'),expected['new'] if k=='new' else doc)
  for root,k,state in [(d,'front',0),(d,'spare',1),(Path('revisit',a,'edited'),'spare',1)]:
   if root==d:inspect_svg(root/(k+'.svg'),final,state)
   inspect_svg(root/(k+'-printed.svg'),final,state)
   p=root/(k+'.pdf');report['pdf'][str(p)]=pdf(p,final['pages'][state]['stickers'])
  record('verified-'+a+'.json',report)
  print(a,'missing',report['missing'],'counts',[(k,len(report[k])) for k in ('json','svg','pdf')])
  for k in ('json','svg','pdf'):
   for p,r in report[k].items():
    errors=r.get('differences',r.get('problems',[]))
    if errors:print(p,errors)
  print('fivesize',[(len(m['studioChoices']),m['undo']) for m in report['matrix']])

