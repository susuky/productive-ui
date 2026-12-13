from links import *
from collections import Counter
site=read(O/'sitemap.json');browser=read(O/'meta/browser.json');nav=read(O/'navigation/navigation-1440.json')
got=[v for p in sorted(O.glob('fetch-*.json')) for v in read(p)];links={x['url']:x for x in got if x['status']==200}
for v in browser:links[v['url']]=v
unique=set()
for row in site['pages']:
    if row['url'] not in [B+'work/',B+'ui-design-skill/']:unique.update(row.get('links',[]))
for r in nav['run']:unique.update(u for title,u in r['links'])
for r in nav['prepare']:unique.update(c['url'] for c in r['commands'])
for f in A.glob('reviews/*/group-*/review.md'):unique.add('https://github.com/susuky/productive-ui/blob/main/'+str(f))
def check(u):
    p=parse.urlparse(u);base=u.split('?')[0].split('#')[0];r=dict(url=u)
    if base in links:
        v=links[base];r.update(status=v['status'],method='GET/Chromium',ok=v['status']==200);return r
    m=re.match(r'https://github.com/susuky/productive-ui/(blob|tree)/main/(.+)',base)
    if m:
        f=parse.unquote(m[2]).rstrip('/');path=Path(f);ok=(path.is_dir() if m[1]=='tree' else path.is_file()) and subprocess.run(['git','cat-file','-e',R+':'+f],capture_output=True).returncode==0
        r.update(method='published Git path at pinned revision',path=f,ok=ok)
        if ok and (f.startswith('arena/transfer-fourth/') or f.startswith('docs/arena/candidates/transfer4-')):
            artifact=(path/'index.html' if path.is_dir() and (path/'index.html').is_file() else path/'TASK.md' if path.is_dir() else path)
            if artifact.is_file():
                a,b=fetch(G+'main/'+parse.quote(str(artifact)));r.update(raw=a,exact=b==artifact.read_bytes());r['ok']&=r['exact']
        return r
    if 'mature-extension' in base:return dict(url=base,method='separate study excluded')
    if p.scheme in ('http','https'):
        a,b=fetch(base);r.update(method='GET',result=a,ok=a['status']==200)
    return r
rows=pool(check,sorted(unique),5);write('links.json',dict(url=B+'arena/transfer-fourth-study.html',head=R,pagesRun=49110714710,actualLinks=rows,sitemap=browser,remoteFiles=got,archiveURLs='Each active image link uses the pinned raw.githubusercontent.com path. Relative WebP paths on the Pages host are intentionally omitted by the archive build. fetch-*.json logs those 216 additional unlinked 404 checks.',sitemapSource='sitemap.json',pixelComparison='pixels.json'))
print('links',len(rows),Counter(x.get('ok') for x in rows));print([(x['url'],str(x.get('result',''))[:150]) for x in rows if not x.get('ok')][:12])
