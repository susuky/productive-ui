from PIL import Image,ImageOps
from pathlib import Path
import sys
alias=sys.argv[1]
v=Path("visual")/alias
for w,h in [(1440,900),(390,640),(320,480)]:
 d=v/(str(w)+'x'+str(h))
 paths=sorted(d.glob('step-?.png'))+list(d.glob('first-blocked.png'))
 if not paths:continue
 a,b,cols=(744,465,2) if w==1440 else (w,h,4)
 img=Image.new("RGB",((a+4)*cols,(b+4)*((len(paths)+cols-1)//cols)),'#97a5ac')
 for i,x in enumerate(paths):
  with Image.open(x) as s:img.paste(s.resize((a,b),Image.Resampling.LANCZOS),(i%cols*(a+4),i//cols*(b+4)))
 img.save(v/f'{w}-sheet.png')

