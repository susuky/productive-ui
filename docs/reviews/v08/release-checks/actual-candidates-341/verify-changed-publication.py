#!/usr/bin/env python3
"""Check the changed publication routes and replay-entry availability."""
import argparse, concurrent.futures, json, urllib.request
from datetime import datetime, timezone
from pathlib import Path

p=argparse.ArgumentParser()
p.add_argument('--manifest',required=True)
p.add_argument('--source-dir',required=True)
p.add_argument('--output',required=True)
a=p.parse_args()
original=json.loads(Path(a.manifest).read_text())
source=Path(a.source_dir)
revision=original['revision']
raw='https://raw.githubusercontent.com/susuky/productive-ui/'+revision+'/'
selected={}
for item in original['entries']:
    groups=set(item['groups'])
    if 'sitemap' in groups or 'maintained-metadata' in groups or 'new-forward-source' in groups or ('current-case-pair' in groups and '/silver-room/' in item['url']):
        selected[item['url']]=dict(item)
new_files=[
 'docs/reviews/v08/actual-refinement-325/REPORT.md',
 'docs/reviews/v08/actual-refinement-328/REVIEWER-START.md',
 'docs/reviews/v08/actual-refinement-335/REVIEWER-START.md',
 'docs/reviews/v08/actual-cold-334/JUDGMENT-SEALED.md',
 'docs/reviews/v08/novice-product-cold-336/phase2-adoption-decision.json',
 'docs/reviews/v08/novice-product-cold-336/PUBLIC-MATERIALS.md',
 'docs/reviews/v08/release-checks/actual-candidates-341/README.md',
 'evidence/v08/actual-refinement-325/atlas325-source-dist.tar.gz',
 'evidence/v08/actual-refinement-328/kanso328-source-dist.tar.gz',
 'evidence/v08/actual-refinement-335/kanso335-source-dist.tar.gz']
absent=[]
for relative in new_files:
    local=source/relative
    if local.is_file():
        selected[raw+relative]={'url':raw+relative,'expectedFile':str(local),'groups':['new-341-material']}
    else:
        absent.append(relative)
def observe(item):
    expected=Path(item['expectedFile'])
    mode='complete-response' if expected.stat().st_size<=5_000_000 else 'download-availability'
    result={k:v for k,v in item.items() if k!='expectedFile'}
    result.update(mode=mode,expectedBytes=expected.stat().st_size)
    request=urllib.request.Request(item['url'],method='GET' if mode=='complete-response' else 'HEAD',
                                  headers={'User-Agent':'ProductiveUI-PublicationCheck/1.0','Cache-Control':'no-cache'})
    try:
        with urllib.request.urlopen(request,timeout=25) as response:
            result.update(status=response.status,contentType=response.headers.get('Content-Type'),
                          contentLength=response.headers.get('Content-Length'),
                          robots=response.headers.get('X-Robots-Tag'))
            if mode=='complete-response':
                body=response.read()
                result.update(bytes=len(body),sameBytes=body==expected.read_bytes())
        result['passed']=result['status']==200 and (mode=='download-availability' or result.get('sameBytes',False))
    except Exception as error:
        result.update(error=type(error).__name__+': '+str(error),passed=False)
    return result
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    results=list(pool.map(observe,selected.values()))
report={'revision':revision,'observedAt':datetime.now(timezone.utc).isoformat(),
        'scope':'All 26 published sitemap routes, maintained metadata, Silver Room case pairs, new forward-source entries and new 341 replay materials.',
        'completeResponseCount':sum(x['mode']=='complete-response' for x in results),
        'downloadAvailabilityCount':sum(x['mode']=='download-availability' for x in results),
        'requested':len(results),'passed':sum(x['passed'] for x in results),
        'unresolvedLocalEntryNames':absent,'results':results,
        'failures':[x for x in results if not x['passed']]}
Path(a.output).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k!='results'},ensure_ascii=False,indent=2),flush=True)
raise SystemExit(1 if report['failures'] or absent else 0)
