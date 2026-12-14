"""Parse exported files outside the product. No browser state is read here."""
import ctypes as ct
from ctypes.util import find_library
import json, re, sys
from pathlib import Path
from xml.etree import ElementTree as ET
from PIL import Image, ImageChops
root=Path(__file__).resolve().parent
base=root.parents[1]
def read(file):
    return json.loads(file.read_text())
def write(file,data):
    file.write_text(json.dumps(data,ensure_ascii=False,indent=2))
exp=read(base/'judging/expected.json')['graph']
dot=(base/'judging/graph-review.dot').read_text()
east2='Draft, "北場"\n已核，保留原圖'
def ids(nodes,edges):
    return dict(nodes=nodes,edges=edges,correct=(sorted(nodes)==sorted(exp['nodes']) and sorted(edges)==sorted(exp['edges'])))
rsvg=ct.CDLL(find_library('rsvg-2'))
pix=ct.CDLL(find_library('gdk_pixbuf-2.0'))
obj=ct.CDLL(find_library('gobject-2.0'))
rsvg.rsvg_handle_new_from_file.argtypes=[ct.c_char_p,ct.c_void_p]
rsvg.rsvg_handle_new_from_file.restype=ct.c_void_p
rsvg.rsvg_handle_get_pixbuf.argtypes=[ct.c_void_p]
rsvg.rsvg_handle_get_pixbuf.restype=ct.c_void_p
pix.gdk_pixbuf_savev.argtypes=[ct.c_void_p,ct.c_char_p,ct.c_char_p,ct.c_void_p,ct.c_void_p,ct.c_void_p]
pix.gdk_pixbuf_savev.restype=ct.c_int
obj.g_object_unref.argtypes=[ct.c_void_p]
obj.g_object_unref.restype=None
def render(src,dst):
    handle=rsvg.rsvg_handle_new_from_file(bytes(src),None)
    if not handle:raise ValueError('librsvg open')
    image=rsvg.rsvg_handle_get_pixbuf(handle)
    if not image:raise ValueError('librsvg render')
    ok=pix.gdk_pixbuf_savev(image,bytes(dst),b'png',None,None,None)
    obj.g_object_unref(image)
    obj.g_object_unref(handle)
    if not ok:raise ValueError('gdk-pixbuf save')
def svg(path):
    xml=ET.parse(path).getroot()
    groups=list(xml.iter('{*}g')) or xml.findall('.//{*}g')
    entities=[g.findtext('{*}title') for g in groups if g.get('class')=='node']
    links=[g.findtext('{*}title').split('->') for g in groups if g.get('class')=='edge']
    screens=path.with_name(path.stem+'-rsvg.png')
    render(path,screens)
    return {**ids(entities,links),'bounds':xml.get('viewBox'),'librsvg':screens.name,'labels':[t.text for t in xml.findall('.//{*}text')],'controls':[t.tag for t in xml.iter() if t.tag.split('}')[-1] in ('input','button','foreignObject')]}
def graph_json(path):
    src=read(path); nodes={n['_gvid']:n['name'] for n in src['objects']}
    return ids(list(nodes.values()),[[nodes[e['tail']],nodes[e['head']]] for e in src['edges']])
def native(path):
    t=path.read_text()
    if path.suffix=='.xdot':
        return ids(re.findall(r'^\s*(\w+)\s+\[_draw_',t.split('style="rounded,filled"')[-1],re.M), [list(e) for e in re.findall(r'^\s*(\w+)\s*->\s*(\w+)',t,re.M)])
    if path.suffix=='.plain':
        lines=[s.split() for s in t.splitlines() if s.strip()]
        return ids([x[1] for x in lines if x[0]=='node'],[x[1:3] for x in lines if x[0]=='edge'])
    if path.suffix=='.ps':
        page=t.split('%%Page:')[-1].split('%%PageTrailer')[0]
        return {**ids(re.findall(r'^% (\w+)$',page,re.M), [list(e) for e in re.findall(r'^% (\w+)->(\w+)$',page,re.M)]),'onePage':'%%Pages: 1' in t,'header':t.splitlines()[0]}
def review(path):
    doc=read(path)
    selected='selectedNode' if 'selectedNode' in doc else 'selected'
    note=exp['eastNote'] if path.name=='review.json' else east2
    return dict(sourceFields=list(doc),dot=doc.get('dot'),dotExact=doc.get('dot')==dot,engine=doc.get('engine'),idKey=selected,selected=doc.get(selected),notes=doc.get('notes'),correct=doc.get('dot')==dot and doc.get('engine')=='neato' and doc.get(selected)=='east' and doc.get('notes')=={'east':note,'west':exp['westNote']})
def png(path):
    pic=Image.open(path);pic.load()
    data=dict(width=pic.width,height=pic.height,mode=pic.mode,format=pic.format)
    rgb=pic.convert('RGB')
    data['actualBounds']=ImageChops.difference(rgb,Image.new('RGB',pic.size,rgb.getpixel((0,0)))).getbbox()
    data['labelInk']=sum(rgb.convert('L').histogram()[:100])
    return data
def inspect(d):
    one={}
    for f in d.iterdir():
        if not f.is_file():continue
        if f.suffix=='.svg':one[f.name]=svg(f)
        elif f.name in ('graph.png','neato.png'):one[f.name]=png(f)
        elif f.name=='neato.json':one[f.name]=graph_json(f)
        elif f.name in ('review.json','continued.json','reexport.json'):one[f.name]=review(f)
        elif f.suffix in ('.plain','.xdot','.ps'):one[f.name]=native(f)
    write(d/'readings.json',one)
    print(d.relative_to(root),len(one),[name for name,x in one.items() if x.get('correct')==False],one.get('neato.png'))
    return one
if __name__=='__main__':
 for run in sys.argv[1:] or ['first','recovery']:
    for f in sorted((root/run).glob('*/*/run.json')):
        if read(f).get('ended'):inspect(f.parent)
,page,re.M), [list(e) for e in re.findall(r'^% (\w+)->(\w+)$',t,re.M)]),'onePage':'%%Pages: 1' in t,'header':t.splitlines()[0]}
def review(path):
    doc=read(path)
    selected='selectedNode' if 'selectedNode' in doc else 'selected'
    note=exp['eastNote'] if path.name=='review.json' else east2
    return dict(sourceFields=list(doc),dot=doc.get('dot'),dotExact=doc.get('dot')==dot,engine=doc.get('engine'),idKey=selected,selected=doc.get(selected),notes=doc.get('notes'),correct=doc.get('dot')==dot and doc.get('engine')=='neato' and doc.get(selected)=='east' and doc.get('notes')=={'east':note,'west':exp['westNote']})
def png(path):
    pic=Image.open(path);pic.load()
    data=dict(width=pic.width,height=pic.height,mode=pic.mode,format=pic.format)
    rgb=pic.convert('RGB')
    data['actualBounds']=ImageChops.difference(rgb,Image.new('RGB',pic.size,rgb.getpixel((0,0)))).getbbox()
    data['labelInk']=sum(rgb.convert('L').histogram()[:100])
    return data
def inspect(d):
    one={}
    for f in d.iterdir():
        if not f.is_file():continue
        if f.suffix=='.svg':one[f.name]=svg(f)
        elif f.name in ('graph.png','neato.png'):one[f.name]=png(f)
        elif f.name=='neato.json':one[f.name]=graph_json(f)
        elif f.name in ('review.json','continued.json','reexport.json'):one[f.name]=review(f)
        elif f.suffix in ('.plain','.xdot','.ps'):one[f.name]=native(f)
    write(d/'readings.json',one)
    print(d.relative_to(root),len(one),[name for name,x in one.items() if x.get('correct')==False],one.get('neato.png'))
    return one
if __name__=='__main__':
 for run in sys.argv[1:] or ['first','recovery']:
    for f in sorted((root/run).glob('*/*/run.json')):
        if read(f).get('ended'):inspect(f.parent)
,page,re.M)]),'onePage':'%%Pages: 1' in t,'header':t.splitlines()[0]}
def review(path):
    doc=read(path)
    selected='selectedNode' if 'selectedNode' in doc else 'selected'
    note=exp['eastNote'] if path.name=='review.json' else east2
    return dict(sourceFields=list(doc),dot=doc.get('dot'),dotExact=doc.get('dot')==dot,engine=doc.get('engine'),idKey=selected,selected=doc.get(selected),notes=doc.get('notes'),correct=doc.get('dot')==dot and doc.get('engine')=='neato' and doc.get(selected)=='east' and doc.get('notes')=={'east':note,'west':exp['westNote']})
def png(path):
    pic=Image.open(path);pic.load()
    data=dict(width=pic.width,height=pic.height,mode=pic.mode,format=pic.format)
    rgb=pic.convert('RGB')
    data['actualBounds']=ImageChops.difference(rgb,Image.new('RGB',pic.size,rgb.getpixel((0,0)))).getbbox()
    data['labelInk']=sum(rgb.convert('L').histogram()[:100])
    return data
def inspect(d):
    one={}
    for f in d.iterdir():
        if not f.is_file():continue
        if f.suffix=='.svg':one[f.name]=svg(f)
        elif f.name in ('graph.png','neato.png'):one[f.name]=png(f)
        elif f.name=='neato.json':one[f.name]=graph_json(f)
        elif f.name in ('review.json','continued.json','reexport.json'):one[f.name]=review(f)
        elif f.suffix in ('.plain','.xdot','.ps'):one[f.name]=native(f)
    write(d/'readings.json',one)
    print(d.relative_to(root),len(one),[name for name,x in one.items() if x.get('correct')==False],one.get('neato.png'))
    return one
if __name__=='__main__':
 for run in sys.argv[1:] or ['first','recovery']:
    for f in sorted((root/run).glob('*/*/run.json')):
        if read(f).get('ended'):inspect(f.parent)
,page,re.M), [list(e) for e in re.findall(r'^% (\w+)->(\w+)$',t,re.M)]),'onePage':'%%Pages: 1' in t,'header':t.splitlines()[0]}
def review(path):
    doc=read(path)
    selected='selectedNode' if 'selectedNode' in doc else 'selected'
    note=exp['eastNote'] if path.name=='review.json' else east2
    return dict(sourceFields=list(doc),dot=doc.get('dot'),dotExact=doc.get('dot')==dot,engine=doc.get('engine'),idKey=selected,selected=doc.get(selected),notes=doc.get('notes'),correct=doc.get('dot')==dot and doc.get('engine')=='neato' and doc.get(selected)=='east' and doc.get('notes')=={'east':note,'west':exp['westNote']})
def png(path):
    pic=Image.open(path);pic.load()
    data=dict(width=pic.width,height=pic.height,mode=pic.mode,format=pic.format)
    rgb=pic.convert('RGB')
    data['actualBounds']=ImageChops.difference(rgb,Image.new('RGB',pic.size,rgb.getpixel((0,0)))).getbbox()
    data['labelInk']=sum(rgb.convert('L').histogram()[:100])
    return data
def inspect(d):
    one={}
    for f in d.iterdir():
        if not f.is_file():continue
        if f.suffix=='.svg':one[f.name]=svg(f)
        elif f.name in ('graph.png','neato.png'):one[f.name]=png(f)
        elif f.name=='neato.json':one[f.name]=graph_json(f)
        elif f.name in ('review.json','continued.json','reexport.json'):one[f.name]=review(f)
        elif f.suffix in ('.plain','.xdot','.ps'):one[f.name]=native(f)
    write(d/'readings.json',one)
    print(d.relative_to(root),len(one),[name for name,x in one.items() if x.get('correct')==False],one.get('neato.png'))
    return one
if __name__=='__main__':
 for run in sys.argv[1:] or ['first','recovery']:
    for f in sorted((root/run).glob('*/*/run.json')):
        if read(f).get('ended'):inspect(f.parent)
