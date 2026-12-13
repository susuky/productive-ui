from pathlib import Path
import json
import xml.etree.ElementTree as ET
import gi,cairo
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
out=Path('renders')
out.mkdir(exist_ok=True)
def inspect(path):
 root=ET.parse(path).getroot()
 assert root.tag=='{http://www.w3.org/2000/svg}svg'
 ids=[q.get('id') for q in root.iter() if q.get('id')]
 width,height=map(lambda k:int(float(root.get(k))),('width','height'))
 handle=Rsvg.Handle.new_from_file(str(path))
 canvas=cairo.ImageSurface(cairo.FORMAT_ARGB32,width,height)
 context=cairo.Context(canvas)
 view=Rsvg.Rectangle()
 view.x=0
 view.y=0
 view.width=width
 view.height=height
 assert handle.render_document(context,view)
 canvas.flush()
 canvas.write_to_png(str(out/(path.stem+'.png')))
 data=canvas.get_data()
 def px(x,y):
  b,g,r,a=data[y*canvas.get_stride()+4*x:y*canvas.get_stride()+4*x+4]
  return ('#%02X%02X%02X'%(r,g,b)) if a==255 else ('rgba %d,%d,%d,%d'%(r,g,b,a))
 samples={k:px(x,y) for k,(x,y) in zip(['brick','button','flag','dart','kite'],[(38,29),(109,28),(168,30),(188,30),(72,58)]) if x<width and y<height}
 def tag(q): return q.tag.rsplit('}',1)[-1]
 items=[dict(tag=tag(q),**q.attrib,**({'str':''.join(q.itertext()),'spans':[dict(c.attrib,str=c.text) for c in q]} if tag(q)=='text' else {})) for q in root.iter() if tag(q) not in ['svg','title','tspan']]
 return {'size':[width,height],'layers':[q.text for q in root.findall('./{*}g/{*}title')],'items':items,'duplicate':[k for k in set(ids) if ids.count(k)>1],'samples':samples}
files={}
errors=[]
for path in sorted(Path('native').glob('*')):
 try:
  files[path.name]=inspect(path) if path.suffix=='.svg' else json.loads(path.read_text())
 except Exception as ex:errors.append([path.name,str(ex)])
tests=[]
def check(name,ok,details=None):
 tests.append(dict(case=name,ok=bool(ok),details=details))
 if not ok:print('READBACK',name,details)
def byid(v,k):return next((q for q in v['items'] if q.get('id')==k),{})
for w in [1440,390,320]:
 def file(test,action,run='r1',ext='svg'):return files[f'{run}-{test}-{w}-{action}.{ext}']
 native=file('palette','fill')
 check(f'{w} 雙選填色',native['samples']['brick']==native['samples']['button']=='#CD390B' and native['samples']['flag']=='#7DC19E' and native['samples']['dart']=='#384947',native['samples'])
 check(f'{w} 筆畫',byid(native,'brick')['stroke']=='#af3388' and byid(native,'brick')['stroke-width']=='2')
 other=file('palette','imported')
 check(f'{w} 異機改色',other['samples']['button']=='#707F30' and other['samples']['brick']=='#CD390B',other['samples'])
 check(f'{w} 色票 JSON',file('palette','swatches',ext='json')=={'name':'Garnet Pier','colors':['#707F30','#CD390B']})
 for k,layers,size in [('empty',['Layer 1'],[640,480]),('A',['Garden'],[240,160]),('backA',['Garden'],[240,160]),('backAas',['Garden'],[240,160]),('forthB',['Air Blue','Flying'],[168,127]),('forthBsave',['Air Blue','Flying'],[168,127]),('editB',['Air Blue','Flying'],[168,127])]:
  z=file('cycle',k,'r3')
  check(f'{w} {k} 圖層尺寸',z['size']==size and z['layers']==layers,[z['size'],z['layers']])
  if k in ('backA','backAas'):check(f'{w} {k} 已移',byid(z,'brick')['x']=='17')
  if k=='editB':check(f'{w} {k} 可續編',byid(z,'kite')['cy']=='59')
 for method in ['cancel','emptyChoice']:
  check(f'{w} {method} 內容保留',byid(file(method,'afterCancel','r3'),'brick')['y']=='16')
 check(f'{w} 新檔',not byid(file('blank','new','r3'),'brick') and file('blank','new','r3')['layers']==['Layer 1'])
 check(f'{w} 新圖層與線',file('layers','layers')['layers']==['Garden','Aviary 2'] and any(q['tag']=='line' for q in file('layers','layers')['items']))
 check(f'{w} 繪圖',any(q['tag']=='line' for q in file('drawing','shapes')['items']) and any(q['tag']=='rect' and q.get('width')=='44' and q.get('height')=='35' for q in file('drawing','shapes')['items']))
 check(f'{w} 輸入重開續編',byid(file('typing','continued'),'ink')['str']=='FLarkspu70!' and any(q.get('str')=='xZea3l島' for q in file('typing','continued')['items']))
 for k,text in [('board','Lark坡'),('again','Lark坡'),('againM','Lark坡'),('ctrlY','Lark雪'),('insideCtrlY','Lark雪'),('insideMetaShift','Lark雪')]:
  got=byid(file(k,'result' if k in ['board','again','againM'] else 'redo'),'ink').get('str')
  check(f'{w} {k} 重做',got==text,got)
 for k in ['shift','mac','macY']:
  z=file(k,'result')
  check(f'{w} {k} 回畫布重做',byid(z,'ink').get('str')=='Lark坡',[z['size'],z['layers'],byid(z,'ink').get('str')])
 g=file('groupColor','unexpected')
 check(f'{w} 取消群組應保留原色',g['samples']['flag']=='#7DC19E' and g['samples']['dart']=='#384947',g['samples'])
 for k in ['explicit','verse','relative']:
  batch='r3' if k=='relative' and w==1440 else 'r2'
  e=byid(file(k,'translated',batch),k)
  moved=byid(file(k,'further',batch),k)
  check(f'{w} {k} 續移',e.get('transform')=='matrix(1 0 0 1 11 11)' and moved.get('transform')=='matrix(1 0 0 1 10 11)',[e.get('transform'),moved.get('transform')])
  if k=='explicit':check(f'{w} 逐字座標',e['x']=='31 52 72 98' and e['y']=='77 79 81 78',[e['x'],e['y']])
  else:check(f'{w} {k} 多行',len(e['spans'])==2,e['spans'])
 for target,id in [('oldTide','tide'),('oldBell','bell'),('newRelative','relative'),('newVerse','verse'),('plainList','explicit')]:
  input_file=Path(f'../output/v11/native/layout2-{id}-{w}/translated.svg') if target.startswith('old') else Path(f'native/r2-{id}-{w}-translated.svg')
  expected=next(q for q in ET.parse(input_file).getroot().iter() if q.get('id')==id)
  z=byid(file(target,'plain'),id)
  check(f'{w} {id} 純導航另存',z['str'].strip()==''.join(expected.itertext()).strip() and z['spans']==[dict(c.attrib,str=c.text) for c in expected] and z['x']==expected.get('x') and z['y']==expected.get('y'),[z['str'],z['spans']])
  if id!='explicit':
   prefix=id if target.startswith('old') else id+'Nav'
   restored=byid(file(prefix,'restored'),id)
   check(f'{w} {id} 編輯撤銷恢復',restored['spans']==z['spans'] and restored['x']==z['x'] and restored['y']==z['y'])
   mod=byid(file(prefix,'modified'),id)
   check(f'{w} {id} 真編輯新增J',mod['str'].endswith('J'),[mod['str'],mod['spans']])
duplicates=[(k,v['duplicate']) for k,v in files.items() if v.get('duplicate')]
report=dict(svg=sum(k.endswith('svg') for k in files),json=sum(k.endswith('json') for k in files),errors=errors,duplicates=duplicates,tests=tests,downloads=files)
Path('readback.json').write_text(json.dumps(report,ensure_ascii=False,indent=1))
print('READ',report['svg'],report['json'],'XML or rendering errors',errors,'duplicate XML ids',duplicates,'checked',len(tests),'failed',sum(not t['ok'] for t in tests))
