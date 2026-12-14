#!/usr/bin/python3
from pathlib import Path
import xml.etree.ElementTree as ET
import re, subprocess, math, sys, json
import gi,cairo
gi.require_version("Rsvg","2.0")
from gi.repository import Rsvg
import os
HERE=Path(__file__).resolve().parent
ROOT=HERE.parent.parent
D=HERE/os.environ.get("PAPER_REVIEW_OUT","")
def read(p):return json.loads(p.read_text())
def put(p,obj):p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
def tag(x):return x.tag.split('}')[-1]
def tree(x):return (tag(x),x.attrib,(x.text or '').strip(),[tree(c) for c in x])
def numbers(a):return [float(n) for n in re.findall(r'[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?',a)]
def render(svg):
    handle=Rsvg.Handle.new_from_file(str(svg))
    surf=cairo.ImageSurface(cairo.FORMAT_ARGB32,840,1188)
    ctx=cairo.Context(surf);ctx.set_source_rgb(1,1,1);ctx.paint()
    viewport=Rsvg.Rectangle();viewport.x=0;viewport.y=0;viewport.width=840;viewport.height=1188
    success=handle.render_document(ctx,viewport)
    surf.write_to_png(str(svg.with_suffix('.render.png')))
    return success
def svgRead(file,page,button=False):
    root=ET.parse(file).getroot()
    dims=(root.get('width'),root.get('height'),root.get('viewBox'))
    tags=[tag(x) for x in root]
    data={'dimensions':dims,'tags':tags,'rows':[],'errors':[]}
    if dims!=('210mm','297mm','0 0 210 297'):data['errors'].append('A4')
    if tags!=['g']*len(page['stickers']):data['errors'].append('wrong sticker count or extra guides')
    for item,g in zip(page['stickers'],root):
        rect,art=g[0],g[1]
        trans=g.attrib.get('transform','')
        coords=numbers(trans)+[float(rect.get(k)) for k in ['width','height']]
        wanted=[item['x'],item['y'],item['rotation'],item['width']/2,item['height']/2,item['width'],item['height']]
        strings=[x.text or '' for x in g if tag(x)=='text']
        lines=[item['text']]+([item['date']] if item['date'] else [])
        symbols=[tag(x) for x in art]
        motifShapes={'arc':['circle']*4,'bloom':['ellipse']*8+['circle'],'spark':['path'],'prism':['path']*3}
        ok=(trans.startswith('translate(') and ') rotate(' in trans and len(coords)==7 and max(abs(a-b) for a,b in zip(coords,wanted))<=1e-6 and
            rect.get('fill')==item['color'] and strings==lines and symbols==motifShapes[item['motif']] and
            [tag(x) for x in g]==['rect','g']+['text']*len(lines) and rect.get('stroke') in (None,'none'))
        data['rows'].append(dict(id=item['id'],xyAnglePivotSize=coords,color=rect.get('fill'),texts=strings,artwork=symbols,ok=ok))
        if not ok:data['errors'].append(item['id'])
    if not button:
        data['renderedBy']='librsvg / Cairo 4 px/mm'
        if not render(file):data['errors'].append('no render')
    return data
def rgb(p):
    pct=numbers(p.attrib.get('fill',''))
    return '#'+''.join(f"{round(i*2.55):02x}" for i in pct)
def pdfRead(file,page):
    ptmm=25.4/72
    info=subprocess.check_output(['pdfinfo',str(file)],text=True)
    text=subprocess.check_output(['pdftotext','-raw',str(file),'-'],text=True)
    vector=file.with_suffix('.vector.svg')
    subprocess.run(['pdftocairo','-svg',str(file),str(vector)],check=True)
    subprocess.run(['pdftocairo','-singlefile','-png','-r','101.6',str(file),str(file.with_suffix('.pdf-render'))],check=True)
    root=ET.parse(vector).getroot()
    dims=[float(i)*ptmm for i in re.search(r'Page size:\s*([\d.]+) x ([\d.]+)',info).groups()]
    count=int(re.search(r'Pages:\s*(\d+)',info).group(1))
    result=dict(pageMm=dims,count=count,pdfinfo=info,text=text,art=[],errors=[])
    if count!=1 or any(abs(dim-want)>.5 for dim,want in zip(dims,[210,297])):result['errors'].append('paper')
    expectedText=''.join(s['text']+s['date'] for s in page['stickers'])
    if ''.join(text.split())!=''.join(expectedText.split()):result['errors'].append('text')
    paths=[x for x in root if tag(x)=='path']
    result['pathCount']=len(paths)
    index=0
    for s in page['stickers']:
        shape=paths[index]
        # The first line of a rounded sticker lies on its top edge.
        # Reproject only line endpoints onto the measured local axes.
        points=[complex(float(x),float(y))*ptmm for x,y in re.findall(r'[ML] ([-\d.]+) ([-\d.]+)',shape.get('d'))]
        uv=points[1]-points[0];unit=uv/abs(uv)
        theta=math.degrees(math.atan2(uv.imag,uv.real))
        local=[p/unit for p in points]
        x1,x2=min(z.real for z in local),max(z.real for z in local)
        y1,y2=min(z.imag for z in local),max(z.imag for z in local)
        center=complex((x1+x2)/2,(y1+y2)/2)*unit
        w,h=x2-x1,y2-y1
        pos=[center.real-w/2,center.imag-h/2,w,h]
        delta=max(abs(a-s[k]) for a,k in zip(pos,['x','y','width','height']))
        angleError=abs(theta-s['rotation'])
        ink=rgb(shape)
        n={'arc':4,'bloom':9,'spark':1,'prism':3}[s['motif']]
        decorations=paths[index+1:index+1+n]
        ok=ink==s['color'] and delta<.5 and angleError<.1 and len(decorations)==n
        result['art'].append(dict(id=s['id'],color=ink,xywhMm=pos,angle=theta,maxErrorMm=delta,angleError=angleError,motifPaths=len(decorations),ok=ok))
        if not ok:result['errors'].append(s['id'])
        index+=n+1
    if index!=len(paths):result['errors'].append('extra drawing')
    return result
def go(key):
    directory=D/'print'/key
    m=D/'migration'/key
    trace=read(directory/'trace.json')
    project=read(ROOT/'judging/expected.json')['label']['finalProject']
    sample=read(ROOT/'original/product/sample.json')
    sample['pages'][1]['stickers'][4]['text']='Volunteer, 北側'
    report={'original':{},'native':{}}
    for p in sample['pages']:
        report['original'][p['name']]=svgRead(m/('upgraded-'+p['name']+'.svg'),p)
    for p in project['pages']:
        name=p['name'];file=directory/(name+'.svg');button=directory/(name+'-button.svg')
        event=next(e for e in trace['print'] if e['key']==name)
        svg=svgRead(file,p);btn=svgRead(button,p,True)
        same=tree(ET.parse(file).getroot())==tree(ET.parse(button).getroot())
        pdf=pdfRead(directory/(name+'.pdf'),p)
        row=dict(svg=svg,printEvent=event,button=btn,samePrintedDrawing=same,pdf=pdf)
        report['native'][name]=row
        print(key,name,'SVG',svg['errors'],'Print',btn['errors'],event.get('before'),event.get('type'),same,'PDF',pdf['errors'],[round(d,4) for d in pdf['pageMm']],round(max(i['maxErrorMm'] for i in pdf['art']),5),round(max(i['angleError'] for i in pdf['art']),5))
    put(directory/'measurement.json',report)
if __name__=='__main__':
    for a in ['Y17','Y21','Y11','Y33']:
        for w in (1440,390,320):go(a+'-'+str(w))
