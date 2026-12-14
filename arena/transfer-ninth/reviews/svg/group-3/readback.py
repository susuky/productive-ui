from pathlib import Path
from datetime import datetime,timezone
import json,xml.etree.ElementTree as ET
from collections import Counter
import re
aliases=['Z34','Z32','Z05','Z22']
dims=[(1440,900),(390,640),(320,480)]
def get(p):return json.loads(p.read_text())
def put(p,x):p.write_text(json.dumps(x,indent=2,ensure_ascii=False)+'\n')
def now():return datetime.now(timezone.utc).isoformat()
def same(rows,refs):
    return [t.rstrip(' ') for t in rows]==[t.rstrip(' ') for t in refs]
def audit(d):
    width=d.name.split('x')[0]
    ref=Path('../../judging/smoke-4')/width
    o=get(d/'observed.json')
    report={'examinedAt':now(),'alias':d.parent.name,'viewport':o['configuredViewport'],'actual':o['actualViewport'],'nativeComparisons':{},'outputs':{}}
    pairs={'S01-initial':'extended','S02-undo':'undo','S02-redo':'extended','S02-select-undo':'undo','S02-select-redo':'extended','S03-extended':'extended','S03-extended-clipboard':'clipboard','S08-basic':'basic','S08-basic-clipboard':'basic','S10-marked':'marked','S10-restored':'back','S11-reopened':'reopened','S11-desk':'desk','S12-received':'received','S12-fork':'fork','S12-recipient-change':'recipient-change'}
    for n,r in pairs.items():
        f=d/(n+'.txt');reference=ref/(r+'.txt')
        if not f.exists():continue
        t=f.read_text();reftext=reference.read_text();rows=t.split('\n')
        report['nativeComparisons'][n]={'reference':str(reference),'rows':len(rows),'lengths':[len(k)for k in rows],'exact':t==reftext,'equalVisible':same(rows,reftext.split('\n')),'lines':rows}
    for n,t in [('S05-extended','S03-extended'),('S09-basic','S08-basic'),('S10-marked','S10-marked'),('S10-restored','S10-restored'),('S11-desk','S11-desk'),('S12-fork','S12-fork')]:
        out=d/n
        if not (out/'readback.json').exists():continue
        native=(d/(t+'.txt')).read_text().split('\n')
        f=next(out.glob('*.svg'))
        svg=ET.parse(f).getroot();ns='{http://www.w3.org/2000/svg}';xml=[''.join(txt.itertext()) for txt in svg.iter(ns+'text')]
        ui=get(d/(n+'-preview.json'))['rows']
        received=get(out/'readback.json');geom=received['svg'];displayed=[v['text']for v in geom['rows'] if v['visible']]
        css='\n'.join(''.join(st.itertext()) for st in svg.iter(ns+'style'))
        xlinks=[v for el in svg.iter() for a,v in el.attrib.items() if a.endswith('href') and not v.startswith(('#','data:'))]
        links=[v[:180] for v in re.findall(r'url\(\s*["\']?([^)"\']+)',css) if not v.startswith(('data:','#'))]+xlinks
        rec={'file':str(f),'bytes':f.stat().st_size,'native':t+'.txt','xmlRoot':svg.tag,'dimensions':[geom['width'],geom['height']],'externalLinks':links,'externalRequests':[r['url']for r in received['requests'] if not r['allowed']],'embeddedFont':'data:' in css and '@font-face' in css,'xmlError':geom['parserError'],'pageErrors':received['errors'],'nativeRows':native,'uiPreviewRows':ui,'xmlRows':xml,'paintedRows':displayed,'byRow':[],'matches':{}}
        for tag,rows in [('ui',ui),('xml',xml),('painted',displayed)]:
            rec['matches'][tag]=same(rows,native)
        for num,row in enumerate(native):
            detail={'row':num+1,'visibleCells':[[col+1,c]for col,c in enumerate(row) if c!=' ']}
            for tag,rows in [('ui',ui),('xml',xml),('painted',displayed)]:
                actual=rows[num] if num<len(rows) else ''
                detail[tag+'Differences']=[[j+1,row[j:j+1] or ' ',actual[j:j+1] or ' '] for j in range(max(len(row),len(actual))) if (row[j:j+1] or ' ')!=(actual[j:j+1] or ' ')]
            if num<len(geom['rows']):
                coords=geom['rows'][num]['chars'];detail['visibleCellOrigins']=[[j+1,round(b[0],3),round(b[1],3)]for j,b in enumerate(coords)if row[j:j+1].strip()]
                if coords:detail['span']=[min(a[0]for a in coords),coords[0][1],max(a[0]+a[2]for a in coords),coords[0][1]+coords[0][3]]
            rec['byRow'].append(detail)
        if n=='S05-extended':
            rec.update(selection=received['selections'],documents=received['embedded'])
            if (out/'after-second.json').exists():
                rec['sameAfterSecond']=same([row['text']for row in get(out/'after-second.json')['svg']['rows']],xml)
        report['outputs'][n]=rec
    report['actions']=dict(Counter(a[1] for a in o['actions']))
    report['share']=(d/'S12-share.txt').read_text() if (d/'S12-share.txt').exists() else None
    put(d/'comparison-readback.json',report)
    fails=[n for n,k in report['nativeComparisons'].items()if not k['equalVisible']]
    mismatches=[n for n,v in report['outputs'].items()if not all(v['matches'].values()) or v['xmlError']or v['pageErrors']or v['externalLinks']or v['externalRequests']]
    print(d,len(report['outputs']),fails,mismatches,'selection',[(s['selected'],s['clipboard'])for s in report['outputs'].get('S05-extended',{}).get('selection',[])])
    return report
if __name__=='__main__':
 for a in aliases:
  for w,h in dims:
   d=Path('functional')/a/f'{w}x{h}'
   if (d/'S12-recipient-change.txt').exists():audit(d)
