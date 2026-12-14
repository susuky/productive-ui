import json, sys, collections
from pathlib import Path
folder=Path(sys.argv[1] if len(sys.argv)>1 else '.')
plan={'words':['text','newtext'],'extra':['meta','delete','precision'],'glyphs':['array','coast','birds'],'controls':['attrs','toolbar','docs'],'tools':['draw'],'paint':['single','multi','shift'],'pal':['palette'],'geometry':['corners','numeric'],'unitcheck':['bases'],'strict':['native','limits'],'boundary':['tiny'],'oldtext':['legacy']}
if (folder/'extra').exists() and not (folder/'words').exists():plan={'extra':['precision'],'strict':['native'],'boundary':['tiny']}
reports=[];valid=[];missing=[];divergence=[]
for f,keys in plan.items():
    for key in keys:
        for width in [1440,390,320]:
            p=folder/f/f'{width}-{key}.json'
            if not p.exists():
                missing.append(str(p))
                continue
            d=json.loads(p.read_text())
            failures=[x for x in d['checks'] if not x['pass']]
            valid.extend([str(folder/f/Path(x['file']).name) for x in d['files']])
            reports.append({'case':key,'viewport':d['size'],'log':str(p),'checks':len(d['checks']),'failures':failures,'exception':d.get('exception'),'errors':d['errors'],'downloads':len(d['files']),'palette':d.get('paletteDownload')})
all_files=json.loads((folder/'xml-render.json').read_text())
for doc in all_files:
    if doc['issues'] and doc['file'] in valid:
        divergence.append({k:doc[k] for k in ['file','doc','size_delta','issues'] if k in doc})
summary={'release':'reviewed-v18','widths':[1440,390,320],'missing':missing,'runs':len(reports),'checks':sum(x['checks'] for x in reports),'mismatches':sum(len(x['failures']) for x in reports),'exceptions':sum(bool(x['exception']) for x in reports),'browser_errors':sum(len(x['errors']) for x in reports),'XML_rendered':len(all_files),'suite_downloads':len(valid),'absent_SVG':sorted(set(valid)-set(d['file'] for d in all_files)),'canvas_size_delta_count':sum('document size' in r['issues'] for r in divergence),'other_xml_issues':[r for r in divergence if r['issues']!=['document size']]}
summary.update({'verdict':'FAIL' if any(summary[k] for k in ['missing','mismatches','exceptions','browser_errors','absent_SVG','canvas_size_delta_count','other_xml_issues']) else 'PASS'})
compare=[]
for f in sorted((folder/'upstream').glob('*.json')):
    d=json.loads(f.read_text())
    compare.append({'log':str(f),'case':d['key'],'errors':d['errors'],'exception':d.get('exception'),'download':d['files'],'start':d['steps'][0]['doc'],'fresh':d['steps'][-1]['doc'],'radius':d['steps'][-1]['els']['bay']['geo']['rx']})
print(json.dumps(summary,ensure_ascii=False,indent=1))
print('Differences',collections.Counter(x['case'] for x in reports if x['failures'] or x['exception']))
(folder/'results.json').write_text(json.dumps({'summary':summary,'runs':reports,'download_differences':divergence,'upstream_comparison':compare},ensure_ascii=False,indent=1)+'\n')
if len(sys.argv)>1 and summary['verdict']=='FAIL':sys.exit(1)

