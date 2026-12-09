#!/usr/bin/env python3
"""Read the deployed public resources and compare the actual response bytes."""
import argparse, concurrent.futures, json, re, time, urllib.request, urllib.error, urllib.parse
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
import xml.etree.ElementTree as ET

p = argparse.ArgumentParser()
p.add_argument('--site-dir', required=True)
p.add_argument('--source-dir', required=True)
p.add_argument('--revision', required=True)
p.add_argument('--output', required=True)
a = p.parse_args()
site, source, output = Path(a.site_dir), Path(a.source_dir), Path(a.output)
base = 'https://susuky.github.io/productive-ui/'
raw = f'https://raw.githubusercontent.com/susuky/productive-ui/{a.revision}/'
entries = {}
def add(url, expected, group):
    url = urllib.parse.urldefrag(url)[0]
    if expected.is_file():
        item = entries.setdefault(url, {'url': url, 'expectedFile': str(expected), 'groups': []})
        if group not in item['groups']: item['groups'].append(group)
def add_site(relative, group):
    relative = relative.lstrip('/')
    expected = site / relative
    if not relative or relative.endswith('/'): expected = expected / 'index.html'
    add(urllib.parse.urljoin(base, relative), expected, group)
class Assets(HTMLParser):
    def __init__(self): super().__init__(); self.values = []
    def handle_starttag(self, tag, values):
        d = dict(values)
        if tag in ('img','script','source','video','audio') and d.get('src'): self.values.append(d['src'])
        if tag == 'link' and any(x in d.get('rel','') for x in ('stylesheet','icon','manifest')) and d.get('href'): self.values.append(d['href'])
        if d.get('srcset'):
            self.values.extend(x.strip().split()[0] for x in d['srcset'].split(',') if x.strip())

def local_for_url(url):
    rel = urllib.parse.unquote(url[len(base):].split('?',1)[0])
    f = site / rel
    return f / 'index.html' if not rel or rel.endswith('/') else f

routes = [e.text for e in ET.parse(site/'sitemap.xml').getroot().iter() if e.tag.endswith('loc')]
for url in routes:
    if not url.startswith(base): continue
    f = local_for_url(url); add(url,f,'sitemap')
    if f.suffix == '.html' and f.is_file():
        parser = Assets(); parser.feed(f.read_text())
        for asset in parser.values:
            full = urllib.parse.urljoin(url,asset)
            if full.startswith(base): add(full,local_for_url(full),'page-asset')
for rel in ('sitemap.xml','llms.txt','cases/product-data.js','cases/products.js','cases/products.css','work/work.js','work/work.css','552c5734-d9d3-4cc3-8680-6f736034806e.txt'):
    add_site(rel,'maintained-metadata')
case_text = (source/'docs/cases/product-data.js').read_text()
cases, _ = json.JSONDecoder().raw_decode(case_text.split('=',1)[1].lstrip())
view_count = 0
for case in cases:
    for view in case.get('views',[]):
        if view['id'].startswith(('atlas-refinement314-','kanso-refinement323-')) or case['id']=='silver-room':
            view_count += 1
            for key in ('before','after'):
                add_site(urllib.parse.urljoin('cases/',view[key]),'current-case-pair')
for app in ('cue-desk','shoe-bench'):
    for f in (site/'apps'/app).rglob('*'):
        if f.is_file(): add_site(f.relative_to(site).as_posix(),'new-app-source')
ordinary = source/'docs/reviews/v08/interface-refinement-319/source/after/docs'
if ordinary.is_dir():
    for f in ordinary.rglob('*'):
        if f.is_file(): add_site(f.relative_to(ordinary).as_posix(),'current-six-app-source')
for rel in ('docs/reviews/v08/release-checks/integration-318/README.md','docs/reviews/v08/interface-refinement-327/README.md','docs/reviews/v08/actual-refinement-314/HANDOFF.md','docs/reviews/v08/actual-refinement-323/REVIEWER-START.md','evidence/v08/actual-refinement-323/replay/kanso323-source-dist.tar.gz'):
    add(raw+rel,source/rel,'fixed-revision-replay')
for rel in ['docs/reviews/v08/novice-evolution-329/reviewer-entry.md', 'docs/reviews/v08/novice-evolution-329/start.sh', 'docs/reviews/v08/novice-evolution-329/README.md', 'docs/reviews/v08/novice-evolution-329/final-native-work.json', 'docs/reviews/v08/novice-evolution-329/evidence-index.md', 'docs/reviews/v08/novice-evolution-329/server.py', 'docs/reviews/v08/novice-evolution-329/report.md', 'docs/reviews/v08/novice-evolution-329/final-source/style.css', 'docs/reviews/v08/novice-evolution-329/final-source/app.js', 'docs/reviews/v08/novice-evolution-329/final-source/workspace.js', 'docs/reviews/v08/novice-evolution-329/final-source/index.html', 'docs/reviews/v08/novice-evolution-329/final-source/sw.js', 'docs/reviews/v08/skill-evolution-330/README.md', 'docs/reviews/v08/novice-product-cold-336/phase1-sealed-score.json', 'skills/productive-ui/SKILL.md', 'skills/productive-ui/references/interaction.md']:
    add(raw+rel,source/rel,'new-forward-source')
# Sample browser archive links from the exact built text; choose existing small originals.
archive_counts = {'image':0,'data':0}
for f in [site/'cases/product-data.js',*sorted((site/'reviews/v08').glob('*/index.html'))]:
    if not f.is_file(): continue
    for url in re.findall(r'https://raw\.githubusercontent\.com/[^\s\"\'<>`)]+', f.read_text(errors='replace')):
        if not url.startswith(raw): continue
        rel = urllib.parse.unquote(url[len(raw):]); expected = source/rel
        kind = 'image' if expected.suffix.lower() in ('.png','.jpg','.jpeg','.webp') else 'data' if expected.suffix.lower() in ('.json','.jsonl') else None
        if kind and archive_counts[kind] < (6 if kind=='image' else 3) and expected.is_file() and expected.stat().st_size < 2_000_000 and url not in entries:
            add(url,expected,'archive-browser-'+kind); archive_counts[kind] += 1
output.parent.mkdir(parents=True,exist_ok=True)
manifest={'revision':a.revision,'createdAt':datetime.now(timezone.utc).isoformat(),'sitemapRoutes':len(routes),'currentCaseViews':view_count,'entries':list(entries.values())}
output.with_suffix('.manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
def request(item):
    started=time.monotonic(); record={k:v for k,v in item.items() if k!='expectedFile'}
    try:
        req=urllib.request.Request(item['url'],headers={'User-Agent':'ProductiveUI-PublicationCheck/1.0','Cache-Control':'no-cache'})
        with urllib.request.urlopen(req,timeout=45) as response:
            body=response.read(); expected=Path(item['expectedFile']).read_bytes()
            record.update(status=response.status,bytes=len(body),expectedBytes=len(expected),sameBytes=body==expected,contentType=response.headers.get('Content-Type'),cors=response.headers.get('Access-Control-Allow-Origin'),robots=response.headers.get('X-Robots-Tag'))
    except Exception as error: record.update(error=type(error).__name__+': '+str(error))
    record['seconds']=round(time.monotonic()-started,3)
    return record
results=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    for item in pool.map(request,manifest['entries']): results.append(item)
report={'revision':a.revision,'observedAt':datetime.now(timezone.utc).isoformat(),'sitemapRoutes':len(routes),'currentCaseViews':view_count,'requested':len(results),'passed':sum(x.get('status')==200 and x.get('sameBytes') for x in results),'results':results}
report['failures']=[x for x in results if x.get('status')!=200 or not x.get('sameBytes')]
output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in report.items() if k!='results'},ensure_ascii=False,indent=2),flush=True)
raise SystemExit(1 if report['failures'] else 0)
