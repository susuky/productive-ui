from pathlib import Path
import sys, json, cairo, re, math
from xml.etree import ElementTree as ET

def comparable(name):
    path=Path(name)
    raw=json.loads(path.read_text())['tree'] if path.suffix=='.json' else None
    def node(el):
        if isinstance(el,dict):return el['type'],el['attrs'],el.get('text'),el['children']
        return el.tag.split('}')[-1],el.attrib,''.join(el.itertext()),list(el)
    root=raw if raw else ET.parse(path).getroot()
    def numeric(v):
        if isinstance(v,str):
            try:
                n=float(re.sub('px$','',v))
                return n if math.isfinite(n) else v
            except ValueError: pass
        return v
    def pathPoints(v):
        # Only the fixture's M/L/Z triangular path. Compare its absolute vertices.
        x=y=0
        out=[]
        for i in range(0,len(v)-1,3):
            command,dx,dy=v[i:i+3]
            if command not in ['M','m','L','l']:return v
            x,y=(x+dx,y+dy) if command.islower() else (dx,dy)
            out.append([x,y])
        if v[-1] in ('Z','z'):
            if out[0]!=out[-1]:out.append(out[0])
            return out
        return v
    out=[]
    def visit(el,level):
        kind,attrs,label,kids=node(el)
        if kind in ('desc','metadata','defs','sodipodi:namedview','namedview'): return
        if kind=='svg':
            view=attrs.get('viewBox')
            out.append([kind,[float(z) for z in view.replace(',',' ').split()] if view else [0,0,numeric(attrs.get('width')),numeric(attrs.get('height'))]])
        else:
            row=[level,kind,attrs.get('id','') if kind not in ('title','tspan') else '']
            if kind in ('text','tspan','title'):row.append((label or '').strip() if not kids else ''.join((node(kid)[2] or '').strip() for kid in kids))
            for k in ('x','y','x1','x2','y1','y2','cx','cy','r','rx','ry','width','height','dx','dy','class','fill','stroke','stroke-width','font-family','font-size','transform','d'):
                value=attrs.get(k)
                if value is None: continue
                if k in ('d','transform'):value=[numeric(z) for z in re.findall(r'[A-Za-z]+|[-+]?(?:\d*\.\d+|\d+)',value)]
                if k in ('fill','stroke') and value.startswith('#'):value=value.lower()
                if k=='d':value=pathPoints(value)
                row.append([k,numeric(value)])
            out.append(row)
        for child in kids:visit(child,level+1)
    visit(root,0)
    return out

def compare(a,b):
    x,y=comparable(a),comparable(b)
    result={'left':str(a),'right':str(b),'changes':[]}
    for i in range(max(len(x),len(y))):
        l,r=x[i] if i<len(x) else None,y[i] if i<len(y) else None
        if l!=r:result['changes'].append([i,l,r])
    if Path(a).suffix=='.svg' and Path(b).suffix=='.svg':
        im=[cairo.ImageSurface.create_from_png(str(Path(n).with_suffix('.render.png'))) for n in [a,b]]
        result['renderSizes']=sizes=[(s.get_width(),s.get_height()) for s in im]
        if sizes[0]==sizes[1]:
            left,right=[memoryview(s.get_data()).cast('I') for s in im]
            result['differentPixels']=sum(k!=v for k,v in zip(left,right))
    return result

if __name__=='__main__':
    for arg in sys.argv[2:]:
        print(json.dumps(compare(sys.argv[1],arg),ensure_ascii=False))
