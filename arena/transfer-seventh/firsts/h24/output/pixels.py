import json, sys
from PIL import Image
from pathlib import Path
root=Path('output',sys.argv[1])
for width in [1440,390,320]:
 def read(part):
  return Image.open(root / f'{width}-{part}.png').convert('RGBA')
 project=json.loads((root/f'{width}-native.json').read_text())
 w,h=project['info']['width'],project['info']['height']
 cut=round(w*project['comparison']['split'])
 before=read('initial')
 after=read('edited')
 split=read('client')
 native=read('current')
 hidden=read('hidden-after')
 assert before.size==after.size==split.size==native.size==(w,h)==(240,160)
 values=list(split.get_flattened_data())
 left=list(before.get_flattened_data())
 right=list(after.get_flattened_data())
 differences=sum(v!=(left[i] if i%w<cut else right[i]) for i,v in enumerate(values))
 current_diff=sum(a!=b for a,b in zip(right,native.get_flattened_data()))
 left_diff=sum(l!=r and i%w<cut for i,(l,r) in enumerate(zip(left,right)))
 right_diff=sum(l!=r and i%w>=cut for i,(l,r) in enumerate(zip(left,right)))
 hidden_diff=sum(a!=b for a,b in zip(hidden.get_flattened_data(),Image.open('input/fixtures/harbor.png').convert('RGBA').get_flattened_data()))
 print(f'{width}: {w} x {h}, split x={cut}. Changed pixels left={left_diff} right={right_diff}. Client mismatches={differences}, native mismatches={current_diff}, hidden vs original mismatches={hidden_diff}.')
 assert not(differences or current_diff or hidden_diff) and left_diff and right_diff

