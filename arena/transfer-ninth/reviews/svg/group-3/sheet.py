from PIL import Image
import sys
for a in sys.argv[1:]:
    out=Image.new('RGB',(4*690,455+640+480+8),'#6e7075')
    for i in range(4):
        for m,s in enumerate(['1440x900','390x640','320x480']):
            pic=Image.open('visual/'+a+'/'+s+'/SV%d.png'%(i+1))
            if m==0: pic=pic.resize((688,430),Image.Resampling.LANCZOS)
            out.paste(pic,(690*i+(690-pic.width)//2,[0,438,1085][m]))
    out.save(a+'.png')
