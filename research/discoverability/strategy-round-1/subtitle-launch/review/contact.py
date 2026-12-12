from PIL import Image,ImageDraw
import json,sys,pathlib,math
data=json.load(open('comparison.json'))
files=['original']+[e['alias'] for e in data['entries']]
for sel in sys.argv[1:]:
    direct,name=sel.split('/')
    for w,h in data['viewports']:
        paths=[(f,pathlib.Path(f'review/{direct}/{f}/{w}/{name}.png')) for f in files]
        paths=[(f,p) for f,p in paths if p.is_file()]
        if not paths:continue
        num=2 if w>400 else len(paths)
        ww=min(800,w);hh=int(h*ww/w)
        out=Image.new('RGB',(num*(ww+4),math.ceil(len(paths)/num)*(hh+24)),'#616464')
        for i,(f,p) in enumerate(paths):
            x=i%num*(ww+4);y=i//num*(hh+24)
            with Image.open(p) as im:out.paste(im.resize((ww,hh)),(x,y+20))
            ImageDraw.Draw(out).text((x+5,y+3),f,fill='white')
        out.save(f'review/{direct}-{name}-{w}.jpg',quality=90)
