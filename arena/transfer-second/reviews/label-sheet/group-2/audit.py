from pathlib import Path
from PIL import Image,ImageColor
import copy,json,re,sys,xml.etree.ElementTree as ET
def get(f):return json.loads(Path(f).read_text())
def save(f,o):Path(f).write_text(json.dumps(o,ensure_ascii=False,indent=2)+'\n')
aliases=['Q16','Q19','Q13','Q15']
raw=get('../../original/sample.json')
def app(base,index,**edit):
 obj=copy.deepcopy(base)
 obj['pages'][0]['stickers'][index].update(edit)
 return obj
team=app(raw,1,x=111,y=16,text='Studio pass · team B')
guest=app(team,7,x=110,y=108,width=87.5)
rotated=app(team,5,rotation=90)
expected={'original':raw,'team':team,'work':team,'work-after-transfer':team,'overlap':app(team,1,x=96),'margin':app(team,1,x=116),'overlap-undo':team,'margin-undo':team,'rotation':rotated,'rotation-undo':team,'drag':app(team,7,x=112,y=108),'corner':team,'edge':app(team,7,x=102,y=103),'exact':guest,'temporary':app(guest,7,text='Temporary guest'),'temporary-undo':guest,'reopened':guest,'project':guest,'transfer':guest,'continued':app(guest,7,text='Guest B'),'new':get('another.json'),'restored':raw,'after-empty':raw,'base-reopened':raw}
expected['height']=app(raw,7,height=39.5)
expected['height-undo']=raw
for w,h in get('../../review.json')['viewports']:expected[f'verify-{w}x{h}']=team
def compare(got,want):
 d={'counts':[len(p['stickers']) for p in got['pages']],'fullMatch':got==want,'differences':[]}
 for pi,(p,q) in enumerate(zip(got['pages'],want['pages'])):
  if (p['id'],p['name'])!=(q['id'],q['name']):d['differences'].append([pi,'page',p['name'],q['name']])
  for s,t in zip(p['stickers'],q['stickers']):
   for k in set(s.keys())|set(t.keys()):
    if s.get(k)!=t.get(k):d['differences'].append([s['id'],k,s.get(k),t.get(k)])
 return d
def svg_check(filename,sheet):
 root=ET.parse(filename).getroot()
 dims=(root.get('width'),root.get('height'),root.get('viewBox'))
 children=list(root)
 result={'dimensions':dims,'items':[],'count':len(children)}
 for el,s in zip(children,sheet['stickers']):
  w,h=s['width'],s['height']
  tr=[float(x) for x in re.findall(r'-?\d+(?:\.\d+)?',el.get('transform'))]
  rect=el.find('{*}rect');mot=el.find('{*}g')
  text=[''.join(t.itertext()) for t in el.findall('{*}text')]
  fields=[float(rect.get('width')),float(rect.get('height')),rect.get('fill').lower()]
  pattern=[t.tag.split('}')[-1] for t in mot]
  motif={('ellipse',)*8+('circle',):'bloom',('path',):'spark',('path',)*3:'prism',('circle',)*4:'arc'}.get(tuple(pattern),'?')
  checks={'transform':tr==[s['x'],s['y'],s['rotation'],w/2,h/2],'rectangle':fields==[w,h,s['color']],'textAndDate':sorted(text)==sorted([s['text']]+([s['date']] if s['date'] else [])),'motif':motif==s['motif']}
  result['items'].append({'id':s['id'],'transform':tr,'whColor':fields,'labels':text,'motif':motif,'checks':checks})
 result['fullMatch']=dims==('210mm','297mm','0 0 210 297') and len(children)==len(sheet['stickers']) and all(all(i['checks'].values()) for i in result['items'])
 return result
def pdf_check(a,side,sheet):
 info=Path(a,side+'-pdf-info.txt').read_text()
 pages=int(re.search(r'Pages:\s+(\d+)',info)[1])
 size=re.search(r'Page size:\s+([\d.]+) x ([\d.]+)',info)
 mm=[round(float(v)*25.4/72,3) for v in size.groups()]
 text=' '.join(Path(a,side+'-pdf-text.txt').read_text().split())
 im=Image.open(Path(a,side+'-pdf.png')).convert('RGB')
 # Poppler raster at 127 dpi = five pixels per mm. Use each original fill independently.
 o={'pages':pages,'mediaMillimetres':mm,'text':text,'measuredAtDpi':127,'stickerBounds':{}}
 for s in sheet['stickers']:
  x,y,w,h=[s[k] for k in ('x','y','width','height')]
  rc=tuple(round(k*5) for k in (x-2,y-2,x+w+2,y+h+2))
  img=im.crop(rc)
  color=ImageColor.getrgb(s['color'])
  pts=[(idx%img.width,idx//img.width) for idx,c in enumerate(img.get_flattened_data()) if c==color]
  if not pts:
   o['stickerBounds'][s['id']]={'color':s['color'],'problem':'no exact fill'};continue
  xx,yy=zip(*pts)
  seen=[(min(xx)+rc[0])/5,(min(yy)+rc[1])/5,(max(xx)-min(xx)+1)/5,(max(yy)-min(yy)+1)/5]
  delta=round(max(abs(val-ref) for val,ref in zip(seen,(x,y,w,h))),3)
  o['stickerBounds'][s['id']]={'color':s['color'],'observedXYWH':seen,'maxDelta':delta}
 o['allWithinHalfMm']=all(b.get('maxDelta',10)<=.5 for b in o['stickerBounds'].values())
 o['oneA4']=pages==1 and abs(mm[0]-210)<.5 and abs(mm[1]-297)<.5
 return o
for a in aliases:
 d={}
 for n,want in expected.items():
  f=Path(a,n+'.json')
  d[n]=compare(get(f),want) if f.is_file() else {'fullMatch':False,'error':'missing'}
 save(Path(a,'json-audit.json'),d)
 print(a,'JSON exceptions',[(k,x) for k,x in d.items() if not x['fullMatch']])
 svgs={}
 for side,base,i in [('front',guest,0),('spare',guest,1),('rotation',rotated,0),('work-front',team,0),('work-spare',team,1)]:
  f=Path(a,side+'.svg')
  if f.is_file():svgs[side]=svg_check(f,base['pages'][i])
 save(Path(a,'svg-audit.json'),svgs)
 print(a,'SVG',[(k,x['fullMatch']) for k,x in svgs.items()])
 pdfs={}
 for side,i in [('front',0),('spare',1),('spare-only',1)]:
  if Path(a,side+'-pdf.png').is_file():pdfs[side]=pdf_check(a,side,guest['pages'][i])
 save(Path(a,'pdf-audit.json'),pdfs)
 print(a,'PDF',[(k,x['pages'],x['mediaMillimetres'],x['allWithinHalfMm']) for k,x in pdfs.items()])
