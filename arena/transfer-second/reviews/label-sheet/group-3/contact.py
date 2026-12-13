from PIL import Image, ImageOps
import sys, os
from pathlib import Path
sizes=['1440x900','390x844','320x568','390x640','320x480']
products=['Q21','Q25','Q02','Q01']
def sheet(paths,cols,out,maxw=1000):
    imgs=[]
    for p in paths:
        im=Image.open(p).convert('RGB')
        if im.width>maxw: im.thumbnail((maxw,3000))
        imgs.append(im)
    widths=[max(i.width for i in imgs[col::cols]) for col in range(cols)]
    heights=[max(i.height for i in imgs[row:row+cols]) for row in range(0,len(imgs),cols)]
    sheet=Image.new('RGB',(sum(widths)+10*(cols-1),sum(heights)+10*(len(heights)-1)),'#656968')
    for idx,im in enumerate(imgs):
        x=idx%cols;y=idx//cols
        sheet.paste(im,(sum(widths[:x])+10*x,sum(heights[:y])+10*y))
    sheet.save(out)
if __name__=='__main__':
    for a in products:
        base=Path(sys.argv[1])/a
        paths=[base/(s+'-'+stage+'.png') for stage in ['initial','edited'] for s in sizes[1:]]
        if all(p.exists() for p in paths):sheet(paths,4,base/'mobile.png')
        paths=[base/('1440x900-'+stage+'.png') for stage in ['initial','edited']]
        if all(p.exists() for p in paths):sheet(paths,1,base/'desktop.png',1050)

