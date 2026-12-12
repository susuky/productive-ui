from public import *
from urllib.parse import urlparse
import html
class Extract:
    pass
files=sorted(pathlib.Path('.').glob('P??/REPORT.md'))
links={}
for f in files:
    for u in re.findall(r'\]\((https?://[^)\s]+)\)',f.read_text()):
        host=urlparse(u).netloc
        if host.startswith('susuky.') and not u.endswith('sitemap.xml') or 'github.com/susuky/' in u:continue
        links.setdefault(u,[]).append(f.parts[0])
for f in sorted(pathlib.Path('.').glob('P??/checks/competing.txt')):
    for u in re.findall(r'https?://[^\s"<>]+?\.pdf',f.read_text()):
        if 'interactivelessons' in u:links.setdefault(u,[]).append(f.parts[0])
links.setdefault('https://susuky.github.io/productive-ui/sitemap.xml',[]).append('baseline')
doc={}
for i,(url,aliases) in enumerate(links.items(),1):
    key='source-'+str(i)
    doc[key]={'url':url,'links':aliases}
(out/'trail.json').write_text(json.dumps(doc,ensure_ascii=False,indent=2))
for key,item in doc.items():
    if not (out/(key+'.json')).exists():probe(key,item['url'])
    p=out/(key+'.body')
    if not p.is_file():continue
    if p.read_bytes()[:4]==b'%PDF':
        subprocess.run(['pdftotext','-layout',str(p),str(p.with_suffix('.txt'))])
    else:
        h=p.read_text(errors='replace');h=re.sub(r'(?is)<(script|style|noscript|svg)[^>]*>.*?</\1>',' ',h)
        p.with_suffix('.txt').write_text(re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',h))))
