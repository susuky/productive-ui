from pathlib import Path
from PIL import Image
aliases=['Q16','Q19','Q13','Q15']
def tiles(filename,rows,w,h):
 out=Image.new('RGB',((w+4)*max(len(row) for row in rows),(h+4)*len(rows)),(172,181,193))
 for i,row in enumerate(rows):
  for j,f in enumerate(row):
   if Path(f).is_file():
    im=Image.open(f)
    im.thumbnail((w,h))
    out.paste(im,(j*(w+4),i*(h+4)))
 out.save(filename+'.png')
for g in [aliases[:2],aliases[2:]]:
 tiles('proof-'+g[0],[[f'{a}/{s}.png' for s in ['front-svg','front-pdf','spare-svg','spare-pdf']] for a in g],464,660)
 tiles('warnings-'+g[0],[[f'{a}/{s}.png' for s in ['overlap','overlap-undo','margin','margin-undo']] for a in g],390,844)
 tiles('rotation-'+g[0],[[f'{a}/{s}.png' for s in ['rotation-before','rotation','rotation-undo','rotation-svg']] for a in g],390,844)
 tiles('restored-'+g[0],[[f'{a}/{s}.png' for s in ['new','restored','empty-response','base-reopened']] for a in g],390,844)
 tiles('pickers-'+g[0],[[f'{a}/{n}-picker.png' for n in ['390x844','320x568','390x640','320x480']] for a in g],390,844)
 tiles('select-'+g[0],[[f'{a}/{n}-selected.png' for n in ['390x844','320x568','390x640','320x480']] for a in g],390,844)
 tiles('guest-'+g[0],[[f'{a}/{s}.png' for s in ['drag','edge','exact','reopened-guest']] for a in g],390,844)

