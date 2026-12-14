from geometry import *
import sys,subprocess,collections
from xml.etree import ElementTree as ET
import gi,cairo
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
from PIL import Image
motifs={'bloom':['ellipse']*8+['circle'],'spark':['path'],'arc':['circle']*4,'prism':['path']*3}
def tag(el):return el.tag.rsplit('}',1)[-1]
def numbers(t):return [float(x) for x in re.findall(r'-?\d+(?:\.\d+)?(?:e[-+]?\d+)?',t)]
def consistent(n,m):
 return n.tag==m.tag and n.attrib==m.attrib and (n.text or '').strip()==(m.text or '').strip() and len(n)==len(m) and all(consistent(a,b) for a,b in zip(n,m))
def info_svg(f,items,out,ref):
 svg=ET.parse(f).getroot()
 surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,840,1188)
 view=Rsvg.Rectangle();view.x=0;view.y=0;view.width=840;view.height=1188
 handle=Rsvg.Handle.new_from_file(str(f));handle.set_dpi(101.6)
 handle.render_document(cairo.Context(surface),view);surface.write_to_png(str(out)+'.png')
 with Image.open(str(out)+'.png') as im:ink=im.getbbox()
 dims=[svg.get(x) for x in ['width','height','viewBox']]
 rows=[]
 for group,s in zip(svg,items):
  shape,motif=group[0:2]
  title=[t.text for t in group[2:]]
  tx=numbers(group.get('transform',''))
  expected=[s['x'],s['y'],s['rotation'],s['width']/2,s['height']/2]
  size=[float(shape.get(m)) for m in ('width','height')]
  symbols=[tag(q) for q in motif]
  good=tag(group)=='g' and tag(shape)=='rect' and tag(motif)=='g' and all(tag(t)=='text' for t in group[2:]) and same(tx,expected) and same(size,[s['width'],s['height']]) and shape.get('fill')==s['color'] and symbols==motifs[s['motif']] and title==[s[k] for k in ('text','date') if s[k]]
  rows.append(dict(id=s['id'],transform=tx,size=size,fill=shape.get('fill'),motif=symbols,text=title,ok=good))
 art=consistent(svg,ET.parse(ref).getroot())
 return dict(dimensions=dims,rendered=ink,rows=rows,matchesOriginalDrawing=art,ok=bool(ink and art and dims==['210mm','297mm','0 0 210 297'] and len(svg)==len(items) and all(q['ok'] for q in rows)))
def call(*cmd):return subprocess.check_output([str(x) for x in cmd]).decode('utf-8')
def pdf_rgb(n):
 nums=numbers(n.get('fill',''))
 return '#' + ''.join('%02x'%round(y*2.55) for y in nums)
def info_pdf(f,items,out):
 meta=call('pdfinfo',f);txt=call('pdftotext','-raw',f,'-');Path(str(out)+'.txt').write_text(meta+'\n'+txt)
 dims=[float(x)*25.4/72 for x in re.search(r'Page size:\s+([\d.]+) x ([\d.]+)',meta).groups()]
 count=int(re.search(r'Pages:\s+(\d+)',meta)[1])
 call('pdftocairo','-svg',f,str(out)+'.svg')
 call('pdftoppm','-r','101.6','-png','-singlefile',f,out)
 xml=ET.parse(str(out)+'.svg')
 shapes=[n for n in xml.iter() if tag(n)=='path' and (n.get('fill') or n.get('stroke'))]
 expectedShapes=sum(1+len(motifs[s['motif']]) for s in items)
 allText=[s[k] for s in items for k in ('text','date') if s[k]]
 clean=lambda t:''.join(t.split())
 rows=[]
 for s in items:
  candidates=[n for n in shapes if pdf_rgb(n)==s['color']]
  if not candidates:rows.append(dict(id=s['id'],missing=True));continue
  d=numbers(candidates[0].get('d'))
  pts=[complex(x,y)*25.4/72 for x,y in zip(d[::2],d[1::2])]
  centre=complex(s['x']+s['width']/2,s['y']+s['height']/2)
  theta=-radians(s['rotation']);mr=complex(cos(theta),sin(theta))
  unturned=[(z-centre)*mr+centre for z in pts]
  x=min(z.real for z in unturned);y=min(z.imag for z in unturned)
  w=max(z.real for z in unturned)-x;h=max(z.imag for z in unturned)-y
  err=max(abs(v-s[k]) for k,v in zip(['x','y','width','height'],[x,y,w,h]))
  direction=atan2((pts[1]-pts[0]).imag,(pts[1]-pts[0]).real)*180/3.141592653589793
  rows.append(dict(id=s['id'],originAndSizeMM=[x,y,w,h],actualRotation=direction,targetRotation=s['rotation'],maxErrorMM=err))
 samewords=clean(txt)==clean(''.join(allText));sizeOK=max(abs(a-b) for a,b in zip(dims,[210,297]))<=.5
 return dict(pages=count,millimeters=dims,text=txt,textOK=samewords,shapes=len(shapes),expectedShapes=expectedShapes,rows=rows,ok=bool(samewords and sizeOK and count==1 and len(shapes)==expectedShapes and all(n.get('maxErrorMM',999)<.5 and abs(n['actualRotation']-n['targetRotation'])<.1 for n in rows)))
def check(a,w,out,B,E,R,O):
 root=out/a/w;root.mkdir(parents=True);b=B/a/w/'transfer';ed=E/a/w/'source';r=R/a/w
 result={}
 def test(label,f,sheet,ref=None):
  if not f.exists():result[label]={'ok':False,'missing':str(f)};return
  info=info_svg(f,sheet,root/label,ref) if ref else info_pdf(f,sheet,root/label)
  result[label]=dict(file=str(f.relative_to(base)),**info)
 oldSpare=modified(sample,1,4,text='Volunteer, 北側')['pages'][1]['stickers']
 for name,f,ref,items in [('host-front','01-original-front.svg','01-original-front.svg',sample['pages'][0]['stickers']),('host-print','01-original-front-print.svg','01-original-front.svg',sample['pages'][0]['stickers']),('host-spare','02-original-saved.svg','02-original-saved.svg',oldSpare),('updated-spare','03-migrated.svg','02-original-saved.svg',oldSpare),('updated-print','03-migrated-print.svg','02-original-saved.svg',oldSpare),('updated-front','08-migrated-front.svg','01-original-front.svg',sample['pages'][0]['stickers'])]:
  test(name,b/f,items,b/ref)
 for i,side in enumerate(['Front','Back']):
  hostdir=O/w/('print-'+side);ref=hostdir/(side+'.svg');items=final['pages'][i]['stickers']
  for n,src,printsrc,pdfsrc in [('original',hostdir,hostdir,O/w/('pdf-'+side)),('source',ed,ed,ed),('receiver',r/('continue-'+side),r/('print-'+side),r/('pdf-'+side))]:
   test(n+'-'+side+'-svg',src/(side+'.svg'),items,ref)
   test(n+'-'+side+'-print',printsrc/(side+'-print.svg'),items,ref)
   test(n+'-'+side+'-pdf',pdfsrc/(side+'.pdf'),items)
 save(root/'art.json',result)
 bad=[k for k,x in result.items() if not x['ok']]
 print(a,w,'checked',len(result),'errors',bad,flush=True)
if __name__=='__main__':
 out=base/sys.argv[1];out.mkdir()
 for a in aliases:
  if len(sys.argv)>6 and a not in sys.argv[6:]:continue
  for w in widths:check(a,w,out,*(base/s for s in sys.argv[2:6]))
