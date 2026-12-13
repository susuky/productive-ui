from PIL import Image, ImageDraw
import os,glob,csv,json
for a in ['Q20','Q23','Q17','Q24']:
 files=sorted(glob.glob(f'work/{a}-page-*.png'))
 sheet=Image.new('RGB',(720*len(files),1025),'#c2c8ce')
 g=ImageDraw.Draw(sheet)
 for k,f in enumerate(files):
  g.text((720*k+4,4),f,fill='#172430')
  sheet.paste(Image.open(f),(720*k+4,20))
 sheet.save('work/'+a+'-pdf.png',optimize=True)
 with open(f'work/{a}.csv',encoding='utf-8-sig',newline='') as f:
  rows=list(csv.DictReader(f))
 print(a,len(files),'pages',len(rows),'rows',rows[0],next((r for r in rows if 'E50-S006' in str(r)),{}))
