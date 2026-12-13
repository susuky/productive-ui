import json,subprocess,urllib.request,urllib.parse,collections,posixpath,re
from pathlib import Path
from PIL import Image
D=Path(__file__).parent
B=json.loads((D/'build.json').read_text()); REV=B['revision']; SITE=D/'site'
URL="https://susuky.github.io/productive-ui/cases/"
RAW="https://raw.githubusercontent.com/susuky/productive-ui/"
GIT="https://github.com/susuky/productive-ui/blob/"
def contents(t): return json.loads(t.split('=',1)[1].strip().rstrip(';'))
def fetch(url):
    with urllib.request.urlopen(url,timeout=30) as res: return res.status,res.read()
def revision_paths(rev):
    return set(subprocess.check_output(['git','-c','core.quotepath=false','ls-tree','--name-only','-r',rev]).decode().splitlines())
def rel(t,base='cases'):return posixpath.normpath(posixpath.join(base,urllib.parse.unquote(urllib.parse.urlsplit(t).path)))
def desc(p,v):return p['id']+' / '+v['id']
stats=collections.Counter()
problems=[];catalogue=[];sources=set();shared=set();arch=set();meta=set();published_evidence=set()
tree={REV:revision_paths(REV)}
def check(key,test,example):
    if not test: problems.append([key,example])
    else: stats[key]+=1
src=contents(Path('docs/cases/product-data.js').read_text())
built=(SITE/'cases/product-data.js').read_text(); publish=contents(built)
status,livebody=fetch(URL+"product-data.js?v=456")
public=contents(livebody.decode())
check("module_status", status==200,status)
check("public_module_identical",built==livebody.decode(),"built/public")
check("same_ordered_products", [p['id']for p in src]==[p['id']for p in publish]==[p['id']for p in public], 'case')
check('same_products_count',len(src)==7,[p['id'] for p in src])
check('views_total',sum(len(p['views'])for p in src)==783,'view count')
report={}
for p,b,u in zip(src,publish,public):
    report[p['id']]={'views':len(p['views']),'raw':0,'shared':0,'distinct_sizes':0}
    check('distinct_ids',len(set(v['id']for v in p['views']))==len(p['views']),p['id'])
    check('ordered_views',[v['id']for v in p['views']]==[v['id']for v in b['views']]==[v['id']for v in u['views']],p['id'])
    for pub in (u,u.get('currentPublication'),*u.get('publicationHistory',[])):
        if pub:
            meta.add(pub.get('report','')); meta.update(a['href'] for a in pub.get('evidence',[]))
    for i,(v,e,f) in enumerate(zip(p['views'],b['views'],u['views'])):
        key=desc(p,v)
        record=[p['id'],v['id']]
        check('same_view_metadata',{k:t for k,t in v.items() if k not in ('before','after')}=={k:t for k,t in f.items() if k not in ('before','after')},key)
        if v.get('beforeDimensions')!=v.get('afterDimensions'):report[p['id']]['distinct_sizes']+=1
        for phase in ('before','after'):
            orig=v[phase];path=rel(orig);local=Path('docs')/path;doc=local.as_posix()
            check('file_in_git_revision',doc in tree[REV],doc)
            check('file_in_checkout',local.is_file(),doc)
            if path.startswith('cases/products/'):
                expect=RAW+REV+'/'+urllib.parse.quote(doc);arch.add(doc)
                report[p['id']]['raw']+=1
                check("removed_only_from_package",not(SITE/path).exists(),doc)
            elif path.startswith('assets/'):
                expect=orig;shared.add(doc)
                report[p['id']]['shared']+=1
                check('shared_in_package',(SITE/path).is_file(),doc)
            else:
                problems.append(['unclassified',path]);continue
            check('exact_build_url',expect==e[phase],[key,phase,expect,e[phase]])
            check('exact_public_url',expect==f[phase],[key,phase,expect,f[phase]])
            dim=v.get(phase+'Dimensions',v); want=(dim['width'],dim['height'])
            with Image.open(local) as im:
                size=im.size
                check('source_dimensions',size==want,[key,phase,want,size])
                im.load()
                stats['source_pixels_decoded']+=1
            record.append([phase,orig,size])
        catalogue.append(record)
for href in sorted(meta):
    if not href.startswith(('https://','http://')):
        path=rel(href)
        check('case_evidence_retained',(SITE/path).is_file(),href)
        check('case_evidence_in_revision','docs/'+path in tree[REV],href)
    elif href.startswith(GIT) or href.startswith(RAW):
        base=GIT if href.startswith(GIT) else RAW
        rev,path=urllib.parse.unquote(urllib.parse.urlsplit(href[len(base):]).path).split('/',1)
        if rev not in tree:tree[rev]=revision_paths(rev)
        check('git_evidence_in_revision',posixpath.normpath(path) in tree[rev],href)
    else:
        problems.append(['unclassified evidence URL',href])
raster={'.png','.jpg','.jpeg','.webp','.gif','.avif'}
public_path='docs/cases/products/'
files={f.as_posix()for f in Path(public_path).rglob('*') if f.is_file()}
check('complete_git_vs_checkout',{f for f in tree[REV] if f.startswith(public_path)}==files,'products tree')
for f in files:
    path=Path(f)
    if path.suffix.lower() in raster:
        check('raster_only_in_repo',not (SITE/path.relative_to('docs')).exists(),f)
        stats['products_raster_bytes']+=path.stat().st_size
    else:
        check('nonraster_retained',(SITE/path.relative_to('docs')).is_file(),f)
for f in ['assets/mark.svg','assets/fonts/manrope-latin.woff2','site.css','cases/index.html','cases/products.css','cases/viewer.css','cases/products.js','cases/product-data.js','cases/products/atlas/v08/chart-semantics/site/charts.js','cases/products/atlas/v08/chart-semantics/site/charts.css','cases/products/atlas/v08/chart-semantics/site/index.html']:
    check('key_runtime', (SITE/f).is_file(),f)
out={'revision':REV,'site':URL,'moduleBytes':len(livebody),'products':report,'checked':stats,'distinct_pinned_paths':len(arch),'distinct_local_paths':len(shared),'distinct_evidence_links':len(meta),'distinct_evidence_revisions':list(tree.keys()),'problems':problems}
(D/'static.json').write_text(json.dumps(out,indent=2,ensure_ascii=False)+'\n')
print(json.dumps(out,ensure_ascii=False)[:4400])
