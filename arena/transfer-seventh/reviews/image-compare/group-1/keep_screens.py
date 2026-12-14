from pathlib import Path
from time import sleep
import sys
folder=Path(__file__).resolve().parent/'core1'
for k in range(3400):
 for p in folder.glob('*/*/M08-*.png'):
  if p.name not in ('M08-first.png','M08-second.png'): continue
  dest=p.with_name('screen-'+p.name)
  if dest.exists():continue
  b=p.read_bytes()
  if int.from_bytes(b[16:20],'big') in (1440,390,320):
   dest.write_bytes(b)
 if len(list(folder.glob('*/*/record.json')))>=12: break
 sleep(.115)
print('Retained',len(list(folder.glob('*/*/screen-M08*.png'))))