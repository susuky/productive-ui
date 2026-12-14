import os, sys, json, re, math, gi
from pathlib import Path
import xml.etree.ElementTree as ET
gi.require_version('Rsvg','2.0')
from gi.repository import Rsvg
root=Path(sys.argv[1] if len(sys.argv)>1 else '.')
output=[]
saved={}
for meta in root.glob('*/*-*.json'):
    if meta.name.endswith('-export.json'):continue
    d=json.loads(meta.read_text())
    for item in d['files']:
        saved[meta.parent/Path(item['file']).name]=(item,next((s for s in reversed(d['steps']) if s['label']==item['step']),None))
def num(v):return float(v.removesuffix('px'))
def ltag(e):return e.tag.rsplit('}',1)[-1]
for p in sorted(root.glob('*/*.svg')):
    r={'file':str(p),'issues':[]};output.append(r)
    issue=r['issues'].append
    try:
        data=p.read_bytes()
        svg=ET.fromstring(data)
        assert svg.tag=='{http://www.w3.org/2000/svg}svg'
        ids=[e.attrib['id'] for e in svg.iter() if 'id' in e.attrib]
        if len(set(ids))!=len(ids):issue('duplicate ID')
        for e in svg.iter():
            if any(re.search(r'\b(?:NaN|Infinity|undefined)\b',s) for s in e.attrib.values()):issue('invalid SVG value')
            if ltag(e)=='rect' and min(num(e.get('width')),num(e.get('height')))<0:issue('negative dimension')
        h=Rsvg.Handle.new_from_data(data)
        h.set_dpi(96)
        img=h.get_pixbuf()
        r['size']=[img.get_width(),img.get_height()]
        r['layers']=[e.text for e in svg.iter() if ltag(e)=='title']
        r['names']=ids
        r['text']={e.get('id',''):''.join(e.itertext()) for e in svg.iter() if ltag(e)=='text'}
        r['vis']={e.get('id'):e.attrib for e in svg.iter() if ltag(e) in ('rect','tspan','text') and e.get('id')}
        if not any(img.get_pixels()[3::4]):issue('transparent image')
        if 'paint' in p.name:
            img.savev(str(p.with_suffix('.png')),'png',[],[])
            pix=img.get_pixels()
            def red(x1,y1,x2,y2):
                return sum(1 for y in range(y1,y2) for x in range(x1,x2) if (i:=y*img.get_rowstride()+4*x)>=0 and pix[i]>210 and pix[i+1]<52 and pix[i+2]<52 and pix[i+3]>150)
            r['red']=[red(*a) for a in [(14,90,68,113),(30,120,100,147),(145,10,215,45),(100,10,129,51)]]
            if min(r['red'][:2])<=0 or (('single' not in p.name) != (min(r['red'][2:])>0)):issue('paint region')
        if p in saved:
            f,s=saved[p]
            r['name']=f['suggested']
            r['doc']=[svg.get('width'),svg.get('height')]
            def svglength(c):
                n,unit=re.fullmatch(r'([0-9.]+)(.*)',c).groups()
                return float(n)*{'':1,'px':1,'mm':96/25.4,'cm':96/2.54,'in':96,'pc':16,'pt':96/72}[unit]
            r['size_delta']=[round(svglength(x)-float(y),5) for x,y in zip(r['doc'],s['doc'])]
            if any(abs(d)>.01 for d in r['size_delta']):issue('document size')
            if s.get('filename') and r['name']!=s['filename']:issue('filename '+s['filename'])
            for e in svg.iter():
                key=e.get('id')
                if key in s['els']:
                    a=s['els'][key]
                    if ltag(e)=='text' and ''.join(e.itertext())!=a['txt']:issue(key+' text')
                    if ltag(e)=='rect' and a.get('geo'):
                        for n in ['x','y','width','height','rx','ry']:
                            raw=e.get(n)
                            if raw==None and n in ('rx','ry'):raw=e.get('ry' if n=='rx' else 'rx')
                            if abs(num(raw or '0')-a['geo'][n])>.012:issue([n,raw,a['geo'][n]])
        else:r['trace']='available separately'
    except Exception as e:issue(repr(e))
errors=[r for r in output if r['issues']]
(root/'xml-render.json').write_text(json.dumps(output,ensure_ascii=False,indent=1))
print(len(output),'parsed and rendered',len(errors),'with differences')
for x in errors[:20]:print(x['file'],x['issues'])

