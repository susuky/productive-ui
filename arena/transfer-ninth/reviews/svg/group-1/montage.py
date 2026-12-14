from PIL import Image
import os,sys
a=sys.argv[1]
for ix,size in enumerate(['1440x900','390x640','320x480']):
    r='visual/'+a+'/'+size
    if not os.path.isdir(r): continue
    x,y=[int(z) for z in size.split('x')]
    if ix==0:x,y=768,480
    out=Image.new('RGB',(x*(4 if ix else 2),y*(1 if ix else 2)),'white')
    for i in range(4):
        f=r+f'/SV{i+1}.png'
        if os.path.exists(f):out.paste(Image.open(f).convert('RGB').resize((x,y)),(x*(i if ix else i%2),0 if ix else y*(i//2)))
    out.save(a+str(ix)+'.png')
