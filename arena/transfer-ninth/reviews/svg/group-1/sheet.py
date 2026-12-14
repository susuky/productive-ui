from PIL import Image,ImageDraw
from pathlib import Path
import sys
for a in sys.argv[1:]:
    results={}
    for index,size in enumerate(['1440x900','390x640','320x480']):
        d=Path('functional')/a/size
        for key,names,tw,th in [('embedded',['embedded-280','embedded-800','selection','second/standalone'],360,450),('surfaces',['drawing','redo-svg','basic-svg','received'],360,460),('changes',['marked-svg','back-svg','fork-svg','recipient-change-svg'],360,460)]:
            sheet=results.setdefault(key,Image.new('RGB',(4*tw,3*th),'white'))
            for j,n in enumerate(names):
                f=d/(n+'.png')
                if f.exists():
                    im=Image.open(f).convert('RGB')
                    if index==0 and key=='changes':
                        im=im.crop((230,0,1210,850))
                    if index==0 and key=='surfaces':
                        im=im.crop((230,0,1210,850)) if j in [1,2] else im.crop((0,90,360,510))
                    im.thumbnail((tw-4,th-28),Image.Resampling.LANCZOS)
                    x=j*tw
                    y=index*th
                    sheet.paste(im,(x+(tw-im.width)//2,y+24))
                    ImageDraw.Draw(sheet).text((x+8,y+3),a+'  '+size+'  '+n,fill='black')
    for k,v in results.items():
        v.save(a+'-'+k+'.png')

