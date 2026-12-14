from pathlib import Path
from collections import Counter
import json,sys,datetime,xml.etree.ElementTree as ET,math,re
from PIL import Image
def read(p):return p.read_text()
def get(p):return json.loads(read(p))
def save(p,v):p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def utc():return datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='milliseconds')
def compare(tested,ref):
    lines,expected=tested.split('\n'),ref.split('\n')
    points=[]
    for i in range(max(len(lines),len(expected))):
        a=lines[i] if i<len(lines) else ''
        b=expected[i] if i<len(expected) else ''
        diffs=[dict(column=j+1,expected=b[j:j+1],actual=a[j:j+1]) for j in range(max(len(a),len(b))) if a[j:j+1]!=b[j:j+1]]
        points.append(dict(row=i+1,columns=len(a),expectedLength=len(b),text=a,differences=diffs))
    return dict(equal=tested==ref,rows=points)
def audit(d):
    w,h=map(int,d.name.split('x'))
    original=Path('../../judging/smoke-4')/str(w)
    native={name:read(d/(name+'.txt')) for name in ['extended','undo','redo','redo-clipboard','basic','basic-clipboard','marked','back','reopened','default','desk','received','fork','recipient-change','sender-final']}
    ref={'redo':'extended','redo-clipboard':'clipboard','basic-clipboard':'basic','sender-final':'desk'}
    check={name:compare(t,read(original/(ref.get(name,name)+'.txt'))) for name,t in native.items()}
    checks={s:r['equal'] for s,r in check.items()}
    svgs={}
    for filename,source in [('first','redo'),('second','basic'),('marked','marked'),('back','back'),('desk','desk'),('fork','fork'),('recipient-change','recipient-change')]:
        file=next((d/filename).glob('*.svg'))
        xml=ET.parse(file)
        ns='{http://www.w3.org/2000/svg}'
        root=xml.getroot()
        texts=[''.join(row.itertext()) for row in xml.iter(ns+'text')]
        desktop=get(d/filename/'standalone.json')
        nativeView=get(d/(source+'-svg.json'))
        paint=desktop['lines']
        geometry=[(z['bbox']['x'],z['bbox']['y'],z['bbox']['width'],z['bbox']['height']) for z in paint]
        size=desktop['size']
        inBounds=all(x>=-0.1 and y>=-0.1 and x+width<=size['width']+0.1 and y+height<=size['height']+0.1 for x,y,width,height in geometry)
        positions=[p['positions'] for p in paint]
        dx=[q[0]-p[0] for line in positions for p,q in zip(line,line[1:])]
        dy=[v[0][1]-u[0][1] for u,v in zip(positions,positions[1:])]
        aligned=all(abs(a[0]-b[0])<0.1 for l in positions for a,b in zip(l,positions[0])) and min(dx)>0 and min(dy)>0 and max(dy)-min(dy)<0.1
        deps=[]
        for el in xml.iter():
            for k,v in el.attrib.items():
                if k.endswith('href') and not v.startswith(('data:','#')):deps.append(v)
            if el.tag==ns+'style':
                css=''.join(el.itertext())
                deps+=[u[:120] for u in re.findall(r'url\(\s*["\']?([^"\')\s]+)',css) if not u.startswith(('data:','#'))]
        raw=compare('\n'.join(texts),native[source])
        view=compare('\n'.join(nativeView['text']),native[source])
        chromium=compare('\n'.join(row['text'] for row in paint),native[source])
        fileok=(raw['equal'] and chromium['equal'] and root.tag==ns+'svg' and desktop['contentType']=='image/svg+xml' and not desktop['blockedRequests'] and not desktop['error'] and all(i[1]=='loaded' for i in desktop['fonts']) and not deps and inBounds and aligned and all(l['characters']==len(l['text']) for l in paint))
        svgs[filename]=dict(output=str(file.relative_to(d)),source=source+'.txt',fileMatches=fileok,previewMatches=view['equal'],previewBounds=nativeView['bbox'],xml=raw,preview=view,standalone=chromium,hasExternalDependencies=deps,blockedRequests=desktop['blockedRequests'],fonts=desktop['fonts'],insideViewBox=inBounds,columnAlignment=aligned,horizontalStep=[min(dx),max(dx)],verticalStep=[min(dy),max(dy)])
    activity=[json.loads(s) for s in read(d/'activity.jsonl').splitlines()]
    costs=Counter()
    for row in activity:
        if row['action']=='key':costs[row['notes'][0]]+=1
        elif row['action'] in ['activate','tap','click','touch drag','mouse drag','download','interruption']:costs[row['action']]+=1
    selection=get(d/'selection.json')
    embeds=get(d/'embedded.json')
    verified=dict(native=check,svg=svgs,selection=selection,embeds=embeds,actions=costs,viewport=get(d/'viewport.json'),reviewedAt=utc())
    save(d/'readback.json',verified)
    print(str(d),'native mismatch',[k for k,v in checks.items() if not v],'SVG mismatch',[(k,x['fileMatches'],x['previewMatches']) for k,x in svgs.items() if not (x['fileMatches'] and x['previewMatches'])],'selection',selection['clipboard'],'actions',dict(costs))
if __name__=='__main__':
    for d in Path('functional').glob('*/*x*'):
        if (d/'sender-final.txt').exists():audit(d)

