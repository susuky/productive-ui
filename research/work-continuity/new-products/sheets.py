from PIL import Image,ImageDraw
import os,sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
def montage(files,out,nx,width,height):
    dst=Image.new('RGB',(nx*width,height*((len(files)+nx-1)//nx)),'#dadbe0')
    for i,name in enumerate(files):
        x=i%nx*width
        y=i//nx*height
        src=Image.open(name+'.png').convert('RGB')
        src.thumbnail((width-5,height-23))
        dst.paste(src,(x+(width-src.width)//2,y+18))
        ImageDraw.Draw(dst).text((x+6,y),name,fill='#222222')
    dst.save(out+'.jpg',quality=88)
if __name__=='__main__':
    mode=sys.argv[1]
    if mode=='pdf':
        montage(['pdf-'+shape+'-'+kind+'-page' for shape in ('p','t','tz') for kind in ('question','solution')],'pdf-contact',2,565,778)
    if mode=='initial':
        montage([a+'-start' for a in ['s','f','g']],'initial-contact',1,956,610)
    if mode=='mobile':
        for wh,h in [('320-480',510),('320-568',598),('390-844',870)]:
            files=[]
            for app,steps in [('s',['initial','play','files']),('f',['initial','fee','added']),('g',['initial','moved','result'])]:
                files.extend(['matrix2-'+app+'-'+wh+'-'+state for state in steps])
            montage(files,'mobile-'+wh,3,int(wh[:3])+8,h)

