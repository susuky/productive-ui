"""Publish all nine frozen276 comparisons as static, directly loadable images."""
from pathlib import Path
import json, shutil
from bs4 import BeautifulSoup
from PIL import Image
ROOT=Path('/home/nvidia/ping/productive-ui')
D=ROOT/'docs/reviews/v08/ordinary-refinement-276'
E=ROOT/'evidence/v08/ordinary-refinement-276'
R=ROOT/'evidence/v08/release-checks/integration-275'
before=R/'before-gallery276.html'
assert before.read_bytes()==(D/'index.html').read_bytes()
soup=BeautifulSoup(before.read_text(),'html.parser')
for script in soup.select('script'):script.decompose()
gallery=D/'gallery';gallery.mkdir(exist_ok=True)
rows=[]
def picture(name,alt):
    source=E/'screens'/name;target=gallery/name
    assert source.is_file()
    shutil.copyfile(source,target)
    assert source.read_bytes()==target.read_bytes()
    with Image.open(source) as image:width,height=image.size
    a=soup.new_tag('a',href='gallery/'+name)
    i=soup.new_tag('img',src='gallery/'+name,alt=alt,width=str(width),height=str(height),loading='lazy')
    a.append(i)
    rows.append({'source':str(source.relative_to(ROOT)),'public':str(target.relative_to(ROOT)),'width':width,'height':height,'directBytesEqual':True})
    return a
for product,cases in [('stillwork',['1440','workshop-1440','390','320','200']),('borrowed',['1440','390','320','200'])]:
    parent=soup.select_one('#'+product)
    parent.select_one('.switches').decompose()
    parent.select_one('.pair').decompose()
    for case in cases:
        size={'1440':'1440 × 900','workshop-1440':'Workshop · 1440 × 900','390':'390 × 844','320':'320 × 760','200':'390 × 844 · 200% text'}[case]
        h=soup.new_tag('h3');h.string=size;parent.append(h)
        pair=soup.new_tag('div',attrs={'class':'pair'})
        for prefix,label in [('before','Before · frozen267'),('matched','After · frozen276')]:
            fig=soup.new_tag('figure');caption=soup.new_tag('figcaption');caption.string=label
            fig.append(caption);fig.append(picture(prefix+'-'+product+'-'+case+'.jpg',product+' '+label+' '+size));pair.append(fig)
        parent.append(pair)
for image in list(soup.select('.events img')):
    name=Path(image['src']).name
    original=image.parent
    original.replace_with(picture(name,image['alt']))
for attrs in [
    {'name':'description','content':'Nine complete native before-and-after comparisons of Stillwork and Borrowed, with full inputs, original media, cold reopen and fresh import evidence.'},
    {'name':'robots','content':'noindex,follow'}]:
    soup.head.append(soup.new_tag('meta',attrs=attrs))
soup.head.append(soup.new_tag('link',rel='canonical',href='https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-276/comparison.html'))
soup.select_one('style').string += '\nh3{margin:30px 0 14px;font-size:18px}.source a{overflow-wrap:anywhere}.pair+.pair{margin-top:32px}\n'
assert len(soup.select('img'))==24
assert not (D/'comparison.html').exists()
(D/'comparison.html').write_text(str(soup))
(R/'gallery276-publication.json').write_text(json.dumps({'pairs':9,'additionalWorkImages':6,'images':rows,'scriptRequired':False,'sourceUnchanged':True},indent=2)+'\n')
print(json.dumps({'pairs':9,'publicImages':24,'sourceUnchanged':True}))
