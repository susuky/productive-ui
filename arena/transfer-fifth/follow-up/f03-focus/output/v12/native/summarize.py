from pathlib import Path
import json,xml.etree.ElementTree as ET,gi,cairo,collections,re
from PIL import Image
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
def write(name,d):
 Path(name).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def parse(f):
 root=ET.parse(f).getroot()
 ids=[s.attrib['id'] for s in root.iter() if 'id' in s.attrib]
 record={'size':[root.attrib['width'],root.attrib['height']],'duplicate':sorted(k for k,v in collections.Counter(ids).items() if v>1),'layers':[s.find('{*}title').text for s in root.findall('{*}g') if s.find('{*}title') is not None]}
 record['items']={s.attrib['id']:{k:v for k,v in s.attrib.items() if k!='id'}|({'text':''.join(s.itertext()),'tspan':len(s.findall('{*}tspan'))} if s.tag.endswith('text') else {}) for s in root.iter() if 'id' in s.attrib}
 h=Rsvg.Handle.new_from_file(str(f));w,ht=map(int,record['size'])
 output=Path('render')/f.with_suffix('.png');output.parent.mkdir(parents=True,exist_ok=True)
 surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,ht);ctx=cairo.Context(surface)
 bounds=Rsvg.Rectangle();bounds.x=bounds.y=0;bounds.width=w;bounds.height=ht
 record['render']=bool(h.render_document(ctx,bounds))
 surface.write_to_png(str(output))
 with Image.open(output) as im:
  record['ink']=im.getbbox()
  if w==208 and ht==192:
   record['pixels']=[im.getpixel(x) for x in [(35,30),(105,30)]]
 return record

load=lambda p: json.loads(Path(p).read_text())
files=load('parsed.json')['files']
extras={};errors=[]
for f in [Path('Jetty.svg')]+sorted(Path('.').glob('*/*.svg')):
 if str(f) in files:continue
 try: extras[str(f)]=parse(f)
 except Exception as e:errors.append([str(f),str(e)])
write('extra-xml.json',{'files':extras,'errors':errors})
files.update(extras)
viewports=[(1440,900),(390,640),(320,480)]
stack={};values={};ime={};move={};outcomes={}
for w,h in viewports:
 for kind in ['listNudge','listDrag']:
  d='confirm-%s-%s'%(kind,w)
  c=load(d+'/case.json')
  stack[d]=[n[1] for n in c['notes'] if isinstance(n,list) and n[0]=='stack']
  move[d]=[{key:s[key] for key in ['tag','file','size','layers','undo','redo','next','selection']} for s in map(json.loads,open(d+'/trace.jsonl'))]
 for kind in ['tide','bell']:
  d='values-%s-%s'%(kind,w)
  values[d]=load(d+'/values.json')
 for kind in ['imeOpen','imeNew']:
  d='confirm-%s-%s'%(kind,w)
  ime[d]=[{key:s[key] for key in ['tag','cursor','undo','redo']} for s in map(json.loads,open(d+'/trace.jsonl'))]
for f in sorted(Path('.').glob('*/case.json')):
 info=load(f)
 outcomes[str(f.parent)]={'steps':info['steps'],'documents':info['downloads'],'browserMessages':len(info['faults']),'observations':[n['name'] for n in info['notes'] if isinstance(n,dict) and not n.get('pass',True)],'interrupted':any(isinstance(n,dict) and 'error'in n for n in info['notes'])}
from PIL import ImageChops
def comp(a,b):
 im1=Image.open('render/'+a+'.png').convert('RGBA')
 im2=Image.open('render/'+b+'.png').convert('RGBA')
 return sum(v!=w for v,w in zip(im1.getdata(),im2.getdata()))
vis={}
for w,h in viewports:
 for kind in ['tide','bell']:
  src='layout2-%s-%s/translated'%(kind,w)
  vis[src]={'restoredDeltaPixels':comp(src,'again-%s-%s/restored'%(kind,w)), 'endOnlyDeltaPixels':comp(src,'values-%s-%s/no-change'%(kind,w))}
 vis['Cove-'+str(w)]=comp('Cove',('doc3' if w==1440 else 'doc2')+'-files-%s/cove-as'%w)
 vis['Grove-'+str(w)]=comp('Grove',('doc3' if w==1440 else 'doc2')+'-files-%s/grove-as'%w)
xmlstats={'inputSVGs':5,'savedSVGs':len(files)-5,'includingExploration':True,'uniqueIdsPerFile':not any(v['duplicate'] for v in files.values()),'rendered':sum(v['render'] for v in files.values()),'parseErrors':errors,'indexes':['parsed.json','extra-xml.json'],'renderDifferences':vis}
result={'verdict':'FAIL','revision':'document-history-v10','entry':'../reviewed-v10/site/index.html','requirements':['../REVIEW-v10.md','../TASK.md'],'preSourceDecision':'preliminary','viewports':viewports,'inputs':['Cove.svg','Grove.svg','Quay.svg','Fruit.svg','Jetty.svg'],'rendering':xmlstats,'palettePixels':load('pixels.json'),'failures':[
{'path':'Parent x/y lists, ArrowRight or drag then editor Undo','source':['packages/svgcanvas/core/recalculate.js:427,441','packages/svgcanvas/core/units.js:205,222'],'actualUndo':move,'originalStacks':stack},
{'path':'Parent x/y lists, position controls','actual':'x=32 y=153','expected':'x=32 55 74 101 y=153 155 151 154','source':'packages/svgcanvas/core/undo.js:188-225','artifacts':'measured-input-*/moved.svg','positiveControl':'after-nested-*/child.svg'},
{'path':'Save and reopen tspan, focus, End, leave without text input','source':['packages/svgcanvas/core/svg-exec.js:340-353,374-378','packages/svgcanvas/core/text-actions.js:560-583','src/editor/EditorStartup.js:299-301','packages/svgcanvas/core/undo.js:195'],'rawValuesAndStack':values},
{'path':'Ctrl+Z in text after IME commit','source':'src/editor/EditorStartup.js:277-302','actual':ime,'control':'after2-quickIMEUndo-*/case.json'}],
'secondary':['Empty filechooser selection preserves document but logs undefined.text','Desktop very fast repeated menu opening can miss a menu action','A conflicting ID typed character by character leaves the last unique prefix','Palette deletion uses two confirmations and the editor undo stack remains document-only'],
'caseIndex':outcomes,'caseIndexNote':'Exploratory and failed harness runs retained. See review.md for corrected measurements. Each directory contains raw case.json and trace.jsonl when the run reached completion.',
'chronology':'Read REVIEW-v10.md and TASK.md, authored inputs and ran fixed site. Wrote preliminary. Read source, v9 review, v10 author readback. Ran after*, swiping*, values*, last-directB as supplemental controls.',
'sourceInventory':{'root':'../reviewed-v10/source','license':['LICENSE-MIT.txt','AUTHORS','licenseInfo.json'],'engine':'packages/svgcanvas/core','editor':'src/editor','extensions':12}}
write('results.json',result)
print(xmlstats)
print('Cases',len(outcomes),'screens',sum(1 for p in Path('.').glob('*/*.png') if p.parent.name!='render'))
print('after cases',[(k,d['observations'],d['interrupted']) for k,d in outcomes.items() if k.startswith(('after','swiping','last-')) and (d['observations'] or d['interrupted'])])

