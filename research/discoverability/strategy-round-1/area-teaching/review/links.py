from pathlib import Path
import re,json,urllib.parse as u
def data(p):return json.loads(Path(p).read_text())
res=[]
for item in [{'alias':'original','site':'original'}]+data('comparison.json')['entries']:
    ctx=data('CONTEXT.json')
    root=Path(item['site']).resolve()
    d=root/u.urlsplit(ctx['public_url']).path.lstrip('/')
    raw=(d/'README.md').read_text()
    original=data('review/entry/'+item['alias']+'/1440/home.json')
    files=data('review/browse/'+item['alias']+'/1440/files.json')
    entry=dict(alias=item['alias'],title=original['title'],meta=original['meta'],sources=[])
    for origin,hrefs in [('README',re.findall(r'\]\(([^ )]+)',raw)),('home',[v[4] for v in original['controls'] if v[0]=='a']),('files',[v[4] for v in files['controls'] if v[0]=='a'])]:
        for link in hrefs:
            parsed=u.urlsplit(link);local=None
            if parsed.netloc=='susuky.github.io' or link.startswith('/'):local=root/parsed.path.lstrip('/')
            elif not parsed.netloc:local=d/parsed.path
            if local is not None:
                local=local.resolve()
                if root not in local.parents and root!=local:continue
                if local.is_dir():local=local/'index.html'
            entry['sources'].append(dict(origin=origin,href=link,snapshot=str(local.relative_to(root)) if local else None,exists=local.is_file() if local else None))
    print(entry['alias'],entry['title'],[v['href'] for v in entry['sources'] if v['exists']==False])
    res.append(entry)
Path('review/links.json').write_text(json.dumps(res,ensure_ascii=False,indent=2))

