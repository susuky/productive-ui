import json,pathlib,xml.etree.ElementTree as ET,gi,math,cairo,os,collections
gi.require_version("Rsvg","2.0")
from gi.repository import Rsvg
P=pathlib.Path
os.chdir(P(__file__).resolve().parent)
rows=[];out=P("rsvg")
out.mkdir(exist_ok=True)
for f in sorted(P('.').glob('**/*.svg')):
 item={'file':str(f)}
 try:
  xml=ET.parse(f).getroot()
  ids=[e.get('id')for e in xml.iter() if e.get('id')]
  dup=[x for x,n in collections.Counter(ids).items() if n>1]
  assert not dup,dup
  assert not any(t in f.read_text() for t in ['NaN','Infinity','undefined'])
  h=Rsvg.Handle.new_from_file(str(f))
  ok,w,ht=h.get_intrinsic_size_in_pixels();assert ok and w>0 and ht>0
  size=Rsvg.Rectangle();size.x=0;size.y=0;size.width=w;size.height=ht
  surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,math.ceil(w),math.ceil(ht))
  h.render_document(cairo.Context(surface),size)
  surface.flush()
  pix=bytes(surface.get_data())
  assert any(pix[3::4])
  colors=collections.Counter(pix[i:i+3][::-1].hex() for i in range(0,len(pix),4) if pix[i+3]>230)
  item.update({'size':[w,ht],'layers':[t.text for t in xml.findall('.//{*}title')],'ids':ids,'fill':{t.get('id'):t.get('fill') for t in xml.iter() if t.get('id') in ['hazel','cove','root','carmine','rows']},'text':{t.get('id'):''.join(t.itertext())for t in xml.iter() if t.tag.endswith('text')or t.tag.endswith('tspan')},'cedar':next((t.attrib for t in xml.iter()if t.get('id')=='cedar'),{}),'inks':{c:colors[c] for c in ['2d9c94','c4595f','7d405b','278b6b','804fab','ad293f','ff0000']}})
  if any(f.name.startswith(x) for x in ['Wren','up-test','palette','import','ab-','chars-','pathclean','continued','retest','layers','afterfields','dbl-native-off','Atlas','Island']):surface.write_to_png(str(out/(str(f.with_suffix('.png')).replace('/','_'))))
 except Exception as e:item['error']=repr(e)
 rows.append(item)
P('render.json').write_text(json.dumps(rows,indent=1,ensure_ascii=False))
print(len(rows),'SVGs',[(r['file'],r.get('error'))for r in rows if 'error'in r][:8])
for r in rows:
 if r['file']in ['Wren.svg','palette-320-work.svg','import-320-more.svg','pathclean-320-path.svg','ab-320-cancel.svg']:print(r['file'],r.get('size'),r.get('layers'),r.get('inks'),r.get('fill'))
