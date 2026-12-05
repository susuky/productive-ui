from pathlib import Path
import json,zipfile,importlib.util
from PIL import Image
r=Path('/home/nvidia/ping/productive-ui/evidence/v08');e=r/'kanso-iteration-18'
out={}
with Image.open(e/'fresh-export.png') as im:out['png']={'format':im.format,'size':im.size}
out['svg']={'hasSvg': '<svg' in (e/'fresh-export.svg').read_text(),'text':(e/'fresh-export.svg').read_text()[-1200:]}
out['markdown']=(e/'fresh-export.md').read_text()
data=json.loads((e/'fresh-export.json').read_text());out['json']={'type':type(data).__name__,'keys':list(data) if isinstance(data,dict) else None}
with zipfile.ZipFile(e/'fresh-export.zip') as z:
 out['zip']={'entries':z.namelist(),'sizes':{x.filename:x.file_size for x in z.infolist()}}
 out['zip']['jsonEntries']={n:list(json.loads(z.read(n))) if isinstance(json.loads(z.read(n)),dict) else 'list' for n in z.namelist() if n.endswith('.json') or n.endswith('.excalidraw')}
if importlib.util.find_spec('fitz'):
 import fitz
 with fitz.open(e/'fresh-export.pdf') as pdf:
  out['pdf']={'pages':len(pdf),'page0Size':list(pdf[0].rect),'text':pdf[0].get_text()[:1500]}
  pdf[0].get_pixmap(matrix=fitz.Matrix(1,1)).save(e/'reopened-pdf-page.png')
else:out['pdf']={'header':(e/'fresh-export.pdf').read_bytes()[:8].decode('ascii','replace'),'browserReopen':'reopened-file-pdf.png'}
a=json.loads((r/'daily-and-mature-cold-18/kanso-observatory-board.excalidraw').read_text());b=json.loads((e/'after-authored-native-original.excalidraw').read_text())
fields=['type','x','y','width','height','strokeColor','backgroundColor','fontFamily','fontSize','text','originalText','containerId','boundElements','groupIds']
differences=[]
for el in a['elements']:
 other=next(x for x in b['elements'] if x['id']==el['id'])
 for key in fields:
  if el.get(key)!=other.get(key):differences.append({'id':el['id'],'field':key,'before':el.get(key),'after':other.get(key)})
out['originalNativeComparison']={'differences':differences,'authoredTextGeometryColorsAndBindingsUnchanged':all(d['field']=='boundElements' and d['before'] is None and d['after']==[] for d in differences)}
(e/'actual-export-inspection.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(out,ensure_ascii=False)[:6500])
