#!/usr/bin/python3
from pathlib import Path
from PIL import Image
import json,sys,math
for d in ['Z09','Z17','Z34','Z28']:
 root=Path(__file__).resolve().parent/(sys.argv[1] if len(sys.argv)>1 else 'full')/d
 if not (root/'observed.json').exists():continue
 rec=json.load(open(root/'observed.json'))
 cap=rec['captures']
 values={}
 for kind in ['explicit','implicit']:
  if not (root/(kind+'.json')).exists():continue
  check=json.load(open(root/(kind+'.json')))
  print(d,kind,'librsvg',check['renderer'],check['pixelsOverTwo'],all(s['rgba']==s['expected'] for s in check['samples'].values()),check['samples']['tag']['rgba'],check['samples']['seal']['rgba'])
  for id in ['tag','seal','ribbon','pin']:
   keys=[kind+'-'+id+'-'+x for x in ['selected','edited','undo']]
   if not all(k in cap for k in keys): continue
   a,b,c=[cap[k] for k in keys]
   print(id,a['selected'],a['shapes'][id]['fill'],b['shapes'][id]['fill'],c['shapes'][id]['fill'])
 for label,s in cap.items():
  if not (root/(label+'.png')).exists():continue
  if not any(label.endswith(k) for k in ['-fill','-undo','-redo','-reopen','-selected','-last','-before','-open','-start','-draw']):continue
  img=Image.open(root/(label+'.png')).convert('RGBA')
  sample={}
  for obj,(x,y,ox,oy) in {'mainsail':(74,76,37,27),'sun':(155,49,127,21),'jib':(115,80,107,32),'tag':(55,49,16,16),'seal':(150,49,117,16),'ribbon':(100,122,16,104),'pin':(37,122,29,114)}.items():
   if obj not in s['shapes']:continue
   g=s['shapes'][obj];sx=math.floor(g['screen'][0]+x-ox);sy=math.floor(g['screen'][1]+y-oy)
   sample[obj]={'svgPoint':[x,y],'screenPoint':[sx,sy],'css':g['fill'],'pixel':img.getpixel((sx,sy)) if 0<=sx<img.width and 0<=sy<img.height else None}
  values[label]=sample
  print(d,label, ' '.join(o+'='+'#'+''.join('%02X'%x for x in (r['pixel'] or [])[:3]) for o,r in sample.items()))
 print('focus',[(k,v['active']) for k,v in cap.items() if k.endswith('-focus')])
 for key in ['S01-renamed','S02-change-saved','S08-reopened','S09-B-return','S10-C-both','S12-warning','S12-cancelled','S12-corrected-saved','S12-broken-received','S12-good-received','S12-original-retained']:
  if key in cap: print(key,cap[key]['paletteUI'])
 print('files',rec['downloads'])
 print('browser errors',rec['errors'])
 print('issues',[(x['id'],x['message'][:240]) for x in rec['issues']])
 (root/'pixels.json').write_text(json.dumps(values,indent=2)+'\n')
