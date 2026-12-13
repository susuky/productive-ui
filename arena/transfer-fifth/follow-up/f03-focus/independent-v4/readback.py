#!/usr/bin/python3
import io,json,sys
from pathlib import Path
from xml.etree import ElementTree as ET
import cairo,gi
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
from PIL import Image, ImageChops
base=Path(sys.argv[1]) if len(sys.argv)>1 else Path('.')
svg='{http://www.w3.org/2000/svg}'
ET.register_namespace('',svg[1:-1])
def render(data):
    handle=Rsvg.Handle.new_from_data(data)
    surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,196,150)
    v=Rsvg.Rectangle()
    v.width,v.height=196,150
    handle.render_document(cairo.Context(surface),v)
    buf=io.BytesIO()
    surface.write_to_png(buf)
    return Image.open(buf).convert('RGBA')
def read(file):
    root=ET.parse(file).getroot()
    ref=ET.parse('sample.svg').getroot()
    code=file.parent.name
    name=file.name
    row={'file':str(file.relative_to(base)),'attributes':[],'differences':[]}
    diffs=row['differences']
    grp=root.find(svg+'g')
    orig=ref.find(svg+'g')
    if root.tag!=svg+'svg' or (root.get('width'),root.get('height'))!=('196','150'):diffs.append('root')
    if grp.get('class')!='layer' or grp.findtext(svg+'title')!='Buttons':diffs.append('layer')
    if code=='first' and name.startswith('keys-'):orig[2].set('cx','144')
    if code=='fields':
        continued='continued' in name
        orig[1].set('id','tile檜9v' if continued else 'tile檜9')
        orig[1].set('class','方形 綠茶r' if continued else '方形 綠茶')
    if code=='words':
        continued='continued' in name
        orig[4].text='MO木xSS'+('j' if continued else '')
        # The click lands on a whole screen pixel. Use the canvas location recorded
        # immediately after creation for this point, before any editing and saving.
        width=name.split('-')[-2]
        fresh=json.loads((file.parent/('words-'+width+'.json')).read_text())['actions']
        placed=next(a for a in fresh if a.get('step')=='fast')['objects'][-1]['attrs']
        if abs(float(placed['y'])-66)>.5:diffs.append('placement')
        n=ET.SubElement(orig,svg+'text',{'fill':'#000000','stroke':'#000000','stroke-width':'0','x':'97','y':placed['y'],'id':'svg_1','font-size':'24','font-family':'Serif','text-anchor':'middle'})
        n.text='Fog山n霧'+('z' if continued else '')
    if code=='colors':
        orig[1].set('fill','#007FFF')
        orig[2].set('fill','#007FFF')
        orig[3].set('d','M12 77 H177 L162 93 L177 109 H12 Z')
    if code=='adjacent':orig[2].set('id','dot91k')
    if code=='repro' and 'changed' in name:orig[2].set('id','k')
    if len(grp)!=len(orig):diffs.append('object count')
    for actual,expected in zip(list(grp)[1:],list(orig)[1:]):
        tag=expected.tag[len(svg):]
        row['attributes'].append({'tag':actual.tag[len(svg):],'values':actual.attrib,'text':actual.text})
        if actual.tag!=expected.tag:diffs.append('tag '+tag)
        for k in ('id','class','x','y','width','height','cx','cy','r','fill','stroke','stroke-width','opacity','fill-opacity','stroke-opacity','font-family','font-size','text-anchor','transform'):
            default={'opacity':'1','fill-opacity':'1','stroke-opacity':'1','stroke':'none'}.get(k)
            a,e=actual.get(k,default),expected.get(k,default)
            if a!=e:diffs.append({'tag':tag,'attribute':k,'actual':a,'expected':e})
        if actual.text!=expected.text:diffs.append('text '+tag)
    ids=[x.get('id') for x in grp if x.get('id')]
    row['ids']=ids
    row['duplicate']=len(ids)!=len(set(ids))
    actual=render(file.read_bytes())
    expected=render(ET.tostring(ref,encoding='utf-8'))
    delta=ImageChops.difference(actual,expected)
    row['pixelsDifferent']=sum(1 for rgba in delta.getdata() if any(rgba))
    if code in ('colors','repro','adjacent'):actual.save(file.with_suffix('.render.png'))
    return row
items=[read(p) for p in sorted(base.glob('*/*.svg'))]
out={'reader':'Python ElementTree','renderer':f'librsvg {Rsvg.MAJOR_VERSION}.{Rsvg.MINOR_VERSION}.{Rsvg.MICRO_VERSION}','files':len(items),'items':items}
(base/'xml.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(out['renderer'],len(items),'downloads')
for item in items:
    if item['differences'] or item['pixelsDifferent']:print(item['file'],item['differences'],item['pixelsDifferent'])
