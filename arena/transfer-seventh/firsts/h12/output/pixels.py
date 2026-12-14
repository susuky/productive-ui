from pathlib import Path
from PIL import Image,ImageChops
from io import BytesIO
from base64 import b64decode
import json
for width in (320,390,1440):
 def get(ext):return Path('output/'+str(width)+'-'+ext)
 def img(ext):return Image.open(get(ext)).convert('RGBA')
 meta=json.loads(get('proof.json').read_text())['comparison']
 before=img('base.png')
 restored=Image.open(BytesIO(b64decode(meta['before'].split(',')[1]))).convert('RGBA')
 after=img('changed.png')
 actual=img('proof.png')
 native=img('editor.png')
 assert before.size==after.size==actual.size==native.size==(240,160)
 split=int(meta['split']*before.width+0.5)
 expected=after.copy()
 expected.paste(before.crop((0,0,split,before.height)),(0,0))
 def compare(a,b):
  count=sum(1 for x,y in zip(a.get_flattened_data(),b.get_flattened_data()) if x!=y)
  assert count==0,count
  return count
 print(width, 'splitColumn',split, 'proofWrongPixels',compare(expected,actual),'nativeWrongPixels',compare(after,native),'restoredWrongPixels',compare(before,restored),'nativeDiffersFromSplit',actual.tobytes()!=native.tobytes())
