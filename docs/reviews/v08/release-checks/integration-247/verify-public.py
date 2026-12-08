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
OUT=ROOT/'evidence/v08/release-checks/integration-247/public-release'/args.attempt
OUT.mkdir(parents=True,exist_ok=False)
report={'sourceCommit':REVISION,'startedAt':datetime.now(timezone.utc).isoformat(),'complete':False,'files':[],'installedFiles':[],'googleObservationChanged':False,'expectation':'Exact committed source with the existing Pages build transforms: artifact noindex and GitHub-hosted archive links. Scoped 247 public files and all five changed installable Skill files are observed.'}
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
archive_paths=subprocess.check_output(['git','ls-tree','-r','--name-only',REVISION,'--','docs/studies/plain-brief-bookshop'],cwd=ROOT,text=True).splitlines()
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
    if path==ZIP_PATH:
        entry_url=SITE+BOOK_ENTRY.removeprefix('docs/')
        entry_status,entry_body,_=fetch(entry_url)
        assert entry_status==200
        links=[urljoin(entry_url,tag['href']) for tag in BeautifulSoup(entry_body,'html.parser').select('a[href]') if Path(ZIP_PATH).name in tag['href']]
        assert links and len(set(links))==1,links
        url=links[0]
        expected_url='https://github.com/susuky/productive-ui/blob/'+REVISION+'/'+ZIP_PATH+'?raw=true'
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

entries=['docs/work/index.html', 'docs/evidence/index.html', 'docs/cases/index.html', 'docs/cases/product-data.js', 'docs/cases/products.js', 'docs/llms.txt', 'docs/sitemap.xml', 'docs/studies/borrowed-workshop/candidate-v2/index.html', 'docs/studies/borrowed-workshop/candidate-v2/app.js', 'docs/studies/borrowed-workshop/candidate-v2/style.css', 'docs/studies/borrowed-workshop/candidate-v2/sw.js', 'docs/studies/borrowed-workshop/fixture.json', 'docs/work/assets/borrowed-243/desktop.png', 'docs/reviews/v08/borrowed-evolution-243/index.html', 'docs/reviews/v08/atlas-refinement-241/RESULTS.md', 'docs/reviews/v08/actual-cold-244/03-sealed-final-review.md', 'docs/reviews/v08/ordinary-cold-242/skill-review-sealed.md', 'docs/reviews/v08/sole-skill-cold-240/ADOPTION.md', 'docs/cases/products/training-atlas/v08/iteration-241/before-today-desktop.png', 'docs/cases/products/training-atlas/v08/iteration-241/README.md', 'docs/cases/products/training-atlas/v08/iteration-241/after-today-phone.png', 'docs/cases/products/training-atlas/v08/iteration-241/before-desktop.png', 'docs/cases/products/training-atlas/v08/iteration-241/after-phone.png', 'docs/cases/products/training-atlas/v08/iteration-241/after-today-desktop.png', 'docs/cases/products/training-atlas/v08/iteration-241/before-narrow.png', 'docs/cases/products/training-atlas/v08/iteration-241/after-narrow.png', 'docs/cases/products/training-atlas/v08/iteration-241/before-phone.png', 'docs/cases/products/training-atlas/v08/iteration-241/before-today-phone.png', 'docs/cases/products/training-atlas/v08/iteration-241/after-desktop.png', 'docs/reviews/v08/borrowed-evolution-243/assets/first-phone-before.png', 'docs/reviews/v08/borrowed-evolution-243/assets/success-desktop-before.png', 'docs/reviews/v08/borrowed-evolution-243/assets/success-phone-before.png', 'docs/reviews/v08/borrowed-evolution-243/assets/first-phone-after.png', 'docs/reviews/v08/borrowed-evolution-243/assets/success-desktop-after.png', 'docs/reviews/v08/borrowed-evolution-243/assets/success-phone-after.png', 'docs/reviews/v08/borrowed-evolution-243/assets/first-desktop-before.png', 'docs/reviews/v08/borrowed-evolution-243/assets/first-desktop-after.png']
try:
    with ThreadPoolExecutor(max_workers=4) as pool:
        observations=list(pool.map(observe,entries))
    report['files']=[row for row,_ in observations]
    refs=sorted(set(path for _,references in observations for path in references)-set(entries))
    with ThreadPoolExecutor(max_workers=4) as pool:
        report['files'] += [row for row,_ in pool.map(observe,refs)]
    for path in ['references/interaction.md','data/design-catalog.json','scripts/design-catalog.py','scripts/material-system.py','assets/production.css']:
        url='https://raw.githubusercontent.com/susuky/productive-ui/skill/skills/productive-ui/'+path
        status,body,_=fetch(url)
        equal=body==committed('skills/productive-ui/'+path)
        report['installedFiles'].append({'path':path,'url':url,'status':status,'bytes':len(body),'exactCommittedSource':equal,'exactPublishedSource':equal})
    for row in report['files']+report['installedFiles']:
        assert row['status']==200 and row['exactPublishedSource'],row
    for path in ['docs/work/index.html','docs/evidence/index.html','docs/studies/borrowed-workshop/candidate-v2/index.html']:
        row=next(row for row in report['files'] if row['path']==path)
        assert row['indexable'] and row['description'] and row['canonical']==[row['url'].removesuffix('index.html')],row
    report['complete']=True
except Exception as error:
    report['failure']=str(error)
    raise
finally:
    report['finishedAt']=datetime.now(timezone.utc).isoformat()
    (OUT/'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'complete':report['complete'],'files':len(report['files']),'installedFiles':len(report['installedFiles']),'sourceCommit':REVISION}))
