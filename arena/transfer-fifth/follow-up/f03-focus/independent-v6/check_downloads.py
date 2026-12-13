#!/usr/bin/python3
# Independent XML inventory and comparison. librsvg/Cairo operates outside Chromium.
import json,sys,copy
from pathlib import Path
import xml.etree.ElementTree as ET
import gi,cairo
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
ns='{http://www.w3.org/2000/svg}'
ET.register_namespace('',ns[1:-1])
tags=['rect','circle','ellipse','line','path','polygon','polyline','text']
def inventory(root):
    return [dict(tag=el.tag.split('}')[-1],id=el.get('id'),attrs=el.attrib,text=''.join(el.itertext())) for el in root.iter() if el.tag.split('}')[-1] in tags]
def pixels(tree,png=None):
    image=Rsvg.Handle.new_from_data(ET.tostring(tree,encoding='utf-8'))
    w,h=map(int,(tree.get('width'),tree.get('height')))
    surface=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h)
    rect=Rsvg.Rectangle()
    rect.x=0;rect.y=0;rect.width=w;rect.height=h
    image.render_document(cairo.Context(surface),rect)
    if png:surface.write_to_png(str(png))
    return bytes(surface.get_data())
def diff(a,b):return sum(a[n:n+4]!=b[n:n+4] for n in range(0,len(a),4)) if len(a)==len(b) else 'different size'
def norm(attr,value):
    if attr in ('fill','stroke'): return (value or ('none' if attr=='stroke' else 'black')).lower()
    if attr in ('fill-opacity','stroke-opacity','opacity'):return float(value or 1)
    if attr in ('x','y','cx','cy','r','rx','ry','stroke-width','width','height','font-size','x1','y1','x2','y2') and value is not None:
        try:return float(value)
        except ValueError:pass
    return value
def compare(before,after):
    discrepancy=[]
    def order(seq):return [s['id'] for s in seq]
    if order(before)!=order(after):discrepancy.append(dict(canvas=order(before),download=order(after)))
    for a,b in zip(before,after):
        if a['id']!=b['id']:continue
        if b['tag']!=a['tag'] or b['text']!=a['text']:discrepancy.append([a['id'],'text/tag',a['text'],b['text']])
        for k in ('id','class','x','y','cx','cy','r','rx','ry','x1','y1','x2','y2','width','height','stroke','fill','stroke-width','stroke-opacity','fill-opacity','opacity','font-size','font-family','transform'):
            x=norm(k,a['attrs'].get(k));y=norm(k,b['attrs'].get(k))
            if x!=y:discrepancy.append([a['id'],k,x,y])
    return discrepancy
def fixture(case,width,stem):
    if case=='fromgrid_tap':case='move_top'
    elif case=='fromgrid_swipe':case='swipes'
    if case in ('swipes','rename','clean_swipe','clean_move_top','clean_clone','clean_delete','clone','delete','move_top','pure','onlyswipe'):
        tree=ET.parse('../independent-v5/bay.svg').getroot()
        group=tree.find(ns+'g');teak=group.find(ns+'rect')
        if case=='rename':teak.set('id','松灣5r')
        if case.removeprefix('clean_') in ['move_top','clone','delete'] and stem!='undo':
            if case.endswith('clone'):
                item=copy.deepcopy(teak);item.attrib.update(id='svg_1',x='36',y='32');group.append(item)
            else:
                group.remove(teak)
                if case.endswith('move_top'):group.append(teak)
        return tree
    tree=ET.parse('coast.svg').getroot()
    group=tree.find(ns+'g')
    a,b,c,d=[group.find(ns+x) for x in ('rect','circle','path','text')]
    if case=='draw':
        a.set('x','11');b.set('cy','35')
        delta=0 if width=='320' else .5
        ET.SubElement(group,ns+'line',{'x1':'18','y1':str(146+delta),'x2':'164','y2':str(155+delta),'id':'svg_1','stroke':'#000000','stroke-width':'5','fill':'none'})
    elif case=='fresh':
        if stem!='undo':
            el=ET.SubElement(group,ns+'text',{'x':'21','y':('156' if width=='320' else '156.5'),'id':'svg_1','font-size':'24','font-family':'Serif','text-anchor':'middle','fill':'#000000','stroke':'#000000','stroke-width':'0'})
            el.text='Bay家r灣'
    elif case=='existing':d.text='SuZ家r灣nset'
    elif case=='palette':
        for elem in a,b:elem.set('fill','#FF0000')
        c.set('d','M12 79 L188 79 L177 94 L12 94 Z')
    elif case=='type':
        a.set('id','Coveq');a.set('class','晨潮k灣'+('礁' if stem=='part-two' and width!='1440' else ''))
        if stem=='part-two' and width=='1440':b.set('class','ocean礁')
    elif case=='named':
        for elem in a,b:elem.set('fill','#3B9DB5')
        if stem=='continued':c.set('fill','#D58435')
        b.set('class','ocean淺海')
    elif case in ('switch','switchfield'):
        a.set('class','rosea');c.set('class','sandb')
    else: return None
    return tree
def main():
    out=Path(sys.argv[1]);out.mkdir(parents=True)
    findings=[];raster=[]
    prefix=sys.argv[2] if len(sys.argv)>2 else ''
    for path in sorted(Path('records').glob(prefix+'*/*/*.svg')):
        v,width,case=path.parent.name.split('-',2)
        tree=ET.parse(path).getroot()
        shapes=inventory(tree)
        steps={x['label']:x for x in map(json.loads,(path.parent/'steps.jsonl').read_text().splitlines())}
        snapshot=steps.get('saved-'+path.stem)
        row={'file':str(path),'version':v,'viewport':int(width),'case':case,'download':snapshot.get('filename') if snapshot else None,'count':len(shapes),'order':[s['id'] for s in shapes],'shapes':shapes}
        row['canvasDifference']=compare(snapshot['shapes'],shapes) if snapshot else ['no snapshot']
        expected=fixture(case,width,path.stem)
        actual=pixels(tree,out/(path.parent.parent.name+'-'+path.parent.name+'-'+path.stem+'.png'))
        if expected is not None:
            row['taskDifference']=compare(inventory(expected),shapes)
            row['differentPixels']=diff(pixels(expected),actual)
        if any(row.get(k) for k in ('canvasDifference','taskDifference','differentPixels')):print(path,'canvas',row['canvasDifference'],'task',row.get('taskDifference'),'pixels',row.get('differentPixels'))
        findings.append(row)
    (out/'downloads.json').write_text(json.dumps(findings,ensure_ascii=False,indent=2))
    print('XML parsed',len(findings),'v6',sum(r['version']=='v6' for r in findings),'v5',sum(r['version']=='v5' for r in findings))
if __name__=='__main__':main()

