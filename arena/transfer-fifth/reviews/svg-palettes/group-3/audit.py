#!/usr/bin/python3
import io, json, os, sys, subprocess, xml.etree.ElementTree as ET
from pathlib import Path
import cairo, gi
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
from PIL import Image
os.chdir(Path(__file__).resolve().parent)
aliases=['Z25','Z20','Z23','Z11']
def load(p):return json.loads(Path(p).read_text())
def dump(p,d):Path(p).write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
def rgb(s):return list(bytes.fromhex(s[1:]))
def jsrgb(s):return 'rgb('+', '.join(map(str,rgb(s)))+')'
def render(xml,w,h):
    hdl=Rsvg.Handle.new_from_data(xml)
    surf=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h)
    rect=Rsvg.Rectangle();rect.width=w;rect.height=h
    hdl.render_document(cairo.Context(surf),rect)
    f=io.BytesIO();surf.write_to_png(f);return Image.open(f).convert('RGBA')
def verifySVG(p):
    payload=p.read_bytes()
    root=ET.fromstring(payload)
    f=p.name; alias=p.parent.name
    shapes={e.attrib['id']:dict(e.attrib) for e in root.iter() if 'id' in e.attrib}
    w,h=map(int,[root.get('width'),root.get('height')])
    harbor='mainsail' in shapes
    obj={'root':root.tag,'dimensions':[w,h],'xmlShapes':shapes}
    col='#007FFF' if alias=='original' else '#1273A8'
    actual=render(payload,w,h)
    if not harbor and f!='alpha.svg':
        target={'tag':col,'seal':col,'ribbon':'#E87439','pin':'#44BBA4'}
        if f.startswith('S10'):target['seal']='#2B907C'
        if f=='S10-edited.svg':target['ribbon']=col
        if f=='S09-edited.svg':target['ribbon']='#38B37B'
        cmd=['/usr/bin/python3','../../judging/check-svg.py',str(p),'--png',str(p.with_suffix('.checked.png'))]
        for k,c in target.items():cmd+=['--'+k,c]
        r=subprocess.run(cmd,capture_output=True,text=True)
        rdata=json.loads(r.stdout);dump(p.with_suffix('.checked.json'),rdata)
        obj.update(expectedFills=target,librsvgReturn=r.returncode,pixelsOverTwo=rdata['pixelsOverTwo'],samples={k:x['rgba'] for k,x in rdata['samples'].items()},matched=not r.returncode)
    else:
        ref=ET.parse('../../original/samples/harbor.svg' if harbor else 'opacity.svg')
        for k in (['mainsail'] if harbor else ['tag','seal']):
            ref.find('.//*[@id="'+k+'"]').set('fill','#38B37B' if harbor else col)
        expected=render(ET.tostring(ref.getroot()),w,h)
        pts={'mainsail':(74,76),'jib':(114,76),'sun':(155,49)} if harbor else {'tag':(55,49),'seal':(150,49),'tagStroke':(94,49),'sealStroke':(183,49)}
        val={k:actual.getpixel(xy) for k,xy in pts.items()}
        exp={k:expected.getpixel(xy) for k,xy in pts.items()}
        actual.save(p.with_suffix('.checked.png'))
        delta=sum(max(abs(x-y) for x,y in zip(a,b))>2 for a,b in zip(actual.getdata(),expected.getdata()))
        obj.update(samples=val,expected=exp,pixelsOverTwo=delta,matched=(val==exp and delta==0))
    return obj
def shapeStats(a):
    d={'alias':a,'files':{},'pixels':{},'discrepancies':[],'keyboard':{},'extra':{}}
    miss=d['discrepancies']
    groups=('first','second','transfer','phone','adjacent','workaround','keys','recover','retest')
    for group in groups:
        folder=Path(group)/a
        fp=folder/'run.json'
        if not fp.exists():continue
        r=load(fp);s=r['states']
        for down in r['downloads']:
            p=folder/down['file']
            result=verifySVG(p) if p.suffix=='.svg' else load(p)
            d['files'][str(p)]=result
            if p.suffix=='.svg' and not result['matched'] and p.name!='alpha.svg':miss.append(str(p))
        for k,state in s.items():
            if k.startswith(('S02-apply','S04-','S08-S1','S09-applied','S10-S2','S10-T1','S11-applied','S11-undo','S11-redo','S12-applied','S12-mobile-reopened','S12-new-S1','S12-new-undo','tab-applied')) and state.get('file') and 'palette' not in k:
                picture=Image.open(folder/state['file']).convert('RGB');row={}
                for name,(dx,dy) in {'tag':(39,33),'seal':(33,33),'ribbon':(84,18),'pin':(8,8),'mainsail':(37,49),'jib':(7,44),'sun':(28,28)}.items():
                    if name not in state['shapes']:continue
                    shape=state['shapes'][name];x,y=shape['screen'][:2]
                    xy=(int(x+dx),int(y+dy));val=picture.getpixel(xy)
                    row[name]=[xy,val]
                    if 'rgb'+str(val)!=shape['fill']:miss.append([group,k,name,val,shape['fill']])
                d['pixels'][group+'/'+k]=row
        if group=='first':
            ref=s['S04-explicit-before']['shapes']
            for which in ('explicit','implicit'):
                for stage in ('before','applied','undo','redo'):
                    k='S04-'+which+'-'+stage
                    for name,shape in s[k]['shapes'].items():
                        for key,x in shape.items():
                            if key=='screen':continue
                            y=ref[name][key]
                            if key=='fill' and stage in ('applied','redo') and name in ('tag','seal'):y=jsrgb('#1273A8')
                            if x!=y:miss.append([k,name,key,x,y])
        if group=='second':
            for which in ('explicit','implicit'):
                for name in ('tag','seal','ribbon','pin'):
                    k='S05-'+which+'-'+name
                    if s[k+'-selected']['selected']!=[name] or s[k+'-paint']['shapes'][name]['fill']!=jsrgb('#007FFF'):miss.append(k)
            d['extra']['nativeDraw']=[{k:len(s['S07-'+k]['shapes'])} for k in ['open','draw','undo','redo','fixed']]
            d['extra']['newRect']=s['S07-fixed']['shapes']['svg_1']
        for k in ['fixed-other','fixed-right','fixed-undo-nudge','custom-other','custom-right','custom-undo-nudge','retry-after-escape','retry-after-select','retry-undo','tab-trigger','tab-S2','tab-applied','tab-undo','tab-redo']:
            if k in s:
                st=s[k]
                d['keyboard'][k]={'focus':st['focus'],'history':st['history'],'x':st['shapes']['ribbon']['bbox'][0],'fills':[st['shapes'][t]['fill'] for t in ('tag','seal')]}
        if group=='keys':
            d['extra']['access']=r.get('keyboardAccess')
            d['extra']['nonUnit']={k:[[st['shapes'][t][x] for x in ('fill','fillOpacity','strokeOpacity','opacity')] for t in ('tag','seal')] for k,st in s.items() if k in ['alpha-objects','alpha-fill','alpha-undo','alpha-redo']}
    return d
if __name__=='__main__':
    for a in aliases:
        d=shapeStats(a)
        dump(a+'-audit.json',d)
        print(a,len(d['files']),d['discrepancies'],d['extra']['nativeDraw'],d['extra']['newRect']['fill'],len(d['extra'].get('access') or []),d['extra'].get('nonUnit',{}).get('alpha-fill'))
    for f in Path('.').glob('*/original/*.svg'):dump(f.with_suffix('.xml.json'),verifySVG(f))

