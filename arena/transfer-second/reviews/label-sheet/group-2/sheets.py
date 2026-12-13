from PIL import Image
import os,sys
for a in sys.argv[1:] or ['Q16','Q19','Q13','Q15']:
    for state in ['initial','edited','selected','picker']:
        out=Image.new('RGB',(1490,1790),(172,175,185))
        for n,x,y in [('1440x900',0,0),('390x844',0,910),('320x568',400,910),('390x640',730,910),('320x480',1130,910)]:
            f=f'{a}/{n}-{state}.png'
            if os.path.isfile(f):out.paste(Image.open(f),(x,y))
        out.save(f'{a}/{state}.png')

