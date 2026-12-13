"""把同一狀態的原圖依評審開啟順序並排。桌面等比，手機原尺寸。"""
from pathlib import Path
import json,subprocess
r=Path(__file__).resolve().parent
a=r.parents[3]/'arena/mature-extension'
s=r/'screens'
s.mkdir(exist_ok=True)
mapping=json.load((a/'identity-reveal.json').open())
for j in [1,2,3]:
    p=a/'reviews/editor-versions'/f'group-{j}'
    refs=json.load((p/'visual-first.json').open())['evidence']
    aliases=[v['alias'] for v in sorted(mapping,key=lambda x:x['position']) if v['repetition']==j]
    print(j,aliases)
    for size in ['1440x900','320x480']:
        for mode in ['active','initial','received-first']:
            paths=[next(p/f for f in refs if f'/{x}/{size}/' in f and f.endswith('/'+mode+'.png')) for x in aliases]
            target=s/f'{j}-{size}-{mode}.png'
            subprocess.run(['montage', *paths,'-tile','2x2' if size=='1440x900' else '4x1','-geometry','720x450+2+2' if size=='1440x900' else '+2+2','-background','#bdc6cb',target],check=True)
