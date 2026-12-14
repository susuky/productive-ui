from PIL import Image,ImageChops,ImageFilter,ImageColor
from pathlib import Path
import json,xml.etree.ElementTree as ET,re,subprocess
def load(p):return json.loads(Path(p).read_text())
def rgb(f):
    im=Image.open(f);im.load()
    if im.mode=='RGBA':
        bg=Image.new('RGB',im.size,'white');bg.paste(im,mask=im.getchannel('A'));return bg
    return im.convert('RGB')
def rasterDark(im):
    return im.convert('L').point(lambda v:255 if v<140 else 0)
def near(a,b):
    return round(ImageChops.multiply(a,b.filter(ImageFilter.MaxFilter(5))).histogram()[255]/a.histogram()[255],6)
def xml(p):
    root=ET.parse(p).getroot()
    for e in root.iter():e.tag=e.tag.split('}')[-1]
    return root
g=load('graph.json');project=load('afterUndo.json')
for d in sorted(Path('.').glob('graph-notes-*')):
    for name in ['dot','neato']:
        t=xml(d/(name+'.svg'))
        nodes={a.find('title').text:a.find('text').text for a in t.findall('.//g[@class="node"]')}
        edges=[a.find('title').text for a in t.findall('.//g[@class="edge"]')]
        assert nodes==g['nodes'] and sorted(edges)==sorted('->'.join(a) for a in g['edges'])
        assert len(t.findall('.//g[@class="edge"]/path'))==9
    png=rgb(d/'neato.png.download.png')
    a,b=[rasterDark(im) for im in [png,rgb(d/'neato.rsvg.png')]]
    print(d,'dot & neato 7 nodes / 9 directed edges match','PNG',png.size,'dark pixel agreement within 2px both directions',near(a,b),near(b,a))
    trace=load(d/'trace.json')
    print('Mobile',trace['original']['innerWidth'],trace['original']['innerHeight'],trace['original']['scale'],'compressed',trace['share'],'received',trace['sharedExact'],trace['shared']['engine'])
for d in sorted(Path('.').glob('label-sheet-*')):
    for page in project['pages']:
        name=page['name']
        for ext in ['.svg','.button.svg','.direct.svg']:
            root=xml(d/(name+ext))
            assert [root.get(k) for k in ['width','height','viewBox']]==['210mm','297mm','0 0 210 297']
            assert len(root)==len(page['stickers'])
            for group,item in zip(root,page['stickers']):
                assert [x.text for x in group.findall('text')]==[x for x in (item['text'],item['date']) if x]
                assert len(group.find('g'))=={'spark':1,'prism':3,'arc':4,'bloom':9}[item['motif']]
                assert tuple(map(float,re.findall(r'-?\d+\.?\d*',group.get('transform'))))==(item['x'],item['y'],item['rotation'],item['width']/2,item['height']/2)
                assert (float(group.find('rect').get('width')),float(group.find('rect').get('height')),group.find('rect').get('fill'))==(item['width'],item['height'],item['color'])
        for suff in ['','.first']:
            f=d/(name+suff+'.pdf')
            info=subprocess.check_output(['pdfinfo',f]).decode()
            assert re.search(r'Pages:\s+1\b',info)
            size=list(map(float,re.search(r'Page size:\s+([.0-9]+) x ([.0-9]+)',info).groups()))
            text=subprocess.check_output(['pdftotext','-layout',f,'-']).decode()
            clean=''.join(text.split())
            for item in page['stickers']:
                for s in [item['text'],item['date']]:
                    if s: clean=clean.replace(''.join(s.split()),'',1)
            assert not clean,clean
            subprocess.run(['pdftoppm','-png','-singlefile','-scale-to-x','840','-scale-to-y','1188',f,d/(name+suff+'.poppler')],check=True)
            a=rgb(d/(name+'.rsvg.png'));b=rgb(d/(name+suff+'.poppler.png'))
            ca={v:k for k,v in a.getcolors(100000)};cb={v:k for k,v in b.getcolors(100000)}
            ratios=[]
            for item in page['stickers']:
                color=ImageColor.getrgb(item['color']);ratios.append(round(cb[color]/ca[color],4))
            print(f,'mm',*[round(x*25.4/72,3) for x in size],'all labels including rotated present, footprint ratio by sticker for exact ink',ratios)
