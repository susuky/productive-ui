from pathlib import Path
from xml.etree import ElementTree as ET
from urllib.parse import parse_qs,urlsplit
from PIL import Image
import datetime,json,os,re,shlex,sys
here=Path(__file__).resolve().parent
os.chdir(here)
def read(p):return json.loads(Path(p).read_text())
def save(p,v):Path(p).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def stamp():return datetime.datetime.now(datetime.timezone.utc).isoformat()
aliases=['Y25','Y31','Y18','Y24'];sizes=['1440x900','390x640','320x480']
expect=read('../../judging/expected.json')['graph'];dot=Path('../../judging/graph-review.dot').read_text()
nodes=expect['nodes'];edges=['->'.join(e) for e in expect['edges']]
labels=dict(re.findall(r'  (\w+) \[label="([^"]+)"\]',dot))
east=expect['eastNote'];west=expect['westNote'];changed='Draft, "北場"\n已核，保留原圖'
def compare(ns,es):
 return {'nodes':ns,'edges':es,'nodeMatch':sorted(ns)==sorted(nodes),'edgeMatch':sorted(es)==sorted(edges)}
def svg(file):
 root=ET.parse(file).getroot();desc=root.find('{*}g')
 gs=root.findall('.//{*}g')
 ns=[g for g in gs if g.get('class')=='node']
 es=[g for g in gs if g.get('class')=='edge']
 text={n.findtext('{*}title'):n.findtext('{*}text') for n in ns}
 edgenames=[g.findtext('{*}title') for g in es]
 expected=compare(list(text),edgenames)
 rendered=file.with_suffix('.rsvg.png')
 with Image.open(rendered) as img:img.load();rs=img.size
 return {**expected,'nodeCount':len(ns),'text':text,'labelsCorrect':text==labels,
  'viewBox':root.get('viewBox'),'rendered':str(rendered),'librsvg96dpi':rs,'arrows':sum(g.find('{*}polygon') is not None for g in es),
  'edgeLabels':{g.findtext('{*}title'):g.findtext('{*}text') for g in es if g.findtext('{*}text')},
  'allTexts':[t.text for t in root.findall('.//{*}text')]}
def png(file,sv):
 root=ET.parse(sv).getroot();graph=root.find('{*}g')
 tx,ty=map(float,re.search(r'translate\(([^)]+)\)',graph.get('transform')).group(1).split())
 _,_,vw,vh=map(float,root.get('viewBox').split())
 with Image.open(file) as src:
  src.load();fmt=src.format;img=src.convert('RGB')
 sx,sy=img.width/vw,img.height/vh
 # Inspect each arrow and label at the positions measured in the paired native SVG.
 def dark(x,y,rx,ry):
  region=img.crop((int(x-rx),int(y-ry),int(x+rx)+1,int(y+ry)+1))
  return sum(1 for pixel in region.get_flattened_data() if max(pixel)<125)
 arrow={};text={}
 for g in graph.findall('{*}g'):
  title=g.findtext('{*}title')
  if g.get('class')=='node':
   n=g.find('{*}text');x=(float(n.get('x'))+tx)*sx;y=(float(n.get('y'))+ty-5)*sy
   text[title]={'center':[round(x,1),round(y,1)],'darkPixels':dark(x,y,18,9)}
  if g.get('class')=='edge':
   pts=[tuple(map(float,p.split(','))) for p in g.find('{*}polygon').get('points').split()[:3]]
   x=(sum(x for x,y in pts)/3+tx)*sx;y=(sum(y for x,y in pts)/3+ty)*sy
   arrow[title]={'center':[round(x,1),round(y,1)],'darkPixels':dark(x,y,3,3)}
 return {'format':fmt,'size':img.size,'textAreas':text,'arrowheads':arrow,'visibleLabels':sum(bool(v['darkPixels']) for v in text.values()),'visibleArrows':sum(bool(v['darkPixels']) for v in arrow.values())}
def decode_lz(txt):
 # Independent Python bit reader for LZ-String's URI dialect.
 alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-$'
 bits=iter(int(b) for c in txt.replace(' ','+') for b in format(alphabet.index(c),'06b'))
 def word(n):
  v=0
  for i in range(n):v|=next(bits)<<i
  return v
 code=word(2)
 if code==2:return ''
 old=chr(word([8,16][code]));result=[old];table=[None,None,None,old];width,free=3,4
 while True:
  code=word(width)
  if code==2:break
  if code<2:
   table.append(chr(word([8,16][code])));code=len(table)-1;free-=1
   if free==0:free=1<<width;width+=1
  part=old+old[0] if code==len(table) else table[code]
  result.append(part);table.append(old+part[0]);old=part;free-=1
  if free==0:free=1<<width;width+=1
 return ''.join(result)
def parse_url(u):
 url=urlsplit(u);q=parse_qs(url.query);frag=parse_qs(url.fragment)
 text=decode_lz(q['compressed'][0]);meta=q.get('review',frag.get('review'))
 return {'original':u,'path':url.path,'dot':text,'dotExact':text==dot,'engine':q.get('engine',[None])[0],'review':json.loads(decode_lz(meta[0])) if meta else None}
def parse_review_file(p):
 doc=read(p);key='graph' if 'graph' in doc else 'dot'
 e=changed if p.name.startswith('09-') else east
 return {'file':str(p),'key':key,'dot':doc.get(key),'dotExact':doc.get(key)==dot,
 'engine':doc.get('engine'),'selected':doc.get('selected'),'notes':doc.get('notes'),
 'notesExact':doc.get('notes')=={'east':e,'west':west}}
def inspect(p,fmt,pair):
 if fmt in ['svg','raw']:return svg(p)
 if fmt=='png':return png(p,pair)
 if fmt=='json':
  o=read(p);m={d['_gvid']:d['name'] for d in o['objects']};return {**compare(list(m.values()),[m[x['tail']]+'->'+m[x['head']] for x in o['edges']]),'graph':o['name'],'labels':{d['name']:d['label'] for d in o['objects']}}
 text=p.read_text()
 if fmt=='plain':
  lines=[shlex.split(l) for l in text.splitlines()]
  return {**compare([v[1] for v in lines if v[0]=='node'],[v[1]+'->'+v[2] for v in lines if v[0]=='edge']),'complete':lines[-1]==['stop']}
 if fmt=='xdot':
  es=re.findall(r'(?m)^\s*(\w+)\s*->\s*(\w+)\s*\[',text)
  ns=re.findall(r'(?m)^\s*(\w+)\s*\[_draw_=',text)
  return {**compare([n for n in ns if n!='graph'],[x+'->'+y for x,y in es]),'drawing': '_draw_=' in text, 'version':re.search(r'xdotversion=([.0-9]+)',text).group(1)}
 if fmt=='ps':
  page=text.split('%%Page:',1)[1].split('%%PageTrailer',1)[0]
  tags=re.findall(r'(?m)^% (\w+(?:->\w+)?)$',page)
  pic=p.with_suffix('.gs.png')
  with Image.open(pic) as img:img.load();rs=img.size;ink=img.convert('L').point(lambda i: 255 if i<130 else 0).getbbox()
  return {**compare([k for k in tags if '->' not in k],[k for k in tags if '->' in k]),'PS':text.splitlines()[0],'pages':re.findall(r'%%Pages: (\d+)',text),'rendered':str(pic),'ghostscript96dpi':rs,'ink':ink}
def main(suffix='01'):
 root=Path('parsed-'+suffix);root.mkdir(exist_ok=True)
 anchor=Path('upstream-share-'+suffix+'/Y25/1440x900/original-url.txt')
 save(root/'upstream.json',parse_url(anchor.read_text()))
 for a in aliases:
  ar=root/a;ar.mkdir(exist_ok=True)
  folder=Path('../../'+a);up='original' if a=='Y31' else 'upstream'
  sources=[up+'/main.js',up+'/style.css',up+'/index.html'+('.txt' if a=='Y25' else ''),'LICENSE','README.md','lz-string.min.js','hammer.min.js','svg-pan-zoom.min.js','viz-global.js','index.html','style.css','main.js','review.js','UPSTREAM.md' if a=='Y18' else up+'/UPSTREAM.md']
  ace=sorted(str(f.relative_to(folder)) for f in (folder/'ace').rglob('*') if f.is_file())
  notices=sorted(str(f.relative_to(folder)) for f in (folder/'third-party').rglob('*') if f.is_file())
  save(ar/'host.json',{'sources':sources,'ace':ace,'aceCount':len(ace),'notices':notices,'missing':[z for z in sources if not (folder/z).is_file()]})
  for size in sizes:
   work=Path('work-'+suffix)/a/size;out=Path('output-'+suffix)/a/size;share=Path('share-'+suffix)/a/size
   outputs=read(out/'observed.json')['outputs']
   data={'alias':a,'size':size,'inspected':stamp(),'native':{},'svg':{},'files':[]}
   for f in sorted(work.glob('*.svg')):data['svg'][f.name]={'file':str(f),**svg(f)}
   for f in sorted(work.glob('*-review.json')):data['files'].append(parse_review_file(f))
   for fmt,o in outputs.items():
    f=out/o['file'];rr=inspect(f,fmt,out/outputs['svg']['file']);text=out/('display-'+fmt+'.txt')
    if text.exists():rr['matchesVisibleOutput']=text.read_text()==f.read_text()
    data['native'][fmt]={'file':str(f),**rr}
   data['share']=parse_url((share/'original-url.txt').read_text())
   alt=read(share/'observed.json').get('withoutNotes')
   if alt:data['graphOnly']=parse_url(alt)
   save(ar/(size+'.json'),data)
   print(a,size,len(data['files']),[(k,v.get('nodeMatch'),v.get('edgeMatch'),v.get('matchesVisibleOutput')) for k,v in data['native'].items() if k!='png' and not(v['nodeMatch'] and v['edgeMatch'] and v.get('matchesVisibleOutput',True))],data['native']['png']['visibleLabels'],data['native']['png']['visibleArrows'],data['share']['dotExact'],data['share']['engine'])
if __name__=='__main__':main(*sys.argv[1:])
