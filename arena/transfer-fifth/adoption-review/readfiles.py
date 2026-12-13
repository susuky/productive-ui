#!/usr/bin/python3
"""Independent data checks for the actual downloads without relying on the published reader."""
from pathlib import Path
from decimal import Decimal as D
from itertools import product, pairwise
from datetime import datetime
from collections import Counter,defaultdict
from copy import deepcopy
import csv,os,sys,json,re,io,subprocess
from xml.etree import ElementTree as ET
import gi,cairo
from PIL import Image
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
here=Path(__file__).resolve().parent
os.chdir(here.parent)
def read(f):return json.loads(Path(f).read_text(encoding='utf-8-sig'),parse_float=D)
def write(f,x): (here/f).write_text(json.dumps(x,ensure_ascii=False,indent=2,default=str)+'\n')
def sheet(file):
 with file.open(newline='',encoding='utf-8-sig') as f:return list(csv.DictReader(f,strict=True))
def adjust(x,rows,id,**changes):
 out=deepcopy(x)
 next(r for r in out[rows] if r['id']==id).update(changes)
 return out
clear=Path('judging/clearance-stack/clearance')
original=read(clear/'assembly.json')
revised=adjust(original,'dimensions','w-32',nominal=190)
touch=read(clear/'touch.json')
def enumerate_limits(doc):
 # Each part independently takes one of its two actual endpoints before applying the sign.
 endpoints=[];nom=D(0);spans={}
 for row in doc['dimensions']:
  scale=D(row['direction'])/(1000 if row['unit']=='µm' else 1)
  limits=[(row['nominal']+row[k])*scale for k in ('lower','upper')]
  endpoints.append(limits)
  spans[row['id']]=max(limits)-min(limits)
  nom+=scale*row['nominal']
 results=[sum(x) for x in product(*endpoints)]
 return {'combinations':len(results),'gap_nominal_mm':nom,'gap_min_mm':min(results),'gap_max_mm':max(results),'span_mm':spans}
limits={'C01':enumerate_limits(touch),'C02':enumerate_limits(original),'C03':enumerate_limits(adjust(original,'dimensions','s-1',direction=-1)),'C03-offset':enumerate_limits(read(clear/'offset.json')),'C04':enumerate_limits(adjust(original,'dimensions','br-2',lower=D('-.005'),upper=D('.010'))),'C06':enumerate_limits(revised)}
def check_clear(f):
 blank=f.name.startswith('touch-actual')
 target=touch if blank else original if f.name in ('corrected.json','restored.json') else revised
 if f.suffix=='.json':
  data=read(f)
  for k in ('current','drawing','assembly'):
   if k in data:data=data[k];break
  assert data['name']==target['name']
  if not blank:assert data['id']==target['id']
  assert len(data['dimensions'])==len(target['dimensions'])
  for a,b in zip(data['dimensions'],target['dimensions']):
   assert all(a[k]==v for k,v in b.items() if not(blank and k=='id'))
  return 'C01-created' if blank else 'C02-restored' if target is original else 'C11-editable' if 'format' not in read(f) else 'archive-current'
 rows=sheet(f)
 tol=D('1e-9')
 exp=enumerate_limits(target)
 assert len(rows)==len(target['dimensions']) and len({r['id'] for r in rows})==len(rows)
 for row in rows:
  part=next(x for x in target['dimensions'] if (x['name']==row['name'] if blank else x['id']==row['id']))
  assert row['assemblyName']==target['name'] and (blank or row['assemblyId']==target['id'])
  assert row['name']==part['name'] and row['unit']==part['unit']
  assert all(D(row[k])==part[k] for k in ['direction','nominal','lower','upper'])
  assert abs(D(row['span_mm'])-exp['span_mm'][part['id']])<=tol
  assert all(abs(D(row[k])-exp[k])<=tol for k in ['gap_nominal_mm','gap_min_mm','gap_max_mm'])
 return 'C01-created' if blank else 'C10-sheet'
garden=read('judging/meter-intervals/meter/garden.json')
fixed=adjust(garden,'readings','n5',kWh=D('435.485'),note='照片, "北門"\n已核')
sampleText=Path('inputs/meter-intervals/baseline/log.js').read_text().split('const sample = ')[1].split('const key =')[0]
sample=json.loads(sampleText.replace('meters:', '"meters":').replace('readings:', '"readings":'),parse_float=D)
def intervals(data):
 result={}
 for meter in data['meters']:
  ordered=sorted((x for x in data['readings'] if x['meterId']==meter['id']),key=lambda x:x['at'])
  rows=[]
  for prev,nextrow in pairwise(ordered):
   minutes=int((datetime.fromisoformat(nextrow['at'])-datetime.fromisoformat(prev['at'])).total_seconds()/60)
   assert minutes>0
   kwh=nextrow['kWh']-prev['kWh']
   rows.append(dict(previous=prev['id'],current=nextrow['id'],minutes=minutes,kWh=kwh,dailyRate=kwh*D(1440)/minutes))
  result[meter['id']]=rows
 return result
moved=adjust(fixed,'readings','n5',meterId='N-8',at='2026-06-05T18:23')
dropped=deepcopy(fixed)
dropped['readings']=[x for x in dropped['readings'] if x['id']!='n5']
backfill=deepcopy(fixed)
backfill['readings'].append(dict(id='new',meterId='N-7',at='2026-06-03T06:00',kWh=D('408.625'),note=''))
calculated={name:intervals(data) for name,data in [('garden',garden),('fixed',fixed),('backfill',backfill),('moved',moved),('deleted',dropped),('sample',sample)]}
write('calculated.json',dict(clearance=limits,meters=calculated))
def sorted_rows(items):return sorted(items,key=lambda x:x['id'])
def check_meter(f):
 if f.suffix=='.csv':
  rows=sheet(f)
  assert len(rows)==len(set(r['readingId'] for r in rows))==14
  names={m['id']:m['name'] for m in fixed['meters']}
  for row in rows:
   x=next(x for x in fixed['readings'] if x['id']==row['readingId'])
   assert row['meterId']==x['meterId'] and row['meterName']==names[x['meterId']]
   assert row['at']==x['at'] and D(row['kWh'])==x['kWh'] and row['note']==x['note']
  return 'M10-sheet'
 data=read(f)
 name=f.stem.removeprefix('M').removesuffix('-meter-log')
 if name.startswith('08-'):
  assert data['meters']==[{'id':'PV-2','name':'Pump'}]
  x=sorted((r['meterId'],r['at'],r['kWh']) for r in data['readings'])
  assert x==[('PV-2','2026-07-12T15:24',0),('PV-2','2026-07-13T15:24',D('1.275'))][:1 if name in ('08-first','08-undo') else 2]
  return 'M08-created'
 if name=='09-empty':
  assert data=={'meters':[],'readings':[]}
  return 'M09-empty'
 label='fixed';target=fixed
 if name in ('01-clean-sample','01-sample','04-house'):label='sample';target=sample
 if name in ('01-baseline-cancel','01-baseline-undo','02-source','02-original','05-cancel','05-undo'):label='garden';target=garden
 if name in ('07-moved','07-move'):label='moved';target=moved
 if name in ('07-deleted','07-delete'):label='deleted';target=dropped
 if name in ('11-next','11-next-saved','11-edited'):label='M11-next-edit';target=adjust(fixed,'readings','n5',kWh=D('403.485'))
 if name in ('06-insert','06-backfill','06-split'):
  label='backfill';target=backfill
  row=next(r for r in data['readings'] if r['meterId']=='N-7' and r['at']=='2026-06-03T06:00')
  assert row['id'] and len(set(r['id'] for r in data['readings']))==15
  row.update(id='new',note='')
 for k in ('meters','readings'):assert sorted_rows(data[k])==sorted_rows(target[k]),(name,k)
 if label in calculated:assert intervals(data)==calculated[label]
 return 'M11-editable' if label=='fixed' and name.startswith('11-') else label
blue='#1273A8';adjacent='#1273A9';green='#38B37B';gold='#F4B942';teal='#2B907C'
palette=[adjacent,blue,gold]
def check_palette(f):
 doc=read(f)
 expected=palette
 if f.stem=='S01-renamed':expected=[adjacent,'#D24A61',gold]
 if f.stem in ('B','B-before','S09-edited'):expected=[adjacent,blue,green]
 if f.stem=='S10-PB-initial':expected=[teal,'#663F71']
 if f.stem in ('C-B','C-PB','S10-PB-final'):expected=[teal,'#A54475']
 if f.stem in ('mobile','phone','phone-unchanged','S12-modified','S12-after-interruption','S12-reentered'):expected=[adjacent,green,gold]
 assert [c.upper() for c in doc['colors']]==expected
 assert doc['name'].startswith('Harbor dusk') and bool(doc['name']!='Harbor dusk')==(f.stem in ('C-A','C-PA','S10-PA-final'))
 return 'palette'
samples={}
def render(raw):
 handle=Rsvg.Handle.new_from_data(raw)
 ok,width,height=handle.get_intrinsic_size_in_pixels()
 assert ok
 surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,int(width),int(height))
 rect=Rsvg.Rectangle()
 rect.width=width;rect.height=height
 handle.render_document(cairo.Context(surface),rect)
 buffer=io.BytesIO()
 surface.write_to_png(buffer)
 return Image.open(buffer).convert('RGBA')
def check_svg(f,alias,phase):
 tag=blue;seal=blue;ribbon='#E87439'
 if f.stem=='09-revised':tag=green
 if f.stem=='S09-edited':ribbon=green
 if f.stem.startswith('S10-'):seal=teal
 if f.stem=='S10-edited':ribbon=blue
 if f.stem=='S12-mobile':
  original='inputs/svg-palettes/samples/harbor.svg'
  fills={'mainsail':green}
  points=[(74,76),(114,72),(155,49)]
 else:
  original='reviews/svg-palettes/group-3/opacity.svg' if f.stem=='alpha' else 'judging/svg-palettes/fixtures/tags.svg'
  fills={'tag':tag,'seal':seal,'ribbon':ribbon,'pin':'#44BBA4'}
  points=[(55,49),(150,49),(100,122),(37,122),(94,49),(183,49),(95,104),(37,114),(177,122),(197,146)]
 ref=ET.parse(original).getroot()
 for name,color in fills.items():ref.find('.//*[@id="'+name+'"]').set('fill',color)
 observed=render(f.read_bytes())
 target=render(ET.tostring(ref))
 assert observed.size==target.size
 colors=[observed.getpixel(q) for q in points]
 exact=colors==[target.getpixel(q) for q in points]
 # Count by premultiplied RGBA, so transparent edges do not dominate the geometry check.
 def out(a,b):
  return a!=b and (abs(a[3]-b[3])>2 or any(abs(a[k]*a[3]-b[k]*b[3])>510 for k in range(3)))
 delta=sum(out(a,b) for a,b in zip(observed.getdata(),target.getdata()))
 core=f.stem in ('explicit','implicit','05-save-as','05-save','S04-explicit','S04-implicit')
 samples[str(f)]={'core':core,'rendered':observed.size,'points':points,'rgba':colors,'allExact':exact,'pixelsOverTwo':delta}
 if core:
  assert colors[:2]==[(18,115,168,255)]*2
  folder=here/'renders'/phase
  folder.mkdir(parents=True,exist_ok=True)
  observed.save(folder/(alias+'-'+f.stem+'.png'))
 assert exact and not delta,(exact,delta)
 return 'core-SVG' if core else 'additional-SVG'
def original_files():
 for d in sorted(Path('reviews').glob('*/*')):
  data=read(d/'results.json')
  for row in data['products']:
   for x in row['actualDownloads']:
    yield data['task'],row['alias'],d/(x if isinstance(x,str) else x.get('path') or x.get('file'))
def fresh_files():
 task_by_alias={item['alias']:item['task'] for item in read('identity-reveal.json')}
 for log in sorted((here/'replay').rglob('*.json')):
  if log.name not in ('run.json','trace.json','observed.json','observations.json','journal.json'):continue
  match=re.search(r'/(Z\d\d)(?:-|/)',str(log))
  if not match:continue
  alias=match.group(1)
  for entry in read(log).get('downloads',[]):
   path=log.parent/Path(entry.get('file') or entry['path']).name
   yield task_by_alias[alias],alias,path.relative_to(here.parent)
def evaluate(files,phase):
 inventory=[];errors=[]
 counts=defaultdict(Counter)
 for task,alias,file in files:
  try:
   if task=='clearance-stack':kind=check_clear(file)
   elif task=='meter-intervals':kind=check_meter(file)
   elif file.suffix=='.svg':kind=check_svg(file,alias,phase)
   else:kind=check_palette(file)
  except Exception as exc:
   kind='error'
   import traceback
   errors.append(dict(path=str(file),message=traceback.format_exc()))
  counts[task][file.suffix]+=1
  inventory.append([alias,kind,str(file)])
 result=dict(total=len(inventory),types=dict(counts),stages=dict(Counter(row[1] for row in inventory)),errors=errors)
 print(phase, result['total'],result['types'],result['stages'],len(errors),errors[:2])
 write(phase+'-outputs.json',result)
 write(phase+'-samples.json',samples)
 with (here/(phase+'-outputs.csv')).open('w',newline='') as stream:
  w=csv.writer(stream);w.writerow(['alias','test','pathFromStudy']);w.writerows(inventory)
 return result
if __name__=='__main__':
 if 'live' in sys.argv:
  evaluate(fresh_files(),'live')
 else:
  evaluate(original_files(),'original')
  # Same real download, first scored correctly then against the neighbor blue.
  file='reviews/svg-palettes/group-1/complete/Z09/explicit.svg'
  controls=[]
  for color in (blue,adjacent):
   task=subprocess.run(['/usr/bin/python3','judging/svg-palettes/check-svg.py',file,'--tag',color,'--seal',color],text=True,capture_output=True)
   rendered=json.loads(task.stdout)
   controls.append(dict(expected=color,returncode=task.returncode,pixelsOverTwo=rendered['pixelsOverTwo'],tag=rendered['samples']['tag'],seal=rendered['samples']['seal'],renderer=rendered['renderer'],file=file))
  write('one-step-blue.json',controls)
  assert [r['returncode'] for r in controls]==[0,1] and [r['pixelsOverTwo'] for r in controls]==[0,0]
