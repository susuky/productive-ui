from pathlib import Path
from PIL import Image
from subprocess import run
import sys
here=Path(__file__).resolve().parent
order=['Y15','Y20','Y36','Y04']
core=sys.argv[1] if len(sys.argv)>1 else 'core1';extra=sys.argv[2] if len(sys.argv)>2 else 'explore1'
for wh in ['1440x900','390x640','320x480']:
 sheet=Image.new('RGB',(4*433,2*612),'#b9bcbd')
 for i,a in enumerate(order):
  base=here/core/a/wh
  run(['pdftoppm','-png','-r','100',str(base/'h12-sheets.pdf'),str(base/'page')],check=True)
  for p in [1,2]:
   img=Image.open(base/f'page-{p}.png')
   img.thumbnail((430,609),Image.Resampling.LANCZOS)
   sheet.paste(img,(i*433,(p-1)*612))
 sheet.save(here/core/f'{wh}-print.png')
for label,phase,states in [('adjacent',extra,['draft-reopen','draft-receiver','fill-picker']),('inspect',core,['h04-vacant','h07-prompt','h09-accepted'])]:
 sheet=Image.new('RGB',(4*325,3*485),'#676973')
 for i,a in enumerate(order):
  for j,state in enumerate(states):
   pic=Image.open(here/phase/a/'320x480'/(state+'.png'))
   sheet.paste(pic,(325*i,485*j))
 sheet.save(here/phase/(label+'.png'))

