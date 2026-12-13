#!/usr/bin/python3
from pathlib import Path
import json,sys,io,re
import xml.etree.ElementTree as ET
import gi,cairo
gi.require_version("Rsvg","2.0")
from gi.repository import Rsvg
from PIL import Image
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path('.')
fixtures=Path('../../../private/svg/fixtures')
def output(name, data):
    (root/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def draw(data, w, h):
    render=Rsvg.Handle.new_from_data(data)
    surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h)
    cairoctx=cairo.Context(surface)
    box=Rsvg.Rectangle()
    box.x=box.y=0;box.width=w;box.height=h
    render.render_document(cairoctx,box)
    buf=io.BytesIO()
    surface.write_to_png(buf);buf.seek(0)
    return Image.open(buf).convert('RGBA')
def elem(root,attr):
    return root.find(".//*[@id='"+attr+"']")
def attr(t):
    return {'id':t.get('id'),'txt':''.join(t.itertext()),'x':float(t.get('x')),'y':float(t.get('y')),'anchor':t.get('text-anchor','start'),'font':t.get('font-size'),'fill':t.get('fill')}
def sample(im):
    return {k:im.getpixel(xy) for k,xy in [('tag',(55,49)),('seal',(150,49)),('tag_stroke',(16,49)),('seal_stroke',(117,49)),('ribbon',(104,122)),('pin',(37,122))]}
def verify_tags(f,tree,im,move):
    ref=ET.parse(fixtures/'tags-implicit.svg' if move else 'opacity.svg').getroot()
    if not move or f.parent.name.endswith('redo'):
        for k in ['tag','seal']:elem(ref,k).set('fill','#2368CD')
    if move:elem(ref,'ribbon').set('d','M17 104 H187 L167 122 L187 140 H17 Z')
    expected=draw(ET.tostring(ref),204,152)
    mismatches=sum(x!=y for x,y in zip(expected.getdata(),im.getdata()))
    tags={n:dict(elem(tree,n).attrib) for n in ['tag','seal','ribbon','pin']}
    styles=['fill','stroke','stroke-width','stroke-opacity','fill-opacity','opacity']
    keep=all(elem(ref,k).get(a,'1').lower()==v.get(a,'1').lower() for k,v in tags.items() for a in styles)
    return dict(shapeAttributes=tags,stylesCorrect=keep,pixelDifferences=mismatches,samples=sample(im),expectedSamples=sample(expected),ok=keep and not mismatches)
def verify_text(f,tree,im):
    observed=[attr(t) for t in tree.findall('.//{*}text')]
    mode=f.parent.name.split('-')[-1]
    check={'texts':observed,'visibleInkBounds':[]}
    background=(247,241,221,255)
    for y1,y2 in [(0,90),(90,160)]:
        coords=[(x,y) for y in range(y1,y2) for x in range(im.width) if im.getpixel((x,y))!=background]
        check['visibleInkBounds'].append([min(v[0] for v in coords),min(v[1] for v in coords),max(v[0] for v in coords),max(v[1] for v in coords)] if coords else None)
    new=mode in ['new','chinese']
    expected={'caption':'Harbor'}
    if 'step-' in f.name:
        if new:expected['svg_1']='Li繁Q中me' if '1' in f.name else 'Li繁Q中m港B灣e'
        else:expected['caption']='Harb繁Q中or' if '1' in f.name else 'Harb繁Q中o港B灣r'
    elif f.name in ['restored.svg','observed.svg']:
        if new:expected['svg_1']='Lime' if mode=='new' else '繁中Q'
        else:expected['caption']='HarborLime'
    else:return check
    is_primary='step-' in f.name and ('primary' in f.parts or 'controls' in f.parts)
    base_x=42 if is_primary else 120
    check['expected']=expected
    check['identityAndAnchor']=len(observed)==len(expected) and all(
        (t['id']=='caption' and t['x']==25 and t['y']==80 and t['anchor']=='start' and t['font']=='20' and t['fill'].lower()=='#173b50') or
        (t['id']=='svg_1' and t['x']==base_x and abs(t['y']-128)<=0.5 and t['anchor']=='middle') for t in observed)
    check['stringMatches']={o['id']:o['txt'] for o in observed}==expected
    check['ok']=check['identityAndAnchor'] and check['stringMatches']
    return check
def verify_one(f):
    data=f.read_bytes()
    xml=ET.fromstring(data);w,h=map(lambda a:int(xml.get(a)),['width','height'])
    im=draw(data,w,h)
    path=root/'rendered'/f.relative_to(root).with_suffix('.png')
    path.parent.mkdir(parents=True,exist_ok=True)
    im.save(path)
    if f.name in ['after-move.svg','painted.svg']:return verify_tags(f,xml,im,f.name=='after-move.svg')
    if f.name=='seal.svg':
        ref=ET.parse(fixtures/'tags.svg').getroot()
        elem(ref,'seal').set('cx','151')
        if f.parent.name.endswith('-redo'):elem(ref,'tag').set('x','17')
        expected=draw(ET.tostring(ref),204,152)
        mismatches=sum(a!=b for a,b in zip(expected.getdata(),im.getdata()))
        return dict(cx=elem(xml,'seal').get('cx'),x=elem(xml,'tag').get('x'),pixelDifferences=mismatches,ok=(float(elem(xml,'seal').get('cx'))==151 and not mismatches))
    if f.name=='drawing.svg':
        box=next(t for t in xml.findall('.//{*}rect') if t.get('id')!='tag')
        return dict(rect=box.attrib,ok=all(float(box.get(k))==n for k,n in [('width',34),('height',23),('opacity',0.55),('stroke-width',7)]))
    return verify_text(f,xml,im)
results={}
timings={}
for journal in sorted(root.glob('*/*/*/journal.json')):
    d=json.loads(journal.read_text())
    for file in d['downloads']:
        f=journal.parent/file['file']
        try:
            if f.suffix=='.json':
                obj=json.loads(f.read_text());width=d['size'][0]
                if f.name=='transferred.json':width={320:390,390:1440,1440:320}[width]
                result={'content':obj,'ok':obj=={'name':'墨水 '+str(width),'colors':['#2368CD','#F2A527','#D33377']}}
            else:result=verify_one(f)
        except Exception as ex:result={'error':repr(ex)}
        results[str(f.relative_to(root))]=result
    ev=next((s['events'] for s in d['steps'] if s['op']=='events'),None)
    if ev:
        base=next(e['at'] for e in ev if e['kind']=='focusin' and e['id']=='text')
        timings[str(journal.relative_to(root))]=[{'tAfterFocusMs':e['at']-base,'event':e['kind'],'input':e.get('input'),'selection':e['sel']} for e in ev if e['kind']=='input' or (e['kind']=='selectionchange' and e['sel'][0]!=e['sel'][1])]
output('xml-render.json',results)
output('input-events.json',timings)
print('Native files',len(results),'parse/render exceptions',[(k,v) for k,v in results.items() if 'error' in v][:3])
for key in ['swatches.json','transferred.json','painted.svg','after-move.svg','seal.svg','drawing.svg','observed.svg','restored.svg','step-1-saved.svg','step-2-saved.svg']:
    vec=[(k,v) for k,v in results.items() if k.endswith(key) and '-original' not in k]
    print(key,len(vec),'correct',sum(v.get('ok',False) for k,v in vec),'mismatches',[k for k,v in vec if not v.get('ok',False)][:8])

