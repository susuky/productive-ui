from pathlib import Path
import xml.etree.ElementTree as E,json,re,math,gi,cairo
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
out=Path('renders');out.mkdir(exist_ok=True)
def load(f):return [json.loads(x) for x in Path(f).read_text().splitlines()]
def store(f,x):Path(f).write_text(json.dumps(x,ensure_ascii=False,indent=2))
def by(root,id):return root.find(".//*[@id='%s']"%id)
drawings=[];errors=[];fresh={};numbers=[];downloads={}
for f in Path('.').glob('*.jsonl'):
 for r in load(f):
  if r.get('test')=='download':downloads[r['name']]=r
  if '-fresh-' in str(f) and 'file' in r:
   fresh[r['file']]=r
   if 'more' in r:downloads[r['more']]={'suggested':r['suggested'],'action':'reopen → edit → Save'}
downloads['direct.svg']={'suggested':'Pine-海灣.svg'};downloads['upstream-round.svg']={'suggested':'untitled.svg'}
for f in sorted(Path('.').glob('*.svg')):
 try:
  root=E.parse(f).getroot();ids=[a.get('id') for a in root.iter() if a.get('id')];dups=[id for id in set(ids) if ids.count(id)>1]
  if dups:errors.append([str(f),'duplicate',dups])
  h=Rsvg.Handle.new_from_file(str(f));h.set_dpi(96);ok,w,ht=h.get_intrinsic_size_in_pixels();assert ok
  canvas=cairo.ImageSurface(cairo.FORMAT_ARGB32,round(w),round(ht));ctx=cairo.Context(canvas);rect=Rsvg.Rectangle();rect.x=rect.y=0;rect.width=w;rect.height=ht
  if not h.render_document(ctx,rect):raise Exception('render_document')
  png=out/(f.stem+'.png');canvas.write_to_png(str(png))
  if any(a.get('width','').startswith('-') or a.get('height','').startswith('-') for a in root.iter()):errors.append([str(f),'negative dimensions'])
  text=by(root,'verse')
  drawings.append(dict(file=f.name,render=str(png),size96dpi=[w,ht],ids=ids,verse=None if text is None else ''.join(text.itertext()),layers=[x.text for x in root.findall('.//{*}title')],suggested=downloads.get(f.name,{}).get('suggested'),fresh=f.name in fresh))
 except Exception as x:errors.append([str(f),str(x)])
for mode in ['num','base']:
 for w in [1440,390,320]:
  for rec in load(f'iso-{mode}-{w}.jsonl'):
   if rec['test']!='numeric':continue
   file=f"iso-{mode}-{w}-num{rec['i']}.svg";attr={'rect_width':'width','rect_height':'height','rect_rx':'rx','selected_x':'x','selected_y':'y','opacity':'opacity','angle':'transform','stroke_width':'stroke-width'}[rec['id']]
   saved=by(E.parse(file).getroot(),'fir').get(attr);live=rec['current']['v'];reopened=by(E.fromstring(fresh[file]['xml']),'fir').get(attr)
   ok=live==saved==reopened
   if attr=='opacity' and saved is None and reopened is None:ok=float(live)==1
   if attr!='transform' and saved!=None and live!=None:ok=abs(float(live)-float(saved))<=.00501 and saved==reopened
   numbers.append(dict(file=file,id=rec['id'],input=rec['v'],expected=rec['exp'],actual=live,saved=saved,reopened=reopened,history=rec['ok'],ok=ok))
colors={p.name:json.loads(p.read_text()) for p in Path('.').glob('*-swatches.json')}
store('rendered.json',drawings);store('numeric-readback.json',numbers);store('palette-readback.json',colors)
print('xml, render, errors, fresh, more, known downloads, quantities, mismatches',len(drawings),len(list(out.glob('*.png'))),errors[:7],len(fresh),sum('more' in r for r in fresh.values()),len(downloads),len(numbers),[r for r in numbers if not r['ok'] or not r['history']][:7])
print('file names without exact download metadata',[d['file'] for d in drawings if d['suggested']==None][:30]);print('fresh positions',[(k,v.get('afterUndo'),v.get('afterRedo')) for k,v in fresh.items() if 'positioned' in k]);print('json palettes',colors)

