from pathlib import Path
import os, json, datetime

root = Path('/home/nvidia/ping/productive-ui')
doc = root / 'docs/reviews/v08/novice-product-cold-345/phase2'
ev = root / 'evidence/v08/novice-product-cold-345/phase2'
priv = root / '.artifacts/novice-product-cold-345'
result = {'at': datetime.datetime.now(datetime.timezone.utc).isoformat()}
for name in ['browser-tools-summary.json', 'tool-split-1440.json', 'tool-split-390-list.json', 'tool-split-measure.json', 'tool-stack-measure.json', 'impeccable-source-audit.json', 'initial-tool-runs.json', 'material-and-lookup-runs.json']:
    p = ev / name
    if p.exists():
        result[name] = json.loads(p.read_text())
p = ev / 'rendered-audit-first.json'
a = json.loads(p.read_text())
result['rendered_audit_keys'] = list(a)
result['rendered_audit_summary'] = {k:v for k,v in a.items() if k not in ['axe', 'observations', 'measurements', 'elements', 'nodes', 'results']}
result['rendered_type_values'] = []
def walk(x, route=''):
    if isinstance(x, dict):
        if any(k in x for k in ['fontSize','fontSizePx','fontPx','font-size']):
            s = json.dumps(x, ensure_ascii=False)
            if len(s)<2500: result['rendered_type_values'].append({'path':route,'value':x})
        for k,v in x.items(): walk(v, route+'/'+k)
    elif isinstance(x, list):
        for i,v in enumerate(x): walk(v, route+'/'+str(i))
walk(a)
result['source_type_rules'] = {}
for name in ['preview-split/material-preview.html', 'preview-split/design-system.css', 'preview-split/production.css']:
    p = doc / name
    result['source_type_rules'][name] = [s for s in p.read_text().splitlines() if any(k in s for k in ['h1','h2','font-size','--font-','--text-'])]
result['repro_script'] = (doc/'repro-capture.mjs').read_text()
result['capture'] = {n:json.loads((ev/'capture-repro'/n).read_text()) for n in ['source-observation.json','output-observation.json','comparison.json']}
ports = []
for name in ['/proc/net/tcp','/proc/net/tcp6']:
    for row in Path(name).read_text().splitlines()[1:]:
        fields=row.split()
        port=int(fields[1].rsplit(':',1)[1],16)
        if 26760<=port<=26779 and fields[3]=='0A':
            ports.append({'source':name,'port':port,'inode':fields[9]})
owned=[]
for p in Path('/proc').iterdir():
    if not p.name.isdigit() or int(p.name)==os.getpid(): continue
    try:
        cmd=(p/'cmdline').read_bytes().replace(bytes([0]),b' ').decode(errors='replace')
    except (OSError,ProcessLookupError): continue
    if any(s in cmd for s in [str(doc),str(priv),str(ev),'/novice-product-cold-345/']):
        owned.append({'pid':int(p.name),'cmdline':cmd})
cleanup={'at':result['at'],'portsRequested':list(range(26760,26780)),'listening':ports,'ownedProcesses':owned,'allTwentyPortsClear':not ports,'ownedProcessesClear':not owned,'inspectionPid':os.getpid(),'inspectionExcluded':True}
(ev/'cleanup.json').write_text(json.dumps(cleanup,ensure_ascii=False,indent=2))
result['cleanup']=cleanup
(ev/'finalization-observations.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps(result,ensure_ascii=False,indent=2))
