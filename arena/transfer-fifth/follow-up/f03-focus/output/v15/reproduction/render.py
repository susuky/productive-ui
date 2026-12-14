import ctypes as C, ctypes.util, pathlib, json, collections, re, sys
import xml.etree.ElementTree as ET
P=pathlib.Path
def dll(name):
 return C.CDLL(ctypes.util.find_library(name))
def fn(d,name,restype,*types):
 f=getattr(d,name);f.restype=restype;f.argtypes=types;return f
rsvg=dll('rsvg-2');pix=dll('gdk_pixbuf-2.0');obj=dll('gobject-2.0')
ptr=C.c_void_p;integer=C.c_int;string=C.c_char_p
make=fn(rsvg,'rsvg_handle_new_from_file',ptr,string,ptr)
render=fn(rsvg,'rsvg_handle_get_pixbuf',ptr,ptr)
unref=fn(obj,'g_object_unref',None,ptr)
save=fn(pix,'gdk_pixbuf_savev',integer,ptr,string,string,ptr,ptr,ptr)
read=fn(pix,'gdk_pixbuf_get_pixels',ptr,ptr)
width,height,channels,stride=[fn(pix,'gdk_pixbuf_get_'+s,integer,ptr) for s in ['width','height','n_channels','rowstride']]
def inspect(src):
 ns='{http://www.w3.org/2000/svg}'
 tree=ET.parse(src);root=tree.getroot()
 assert root.tag==ns+'svg'
 ids=[e.get('id') for e in root.iter() if e.get('id') is not None]
 attrs={e.get('id'):e.attrib for e in root.iter() if e.get('id')}
 bad=[(k,v) for e in root.iter() for k,v in e.attrib.items() if re.search(r'(undefined|Infinity|NaN|^null$)',v)]
 f=make(bytes(src),None);assert f
 p=render(f);assert p
 w,h,c,s=width(p),height(p),channels(p),stride(p)
 out=src.with_suffix('.png')
 if out.exists() and 'raster' not in out.name:out=src.with_name(src.stem+'-raster.png')
 assert save(p,bytes(out),b'png',None,None,None)
 data=C.string_at(read(p),s*(h-1)+w*c)
 info={'file':str(src),'raster':str(out),'size':[w,h],'root':[root.get('width'),root.get('height')],'duplicates':[k for k,v in collections.Counter(ids).items() if v>1],'bad':bad,'ids':ids,'layers':[x.text for x in root.findall('./'+ns+'g/'+ns+'title')],'nonempty':bool(any(data[3::4]))}
 if 'tspan' in src.parent.name:
  info['regionSolidPixels']={}
  for label,x0,x1,y0,y1 in [('explicitRect',14,79,20,57),('inheritedRect',98,163,20,57),('Echo',8,92,68,130),('Luna',93,189,68,130)]:
   colors=collections.Counter(data[y*s+x*c:y*s+x*c+4] for y in range(y0,y1) for x in range(x0,x1))
   info['regionSolidPixels'][label]={'orange':colors[b'\xfc\x44\x00\xff'],'blue':colors[b'\x00\x7f\xff\xff']}
  info['fills']={k:v.get('fill') for k,v in attrs.items()}
 if src.stem.startswith('unit') and src.parent.joinpath('record.json').exists():
  t=json.loads(src.parent.joinpath('record.json').read_text())
  exp=next(x for x in t['expected'] if x['tag']==src.stem)
  actual=float(attrs[exp['id']][exp['attr']])
  info['unit']={**exp,'actual':actual,'ok':abs(actual-exp['expected'])<=.011}
 if src.stem in ['identity','positions','rotated','included','freshApplied','redone','group']:info['attrs']=attrs
 unref(p);unref(f)
 return info
base=P(sys.argv[1]) if len(sys.argv)>1 else P('.')
items=[]
for f in sorted(base.glob('*/*/*/*.svg')):
 try:items.append(inspect(f))
 except Exception as e:items.append({'file':str(f),'error':repr(e)})
base.joinpath('renders.json').write_text(json.dumps(items,indent=1,ensure_ascii=False))
abnormal=[x for x in items if x.get('error') or x.get('duplicates') or x.get('bad') or x.get('unit',{}).get('ok') is False or not x.get('nonempty') and not P(x['file']).stem.startswith('blank')]
print('rendered',len(items),'abnormal',len(abnormal),abnormal[:2])
print(next((x for x in items if x['file'].endswith('320/tspanMulti/colored.svg')),None))

