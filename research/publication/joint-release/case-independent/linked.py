from pathlib import Path
from io import BytesIO
import json,urllib.request,urllib.parse,subprocess,re,zipfile
from PIL import Image
D=Path(__file__).parent;B=json.loads((D/'build-tmp.json').read_text());rev=B['revision'];site=D/'site'
prefix='https://raw.githubusercontent.com/susuky/productive-ui/'+rev+'/'
public='https://susuky.github.io/productive-ui/'
records=[r for r in B['rewrittenArchiveLinks'] if r['archive'].startswith('docs/cases/products/')]
related={r['page']:(site/r['page'][5:]).read_text() for r in records}
report={'checks':[],'rows':len(records),'pages':len(related),'linkErrors':[]}
for r in records:
    wanted=prefix+urllib.parse.quote(r['archive'])
    if wanted not in related[r['page']] or not Path(r['archive']).is_file():report['linkErrors'].append(r)
for r in B['rewrittenEvidenceLinks']:
    if r['page'].startswith('docs/reviews/v08/actual-refinement-368/') and r['original'].endswith('before-320-body200.png'):evidence=r;break
def fetch(url):
    with urllib.request.urlopen(url,timeout=17) as h:return h.status,h.headers.get_content_type(),h.read()
def check(url,kind,pattern=''):
    item={'kind':kind,'url':url}
    try:
        code,ctype,body=fetch(url)
        item.update(status=code,contentType=ctype,bytes=len(body))
        if kind=='zip':
            with zipfile.ZipFile(BytesIO(body)) as z:item['entries']=len(z.namelist());item['htmlExamples']=[k for k in z.namelist() if k.endswith('.html')][:2]
        if kind=='image':
            with Image.open(BytesIO(body)) as im:im.load();item['size']=im.size
        if kind=='json':item['fields']=list(json.loads(body))[:7]
        if pattern:item['expectedText']=pattern;item['observed']=pattern in body.decode('utf8','replace')
    except Exception as exc:item['error']=str(exc)
    report['checks'].append(item)
for url,typ,pattern in [
    (public+'cases/products/markword/v07/source.json','json',''),
    (public+'cases/products/markword/v07/change.patch','patch','@@'),
    (public+'cases/products/atlas/v08/iteration-67/README.md','md',prefix+'docs/cases/products/atlas/v08/iteration-67/'),
    (public+'cases/products/kanso/v08/iteration-68/README.md','md',prefix+'docs/cases/products/kanso/v08/iteration-68/'),
    (public+'studies/plain-brief-bookshop/','page',prefix+'docs/studies/plain-brief-bookshop/packages/bookshop-refinement-18-offline.zip'),
    (prefix+'docs/studies/plain-brief-bookshop/packages/bookshop-refinement-18-offline.zip','zip',''),
    (public+evidence['page'][5:],'page',evidence['published']),
    (evidence['published'],'image',''),
    ('https://raw.githubusercontent.com/susuky/productive-ui/672d1ea8006f5ff73d1db4d0fa0b2549cd43bc73/evidence/v08/atlas-journal-522/SOURCE-REPLAY.json','json',''),
    (prefix+'docs/cases/products/training-atlas/v08/iteration-522/before-journal-1440.png','image','')
]:
    check(url,typ,pattern)
(D/'linked.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps(report,ensure_ascii=False)[:3500])
