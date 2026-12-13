from pathlib import Path
import json, xml.etree.ElementTree as ET, urllib.request as net, urllib.parse as parse, subprocess, re, time, sys, ssl, io, concurrent.futures as cf
from html.parser import HTMLParser
from PIL import Image, ImageChops
O=Path(__file__).resolve().parent
D=Path('docs'); A=Path('arena/transfer-fourth')
B='https://susuky.github.io/productive-ui/'
G='https://raw.githubusercontent.com/susuky/productive-ui/'
R='9fab38e9483f7718e38506c1560fb72bd30cc74b'
def write(n,x):(O/n).write_text(json.dumps(x,ensure_ascii=False,indent=2))
def read(p):return json.loads(Path(p).read_text())
def fetch(u):
    record={'url':u}
    for t in range(2):
        try:
            with net.urlopen(net.Request(u,headers={'User-Agent':'Independent-public-browser-check/1.0'}),timeout=15) as r:
                b=r.read();record.update(status=r.status,final=r.url,size=len(b));return record,b
        except Exception as e:record.setdefault('errors',[]).append(str(e));time.sleep(1)
    record['status']=0;return record,b''
def pool(fn,items,n=5):
    with cf.ThreadPoolExecutor(max_workers=n) as ex:return list(ex.map(fn,items))
class HTML(HTMLParser):
    def __init__(self,s):
        super().__init__();self.meta={};self.a=[];self.ignore=0;self.title=[];self.body=[];self.where='';self.feed(s)
    def handle_starttag(self,k,attrs):
        a=dict(attrs)
        if k=='meta':self.meta[a.get('name') or a.get('property')]=a.get('content')
        if k=='link' and a.get('rel')=='canonical':self.meta['canonical']=a.get('href')
        if k=='a' and a.get('href'):self.a.append(a['href'])
        if k in ('style','script','template','noscript','svg'):self.ignore+=1
        if k in ('title','body'):self.where=k
    def handle_endtag(self,k):
        if k in ('style','script','template','noscript','svg'):self.ignore-=1
        if k=='title':self.where=''
    def handle_data(self,s):
        if self.ignore==0 and self.where: getattr(self,self.where).append(s.strip())
def site(u):
    r,b=fetch(u);h=HTML(b.decode(errors='replace'));m=h.meta;txt=' '.join(' '.join(h.body).split());p=u[len(B):];local=D/(p+('index.html' if not p or p.endswith('/') else ''))
    r.update(title=' '.join(h.title),canonical=m.get('canonical'),og=m.get('og:url'),description=m.get('description'),ogDescription=m.get('og:description'),contentChars=len(txt),sample=txt[:190],sameAsLocal=local.is_file() and local.read_bytes()==b)
    r['ok']=bool(r['status']==200 and r['title'] and len(txt)>15 and r['description'] and r['og']==u==r['canonical'])
    if not p or p in ['install/','evidence/','arena/transfer-fourth-study.html','arena/','work/','ui-design-skill/'] or p.startswith('arena/task-'):
        r['links']=[parse.urljoin(u,x) for x in h.a if not p=='arena/' or re.search('transfer-fourth|transfer4-|curve-desk|checkin-desk|map-rounds',x)]
    return r
def network(item):
    u,f=item;r,b=fetch(u);r['local']=f
    if f:
        local=Path(f);r['same']=local.is_file() and b==local.read_bytes()
    return r
def pixel(row):
    key=row['id']+'/'+row['published'].split('/')[-1]
    p1,p2=Path(row['original']),Path(row['published'])
    with Image.open(p1) as im1,Image.open(p2) as im2:
        dimensions=list(im1.size)==list(im2.size)==row['viewport']
        pixels=dimensions and ImageChops.difference(im1.convert('RGBA'),im2.convert('RGBA')).getbbox(alpha_only=False) is None
        return dict(key=key,source=str(p1),preview=str(p2),dimensions=dimensions,pixels=pixels,mode=[im1.mode,im2.mode])
def main():
    s,b=fetch(B+'sitemap.xml');s.update(same=b==(D/'sitemap.xml').read_bytes());pages=pool(site,[e.text for e in ET.fromstring(b).findall('.//{*}loc')]);write('sitemap.json',dict(sitemap=s,pages=pages));print('SITEMAP',len(pages),[(v['url'],v['sample'][:20]) for v in pages if not v['ok']])
    previews=read(A/'preview-sources.json')
    files={B+n:str(D/n) for n in ['arena/data.js','arena/arena.js','arena/arena.css','arena/skills.json']}
    for p in (D/'arena/runs').glob('transfer4-*.json'):
        files[B+str(p.relative_to(D))]=str(p)
    for p in (D/'arena/candidates').glob('transfer4-*/**/*'):
        if p.is_file():files[B+parse.quote(str(p.relative_to(D)))]=str(p)
    for row in previews:
        p=row['published'];files[B+p[5:]]=p;files[G+R+'/'+p]=p
    for p in [*A.glob('reviews/*/group-*/first-judgments.json'),*A.glob('reviews/*/group-*/functions.json'),*A.glob('reviews/*/group-*/visual-first.json'),*A.glob('inputs/*/TASK.md'),*A.glob('inputs/*/DATA.md'),*(A/n for n in ['decision.json','identity-reveal.json','preview-sources.json','protocol.json','results.json','README.md','prepare-replay.py'])]:
        files[G+'main/'+str(p)]=str(p)
    for row in previews:
        p=row['original'];files[G+'main/'+parse.quote(p)]=p
    pairs=[*files.items()]
    for i in range(0,len(pairs),100):
        ans=pool(network,pairs[i:i+100],7);write('fetch-%03d.json'%i,ans);print('FETCH',i,len(ans),sum(1 for r in ans if not r.get('same')))
    pix=pool(pixel,previews,3);write('pixels.json',pix);print('PIXELS',len(pix),sum(v['pixels'] for v in pix))
if __name__=='__main__':main()
