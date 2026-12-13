from PIL import Image
from pathlib import Path
q=Path('contact');q.mkdir(exist_ok=True)
ids=['V15','V26','V12','V34']
wd=lambda a:'work-repaired' if a in ['V15','V34'] else 'work'
def grid(name,files,w=800,h=500):
 out=Image.new('RGB',(w*2,h*2))
 for i,f in enumerate(files):
  im=Image.open(f);out.paste(im.resize((w,h),Image.Resampling.LANCZOS),(w*(i%2),h*(i//2)))
 out.save(q/(name+'.png'))
for s in ['upgrade','filter-2F','filter-3F','lounge-2F','lounge-3F']:
 grid(s,[f'acceptance/{a}-1440x900-{s}.png' for a in ids])
for s in ['original-received','original-undo']:
 grid(s,[f'acceptance/original-1440x900-{a}-{s}.png' for a in ids])
for s in ['imported-undo','reopened','return-320x480','return-320x480-undo']:
 grid(s,[f'{wd(a)}/{a}-1440x900-{s}.png' for a in ids])
for s in ['390x844','320x568','390x640','320x480']:
 w,h=map(int,s.split('x'));out=Image.new('RGB',(w*4,h))
 for i,a in enumerate(ids):out.paste(Image.open(f'{wd(a)}/{a}-{s}-phone-306-saved.png'),(w*i,0))
 out.save(q/('saved-'+s+'.png'))
