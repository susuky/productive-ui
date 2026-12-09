from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from urllib.request import Request,urlopen
import json,datetime
root=Path('/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-349')
ev=Path('/home/nvidia/ping/productive-ui/evidence/v08/actual-refinement-349')
fonts=root/'working/atlas-public-small/fonts'
fonts.mkdir(parents=True,exist_ok=True)
def get(url):
    with urlopen(Request(url,headers={'User-Agent':'Productive-UI design workspace'}),timeout=40) as r:return r.read()
def family(spec):
    folder,source_name,target=spec
    listing=json.loads(get('https://api.github.com/repos/google/fonts/contents/ofl/'+folder))
    font=next(x for x in listing if x['name']==source_name)
    license=next(x for x in listing if x['name']=='OFL.txt')
    data=get(font['download_url']);(fonts/target).write_bytes(data)
    (fonts/(folder+'-OFL.txt')).write_bytes(get(license['download_url']))
    return {'family':folder,'source':font['download_url'],'file':str((fonts/target).relative_to(root)),'bytes':len(data),'licenseSource':license['download_url']}
with ThreadPoolExecutor(max_workers=2) as pool:
    results=list(pool.map(family,[('sairacondensed','SairaCondensed-SemiBold.ttf','SairaCondensed-SemiBold.ttf'),('albertsans','AlbertSans[wght].ttf','AlbertSans.ttf')]))
(ev/'font-sources.json').write_text(json.dumps({'observedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'fonts':results},indent=2)+'\n')
class Images(HTMLParser):
    def __init__(self):super().__init__();self.images=[]
    def handle_starttag(self,tag,attrs):
        if tag=='img':self.images.append(dict(attrs))
page='https://www.hevyapp.com/features/track-workouts/'
parser=Images();parser.feed(get(page).decode())
selected=[x for x in parser.images if any(term in x.get('alt','').lower() for term in ['previous workout values','start an empty workout','empty workout and'])]
ref=root/'references/hevy';ref.mkdir(parents=True,exist_ok=True)
refs=[]
for i,x in enumerate(selected[:2]):
    src=x.get('data-src') or x.get('src')
    if src and src.startswith('https://'):
        body=get(src);ext='.webp' if '.webp' in src else '.png' if '.png' in src else '.jpg'
        dest=ref/('operated-view-'+str(i)+ext);dest.write_bytes(body);refs.append({'page':page,'image':src,'alt':x.get('alt'),'privateReferenceFile':str(dest.relative_to(root)),'bytes':len(body)})
(ev/'operated-reference-sources.json').write_text(json.dumps({'page':page,'images':refs,'use':'Inspect the official illustrated working states; no claim of operating a logged-in competitor account.'},indent=2)+'\n')
print(json.dumps({'fonts':results,'referenceImages':refs}))
