# 視讀附件。圖片中的字樣與視窗控制項均保持原狀，保留每一份原圖。
from pathlib import Path
from PIL import Image
import json, os
out=Path(os.environ.get('REVIEW_OUTPUT', Path(__file__).resolve().parent))
base=Path(os.environ.get('REVIEW_ROOT', Path(__file__).resolve().parents[2]))
host=base/'host-visual'
def sheet(paths,cols,width,height,fn):
 image=Image.new('RGB',(cols*width,((len(paths)+cols-1)//cols)*height),'#d9d9d9')
 for i,p in enumerate(paths):
  src=Image.open(p).convert('RGB');src.thumbnail((width,height),Image.Resampling.LANCZOS)
  image.paste(src,(i%cols*width,i//cols*height))
 image.save(out/f'{fn}.jpg',quality=93,subsampling=0)
for item in json.loads((host/'group-1.json').read_text())['products']:
 name=item['alias']
 sizes=[[host/s['screenshot'] for s in v['steps']] for v in item['viewports']]
 omitted=sorted(set((host/name).glob('attempt-*/**/*.png'))-set(sum(sizes,[])))
 print(name,list(map(str,[f.relative_to(host) for f in omitted])))
 sheet(sizes[0],2,760,475,name+'-desktop')
 sheet(sizes[1]+sizes[2],5,390,640,name+'-phones')
 if omitted:sheet(omitted,2 if name=='W07' else 5,760 if name=='W07' else 390,475 if name=='W07' else 640,name+'-first')
