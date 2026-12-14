from pathlib import Path
import re,json,sys,math
from collections import Counter
import gi
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
import cairo,xml.etree.ElementTree as XML
def readjson(file):
 return json.loads(Path(file).read_text())
def write(file,value):
 Path(file).write_text(json.dumps(value,indent=2,ensure_ascii=False)+'\n')
def unit(log):
 text=re.sub(r'\x1b\[[0-9;]*[mK]','',Path(log).read_text())
 failures={k:v for k,v in re.findall(r'^ FAIL  (.+)\n([^\n]+)',text,re.M)}
 failed,passed,total=map(int,re.search(r'Tests\s+(\d+) failed \| (\d+) passed \((\d+)\)',text).groups())
 assert len(failures)==failed
 return dict(log=log,failed=failed,passed=passed,total=total),failures
a,before=unit('vitest-v19.log')
b,after=unit('vitest.log')
comparison={'command':'./node_modules/.bin/vitest run --maxWorkers 3','v19':a,'v20':b,'v20Only':sorted(set(after)-set(before)),'v19Only':sorted(set(before)-set(after)),'failures':[dict(test=k,v19=before.get(k),v20=after.get(k)) for k in sorted(before.keys()|after.keys())]}
write('unit-comparison.json',comparison)
print('vitest',a,b,comparison['v20Only'],comparison['v19Only'],Counter(after.values()))
def length(s):
 a,u=re.fullmatch(r'([-+.\deE]+)([a-z]*)',s).groups()
 return float(a)*{'px':1,'':1,'mm':96/25.4,'cm':96/2.54,'in':96,'pc':16,'pt':96/72}[u]
dest=Path('native-renders');dest.mkdir(exist_ok=True)
def read(p):
 root=XML.parse(p).getroot()
 assert root.tag=='{http://www.w3.org/2000/svg}svg',p
 ids=[e.get('id') for e in root.iter() if e.get('id')]
 assert len(ids)==len(set(ids)),p
 w,h=[length(root.get(k)) for k in ['width','height']]
 assert w>0 and h>0
 handle=Rsvg.Handle.new_from_file(str(p.resolve()));handle.set_dpi(96.0)
 viewport=Rsvg.Rectangle();viewport.x=0;viewport.y=0;viewport.width=w;viewport.height=h
 surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,math.ceil(w),math.ceil(h))
 assert handle.render_document(cairo.Context(surface),viewport),p
 surface.flush()
 ink=sum(bool(a) for a in bytes(surface.get_data())[3::4])
 assert ink>0,p
 render=dest/('-'.join(p.with_suffix('').parts)+'.png')
 surface.write_to_png(str(render))
 return dict(size=[w,h],ink=ink,render=str(render),shapes={e.get('id'):dict(e.attrib,text=''.join(e.itertext())) for e in root.iter() if e.get('id')})
files=[*Path('selection/native').glob('*.svg'),*Path('precision').glob('*/*/precision/*.svg')]
records={str(f):read(f) for f in sorted(files)}
write('extra-readback.json',records)
print('read all author selection + precision',len(records))
selection=[]
for suite in ['final','additional']:
 for row in readjson(f'selection/{suite}/summary.json'):
  assert not(row.get('driver') or row['problems'] or row['errors']),row
  for d in row['downloads']:
   f='selection/'+d['file']
   r=records[f]
   e=r['shapes']
   assert r['size']==[206,183] and [e['line']['text'],e['duo']['text'],e['coral']['x']]==d['svg'], (f,d['svg'],e)
   if 'paletteFresh' in f:
    assert e['coral']['fill'].upper()==('#C57B4F' if '-painted.' in f else '#3A8AA9'),f
  selection.append(dict(case=row['key'],size=row['size'],checks=row['checks'],native=len(row['downloads']),trace=f"selection/{suite}/{row['key']}.json"))
precision=[]
for file in sorted(Path('precision/final').glob('*/precision/record.json')):
 row=readjson(file)
 assert not(row.get('exception') or row['errors']) and all(x['ok'] for x in row['checks']),file
 for d in row['downloads']:
  r=records['precision/'+d['file']]
  assert all(abs(v-w)<1e-8 for v,w in zip(r['size'],[186,166])),d
  if 'invalid' in d['file']:
   shape=r['shapes']['tile']
   assert [float(shape[k]) for k in ['x','y','width','height']]==[17,14,38,29] and not shape.get('rx') and not shape.get('ry'),d
 for d in row['expected']:
  r=records['precision/'+d['file']]
  actual=float(r['shapes']['tile'][d['attr']])
  assert abs(actual-d['wanted'])<=.005001,(d,actual)
 precision.append(dict(size=row['size'],checks=len(row['checks']),native=len(row['downloads']),trace=str(file)))
print('selection',len(selection),sum(x['checks'] for x in selection),sum(x['native'] for x in selection))
print('precision',len(precision),sum(x['checks'] for x in precision),sum(x['native'] for x in precision))
contract=readjson('contract/full-results.json')
quick=readjson('frozen/quick-results.json')
assert contract['final']==quick['final']=='PASS'
for r in quick['cases']:
 if r['case']=='repeat':
  marker=r['cursor']
  assert marker['position']['cursorX']==marker['undo']['cursorX'] and marker['inserted']['cursorX']==marker['redo']['cursorX']
for suite in ['before','contract-first','contract','frozen']:
 r=readjson(suite+'/readback.json')
 assert not any(x.get('problem') or x.get('duplicates') for x in r.values()),suite
summary=dict(status='passed',entry='reviewed-v20/site/index.html',contract='contract/full-results.json',selection=selection,precision=precision,groups=contract['series']+len(selection)+len(precision),targetedChecks=sum(x['checks'] for x in selection+precision),nativeSvg=contract['nativeSVG']+sum(x['native'] for x in selection+precision),nativeJSON=contract['nativeJSON'],frozenSmoke='frozen/quick-results.json',vitest='unit-comparison.json',vitestPassed=b['passed'],vitestFailed=b['failed'],newVitestFailures=comparison['v20Only'])
write('accepted-readback.json',summary)
print({k:v for k,v in summary.items() if k not in ['selection','precision']})
