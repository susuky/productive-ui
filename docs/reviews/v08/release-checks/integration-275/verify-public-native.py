"""Verify live URLs against the original, committed Pages transformations."""
from pathlib import Path
from datetime import datetime, timezone
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urljoin, urlsplit, unquote, quote
from html.parser import HTMLParser
from xml.etree import ElementTree as ET
import argparse, ast, json, re, subprocess, urllib.request, urllib.error
from bs4 import BeautifulSoup

ROOT=Path('/home/nvidia/ping/productive-ui')
REVISION=None
SITE='https://susuky.github.io/productive-ui/'
ZIP_PATH='docs/studies/plain-brief-bookshop/packages/bookshop-refinement-18-offline.zip'
BOOK_ENTRY='docs/studies/plain-brief-bookshop/index.html'
parser=argparse.ArgumentParser()
parser.add_argument('--attempt',default='qualified-1')
parser.add_argument('--revision',required=True)
args=parser.parse_args()
REVISION=args.revision
assert args.attempt.replace('-','').isalnum()
OUT=ROOT/'evidence/v08/release-checks/integration-275/public-release'/args.attempt
OUT.mkdir(parents=True,exist_ok=False)
report={'sourceCommit':REVISION,'startedAt':datetime.now(timezone.utc).isoformat(),'complete':False,'files':[],'installedFiles':[],'googleObservationChanged':False,'expectation':'Exact committed source with the existing Pages build transforms: artifact noindex and GitHub-hosted archive links. Scoped275 public files and the exact changed installable Skill files are observed.'}
def committed(path):
    return subprocess.check_output(['git','show',REVISION+':'+path],cwd=ROOT)
def fetch(url):
    request=urllib.request.Request(url,headers={'User-Agent':'ProductiveUI-PublicationVerifier/0.8'})
    try:
        with urllib.request.urlopen(request,timeout=45) as response:
            return response.status,response.read(),dict(response.headers)
    except urllib.error.HTTPError as error:
        return error.code,error.read(),dict(error.headers)

# Load only the four existing transform definitions, not the directory-scanning
# build command. All HTML inputs below come from this exact Git revision.
sitemap=ET.fromstring(committed('docs/sitemap.xml'))
indexable=set()
for loc in sitemap.iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc'):
    route=unquote(urlsplit(loc.text).path).removeprefix('/productive-ui/')
    page=ROOT/'docs'/route
    if not route.endswith('.html'):page=page/'index.html'
    indexable.add(page.resolve())
scope={'HTMLParser':HTMLParser,'urlsplit':urlsplit,'unquote':unquote,'quote':quote,
       'root':ROOT,'source':ROOT/'docs','revision':REVISION,'indexable':indexable,
       'noindex_artifacts':[],'rewritten':[],'evidence_rewritten':[],
       'archives':{(ROOT/ZIP_PATH).resolve():ROOT/ZIP_PATH}}
archive_paths=subprocess.check_output(['git','ls-tree','-r','--name-only',REVISION,'--','docs'],cwd=ROOT,text=True).splitlines()
scope['archives']={(ROOT/path).resolve():ROOT/path for path in archive_paths if path.endswith('.zip')}
tree=ast.parse(committed('scripts/build-pages.py').decode())
names={'archive_url','public_evidence_url','IndexingHead','apply_indexing_policy'}
definitions=[node for node in tree.body if isinstance(node,(ast.FunctionDef,ast.ClassDef)) and node.name in names]
assert len(definitions)==4
exec(compile(ast.Module(body=definitions,type_ignores=[]),'committed-build-pages-transforms','exec'),scope)
def expected_public(path):
    body=committed(path)
    if not path.endswith(('.html','.md')):return body
    origin=ROOT/path
    content=body.decode()
    def link(value):
        return scope['public_evidence_url'](scope['archive_url'](value,origin),origin)
    content=re.sub(r"""(?P<prefix>href\s*=\s*["'])(?P<url>[^"'\n]+)(?P<suffix>["'])""",
                   lambda match:match['prefix']+link(match['url'])+match['suffix'],content)
    content=re.sub(r"""(?P<prefix>\]\()(?P<url>[^\s)]+)(?P<suffix>\))""",
                   lambda match:match['prefix']+link(match['url'])+match['suffix'],content)
    content=re.sub(r"""(?P<q>["'])(?P<url>(?:\.\./)+evidence/[^"'\r\n]*)(?P=q)""",
                   lambda match:match['q']+scope['public_evidence_url'](match['url'],origin)+match['q'],content)
    content=scope['apply_indexing_policy'](content,origin)
    return content.encode()
def observe(path):
    url=SITE+path.removeprefix('docs/')
    if path.endswith('.zip') and (ROOT/path).resolve() in scope['archives']:
        if path==ZIP_PATH:
            entry=BOOK_ENTRY
        else:
            entry=str(Path(path).parent/'index.html')
            assert entry in archive_paths,entry
        entry_url=SITE+entry.removeprefix('docs/')
        entry_status,entry_body,_=fetch(entry_url)
        assert entry_status==200
        links=[urljoin(entry_url,tag['href']) for tag in BeautifulSoup(entry_body,'html.parser').select('a[href]') if Path(path).name in tag['href']]
        assert links and len(set(links))==1,links
        url=links[0]
        expected_url='https://github.com/susuky/productive-ui/blob/'+REVISION+'/'+path+'?raw=true'
        assert url==expected_url,(url,expected_url)
    status,body,headers=fetch(url)
    raw=committed(path)
    expected=expected_public(path)
    row={'path':path,'url':url,'status':status,'bytes':len(body),'exactCommittedSource':body==raw,'exactPublishedSource':body==expected,'publishedTransformChangedSource':expected!=raw}
    references=[]
    if path.endswith('.html'):
        soup=BeautifulSoup(body,'html.parser')
        row['canonical']=[tag.get('href','') for tag in soup.select('link[rel=canonical]')]
        row['description']=[tag.get('content','') for tag in soup.select('meta[name=description]')]
        row['robots']=[tag.get('content','') for tag in soup.select('meta[name=robots],meta[name=googlebot],meta[name=bingbot]')]
        row['indexable']=not any('noindex' in value.lower() for value in row['robots']+[v for k,v in headers.items() if k.lower()=='x-robots-tag'])
        for tag in soup.select('script[src],link[rel=stylesheet]'):
            link=urljoin(url,tag.get('src') or tag.get('href'))
            if link.startswith(SITE):
                references.append('docs/'+unquote(urlsplit(link).path.removeprefix('/productive-ui/')))
        if expected!=raw:
            output=OUT/'expected'/path.removeprefix('docs/')
            output.parent.mkdir(parents=True,exist_ok=True)
            output.write_bytes(expected)
    if path==ZIP_PATH and status==200:
        (OUT/'bookshop-refinement-18-offline.zip').write_bytes(body)
        row['linkObservedOnPublishedBookshopEntry']=True
    return row,references

entries=["docs/index.html","docs/work/index.html","docs/evidence/index.html","docs/cases/index.html","docs/cases/product-data.js","docs/cases/products.js","docs/llms.txt","docs/sitemap.xml","docs/demo/index.html","docs/studies/morrow-press/index.html","docs/studies/plain-brief-photography/index.html","docs/studies/plain-brief-bookshop/index.html","docs/studies/plain-brief-bookshop/packages/bookshop-refinement-18-offline.zip","docs/studies/frame-studio/index.html","docs/studies/borrowed-workshop/candidate-v2/index.html","docs/reviews/v08/ordinary-refinement-246/HANDOFF.md","docs/reviews/v08/material-refinement-249/HANDOFF.md","docs/reviews/v08/actual-integration-255/README.md","docs/reviews/v08/borrowed-refinement-253/HANDOFF.md","docs/reviews/v08/ordinary-cold-250/product-verdict-sealed.md","docs/reviews/v08/ordinary-cold-250/phase2-skill-verdict-sealed.md","docs/reviews/v08/ordinary-cold-250/phase1-reproduction.md","docs/reviews/v08/actual-cold-252/VERDICT.md","docs/reviews/v08/actual-refinement-257/SAVE-REVIEW-QUALIFICATION.md","docs/reviews/v08/release-checks/integration-251/SCOPE-CORRECTION.md"]
published_dirs=["docs/reviews/v08/ordinary-refinement-246","docs/reviews/v08/material-refinement-249","docs/reviews/v08/ordinary-polish-254","docs/reviews/v08/borrowed-refinement-256","docs/cases/products/training-atlas/v08/iteration-248","docs/cases/products/training-atlas/v08/iteration-257","docs/cases/products/kanso/v08/iteration-255","docs/work/assets/ordinary-246"]
for directory in published_dirs:
    paths=subprocess.check_output(['git','ls-tree','-r','--name-only',REVISION,'--',directory],cwd=ROOT,text=True).splitlines()
    entries.extend(path for path in paths if path.endswith(('.png','.jpg','.webp')) or path==directory+'/index.html')
entries += ['docs/reviews/v08/ordinary-polish-254/HANDOFF.md', 'docs/reviews/v08/ordinary-polish-254/source.patch', 'docs/reviews/v08/borrowed-refinement-256/HANDOFF.md', 'docs/reviews/v08/borrowed-refinement-256/candidate.patch', 'docs/reviews/v08/actual-refinement-257/HANDOFF.md', 'docs/reviews/v08/actual-refinement-257/SOURCE-BUILD-LINKAGE.md', 'docs/reviews/v08/actual-refinement-257/atlas-today-257.patch', 'docs/reviews/v08/release-checks/integration-251/RESULTS.md']
for name in ['actual-cold-258/REVIEW.md','ordinary-cold-260/product-review.md','skill-cold-261/REPORT.md','novice-adoption-cold-266/app-review.md','novice-adoption-cold-266/adoption-review.md','skill-refinement-259/HANDOFF.md','ordinary-refinement-265/HANDOFF.md','skill-refinement-268/HANDOFF.md']:
    entries.append('docs/reviews/v08/'+name)
for directory in ['docs/reviews/v08/skill-refinement-259','docs/reviews/v08/ordinary-refinement-265','docs/reviews/v08/skill-refinement-268']:
    paths=subprocess.check_output(['git','ls-tree','-r','--name-only',REVISION,'--',directory],cwd=ROOT,text=True).splitlines()
    entries.extend(path for path in paths if path.endswith(('.png','.jpg','.webp','.zip','.patch')) or path==directory+'/index.html' or path.startswith(directory+'/final-source/'))
for directory in ['docs/reviews/v08/actual-refinement-262','docs/reviews/v08/ordinary-polish-267']:
    paths=subprocess.check_output(['git','ls-tree','-r','--name-only',REVISION,'--',directory],cwd=ROOT,text=True).splitlines()
    entries.extend(path for path in paths if path.endswith(('.png','.jpg','.webp','.zip','.patch')) or path in [directory+'/index.html',directory+'/comparison.html',directory+'/HANDOFF.md',directory+'/source-map.json'] or path.startswith(directory+'/source/'))

for directory in ['docs/reviews/v08/capability-refinement-272','docs/reviews/v08/ordinary-refinement-276','docs/reviews/v08/ordinary-refinement-277','docs/reviews/v08/skill-refinement-283','docs/reviews/v08/release-checks/integration-275/cache-upgrade']:
    paths=subprocess.check_output(['git','ls-tree','-r','--name-only',REVISION,'--',directory],cwd=ROOT,text=True).splitlines()
    entries.extend(path for path in paths if path.endswith(('.png','.jpg','.webp','.zip','.patch','.svg','.pdf')) or path in [directory+'/index.html',directory+'/comparison.html',directory+'/HANDOFF.md',directory+'/source-map.json'] or '/source-audit/' in path or '/exports/' in path)
entries += ['docs/reviews/v08/actual-cold-264/PRODUCT-VERDICT.md','docs/reviews/v08/ordinary-cold-271/PRODUCT-VERDICT.md','docs/reviews/v08/novice-cold-270/product-verdict.md','docs/reviews/v08/novice-cold-274/product-verdict.md','docs/reviews/v08/novice-cold-274/skill-adoption-review.md','docs/reviews/v08/release-checks/integration-273/PUBLISHED.md','docs/reviews/v08/release-checks/integration-275/RESULTS.md']

entries += ['docs/reviews/v08/ordinary-cold-279/VERDICT.md','docs/reviews/v08/ordinary-cold-279/RUBRIC.md','docs/reviews/v08/ordinary-cold-279/SCORES.json','docs/reviews/v08/ordinary-cold-279/RUN.md']
entries += ['docs/demo/demo.js', 'docs/reviews/v08/release-checks/integration-275/mobile-transfer.html', 'docs/reviews/v08/release-checks/integration-275/NATIVE-CORRECTION.md', 'docs/reviews/v08/release-checks/integration-275/gallery/mobile-list-transfer-before.png', 'docs/reviews/v08/release-checks/integration-275/gallery/mobile-list-transfer-after.png']
entries=list(dict.fromkeys(entries))
try:
    with ThreadPoolExecutor(max_workers=4) as pool:
        observations=list(pool.map(observe,entries))
    report['files']=[row for row,_ in observations]
    refs=sorted(set(path for _,references in observations for path in references)-set(entries))
    with ThreadPoolExecutor(max_workers=4) as pool:
        report['files'] += [row for row,_ in pool.map(observe,refs)]
    package_paths=subprocess.check_output(['git','ls-tree','-r','--name-only',REVISION,'--','skills/productive-ui'],cwd=ROOT,text=True).splitlines()
    for path in [p.removeprefix('skills/productive-ui/') for p in package_paths]:
        url='https://raw.githubusercontent.com/susuky/productive-ui/skill/skills/productive-ui/'+path
        status,body,_=fetch(url)
        equal=body==committed('skills/productive-ui/'+path)
        report['installedFiles'].append({'path':path,'url':url,'status':status,'bytes':len(body),'exactCommittedSource':equal,'exactPublishedSource':equal})
    for row in report['files']+report['installedFiles']:
        assert row['status']==200 and row['exactPublishedSource'],row
    for path in ['docs/index.html','docs/work/index.html','docs/evidence/index.html','docs/studies/borrowed-workshop/candidate-v2/index.html']:
        row=next(row for row in report['files'] if row['path']==path)
        assert row['indexable'] and row['description'] and row['canonical']==[row['url'].removesuffix('index.html')],row
    robots_url=urljoin(SITE,'/robots.txt')
    robots_status,robots_body,robots_headers=fetch(robots_url)
    (OUT/'origin-robots-response.txt').write_bytes(robots_body)
    report['originRobots']={'url':robots_url,'status':robots_status,'bytes':len(robots_body),'headers':robots_headers,'scope':'Origin-level response; not a file in this project release.'}
    report['complete']=True
except Exception as error:
    report['failure']=str(error)
    raise
finally:
    report['finishedAt']=datetime.now(timezone.utc).isoformat()
    (OUT/'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'complete':report['complete'],'files':len(report['files']),'installedFiles':len(report['installedFiles']),'sourceCommit':REVISION}))
