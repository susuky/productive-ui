from geometry import *
from xml.etree import ElementTree as ET
import gi,subprocess,collections
from PIL import Image, ImageColor
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
def local(node):return node.tag.split('}')[-1]
def tagtree(n):return [local(n),dict(n.attrib),n.text or '',[tagtree(child) for child in n]]
def run(*cmd):return subprocess.check_output([str(t) for t in cmd],text=True)
def numbers(text):return [float(t) for t in re.findall(r'[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?',text)]
def rgb(spec):
 if not spec.startswith('rgb'):return None
 return '#'+''.join('%02x'%int(round(v*2.55)) for v in numbers(spec))
patterns={'arc':['circle']*4,'spark':['path'],'prism':['path']*3,'bloom':['ellipse']*8+['circle']}
def render(svg,out):
 h=Rsvg.Handle.new_from_file(str(svg));h.set_dpi(152.4);p=h.get_pixbuf()
 p.savev(str(out),'png',[],[])
 return [p.get_width(),p.get_height()]
def svgread(f,items,renderTo=None,reference=None):
 tree=ET.parse(f).getroot()
 actual={'path':str(f.relative_to(ROOT)),'width':tree.get('width'),'height':tree.get('height'),'viewBox':tree.get('viewBox'),'objects':[]}
 errors=diff([local(tree),tree.get('width'),tree.get('height'),numbers(tree.get('viewBox',''))],['svg','210mm','297mm',[0,0,210,297]],'root')
 errors+=diff([local(g) for g in tree],['g']*len(items),'artwork only')
 for i,(g,s) in enumerate(zip(tree,items)):
  label=s['id']
  if len(g)<2:errors.append([label,'background or motif missing']);continue
  rect,mark=g[:2];text=[c.text for c in g[2:]]
  transform=g.get('transform','')
  data={'idByOrder':label,'transform':transform,'size':[float(rect.get(k)) for k in ('width','height')],'fill':rect.get('fill'),'motifParts':[local(x) for x in mark],'text':text}
  actual['objects'].append(data)
  errors+=diff([local(c) for c in g],['rect','g']+['text']*len([v for v in [s['text'],s['date']] if v]),label+'/nodes')
  errors+=diff(text,[v for v in [s['text'],s['date']] if v],label+'/text')
  errors+=diff(data['size'],[s['width'],s['height']],label+'/size')
  errors+=diff(data['fill'],s['color'],label+'/color')
  errors+=diff(data['motifParts'],patterns[s['motif']],label+'/motif')
  errors+=diff(re.findall(r'[a-zA-Z]+(?=\()',transform),['translate','rotate'],label+'/ops')
  errors+=diff(numbers(transform),[s['x'],s['y'],s['rotation'],s['width']/2,s['height']/2],label+'/center')
 if reference:
  actual['comparedTo']=str(reference.relative_to(ROOT));actual['sameArtwork']=tagtree(tree)==tagtree(ET.parse(reference).getroot())
  if not actual['sameArtwork']:errors.append(['artwork mismatch',str(reference)])
 if renderTo:
  actual['librsvgPixels']=render(f,renderTo)
  im=Image.open(renderTo).convert('RGBA')
  # Count actually rendered background colours in a standalone renderer.
  histogram={c:n for n,c in im.getcolors(9999999)}
  actual['visibleColorPixels']={s['id']:histogram.get((*ImageColor.getrgb(s['color']),255),0) for s in items}
  for key,n in actual['visibleColorPixels'].items():
   if n==0:errors.append([key,'rendered background absent'])
 actual['differences']=errors
 return actual
def pdfread(folder,items):
 f=folder/'L12-browser.pdf';info=run('pdfinfo',f)
 (folder/'pdfinfo.txt').write_text(info)
 size=[n*25.4/72 for n in numbers(re.search(r'Page size:\s*([^\n]+?) pts',info)[1])]
 errors=[]
 if abs(size[0]-210)>.5 or abs(size[1]-297)>.5:errors.append(['paper',size])
 count=int(re.search(r'Pages:\s*(\d+)',info)[1])
 if count!=1:errors.append(['pages',count])
 text=run('pdftotext','-raw',f,'-');(folder/'extracted.txt').write_text(text)
 words=' '.join(' '.join((s['text'],s['date'])) for s in items)
 errors+=diff(''.join(text.split()),''.join(words.split()),'printable text and no controls')
 run('pdftocairo','-svg',f,folder/'vectors.svg')
 run('pdftoppm','-singlefile','-r','152.4','-png',f,folder/'poppler')
 tree=ET.parse(folder/'vectors.svg').getroot()
 paths=[c for c in tree.iter() if local(c)=='path' and (c.get('fill','').startswith('rgb') or c.get('stroke','').startswith('rgb'))]
 art=[]
 for st in items:
  options=[node for node in paths if rgb(node.get('fill',''))==st['color']]
  if not options:errors.append([st['id'],'missing background']);continue
  path=options[0]
  raw=numbers(path.get('d',''))
  pts=list(zip(raw[::2],raw[1::2]))
  pts=[(x*25.4/72,y*25.4/72) for x,y in pts]
  d=sub(pts[1],pts[0]);theta=math.atan2(d[1],d[0])
  # Undo the measured PDF edge angle, then measure all four tangent limits of the rounded rectangle.
  co,si=math.cos(theta),math.sin(theta)
  xx,yy=zip(*[(x*co+y*si,-x*si+y*co) for x,y in pts])
  width,height=max(xx)-min(xx),max(yy)-min(yy)
  cx,cy=(max(xx)+min(xx))/2,(max(yy)+min(yy))/2
  obs=[cx*co-cy*si-width/2,cx*si+cy*co-height/2,width,height,math.degrees(theta)]
  vals=[st[k] for k in ('x','y','width','height','rotation')]
  delta=[round(v-r,5) for v,r in zip(obs,vals)]
  if max(abs(x) for x in delta[:4])>.5 or abs(delta[4])>.05:errors.append([st['id'],'measured vector',delta])
  art.append({'sticker':st['id'],'color':st['color'],'mmXYWH_and_angleDeg':[round(v,5) for v in obs],'delta':delta})
 nExpected=sum(1+len(patterns[s['motif']]) for s in items)
 if len(paths)!=nExpected:errors.append(['PDF visible path count',len(paths),nExpected])
 return {'pageCount':count,'millimeters':size,'rawText':text,'vectorPaths':len(paths),'expectedBackgroundAndMotifPaths':nExpected,'objects':art,'differences':errors}
def verify_native(folder):
 out={}
 base=folder/'baseline'
 modified=load(BASE/'original/product/sample.json')
 modified['pages'][1]['stickers'][4]['text']='Volunteer, 北側'
 for i,name in enumerate(['front','spare']):
  stickers=modified['pages'][i]['stickers']
  o=base/f'L01-{name}-original.svg';c=base/f'L01-{name}-candidate.svg'
  out['baseline-'+name]=svgread(c,stickers,base/(name+'-librsvg.png'),o)
 out['baseline-print']=svgread(base/'L01-print.svg',modified['pages'][1]['stickers'],reference=base/'L01-spare-original.svg')
 for page in target['pages']:
  name=page['name'];items=page['stickers']
  native=folder/'core'/('L11-'+name+'.svg')
  pf=folder/('print-'+name)/'Print'
  pd=folder/('print-'+name)/'PDF'
  rx=folder/('receiver-'+name)/'L11-received.svg'
  out['svg-'+name]=svgread(native,items,native.with_suffix('.librsvg.png'))
  out['received-'+name]=svgread(rx,items,rx.with_suffix('.librsvg.png'),native)
  out['print-'+name]=svgread(pf/'L12-print.svg',items,pf/'print-librsvg.png',native)
  out['pdfSource-'+name]=svgread(pd/'L12-pdf-output.svg',items,reference=native)
  out['pdf-'+name]=pdfread(pd,items)
 dump(folder/'native.json',out)
 return out
if __name__=='__main__':
 for a in sys.argv[1:] or ['Y05','Y09','Y10','Y01']:
  for w in [1440,390,320]:
   folder=ROOT/'run'/a/str(w)
   if not (folder/'print-Back'/'PDF'/'interaction.json').is_file():print('incomplete',a,w);continue
   res=verify_native(folder)
   print(a,w,[(k,v['differences'][:2]) for k,v in res.items() if v['differences']],res['pdf-Front']['millimeters'],flush=True)

