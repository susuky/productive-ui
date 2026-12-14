from pathlib import Path
import json,sys
from PIL import Image
root=Path("output",sys.argv[1])
results=[]
for w in [1440,390,320]:
    d=root/str(w)
    move=json.loads((d/'check.json').read_text())['move']
    seam=move['actualPixel']
    def pixels(stem):
        im=Image.open(d/(stem+'.png'))
        assert im.size==(240,160),im.size
        return list(im.convert('RGBA').get_flattened_data())
    before=pixels('pinned')
    for now,client,boundary in [('after','client',seam),('after','native-image',0),('later','client-later',seam)]:
        after=pixels(now)
        output=pixels(client)
        diff=sum(pixel!=(before[i] if i%240<boundary else after[i]) for i,pixel in enumerate(output))
        changedLeft=sum(p!=q and i%240<seam for i,(p,q) in enumerate(zip(before,after)))
        changedRight=sum(p!=q and i%240>=seam for i,(p,q) in enumerate(zip(before,after)))
        results.append(dict(cssWidth=w,file=client+'.png',width=240,height=160,split=boundary,changedLeft=changedLeft,changedRight=changedRight,checked=len(output),different=diff))
        print(w,client,move['intendedPixel'],seam,'applied',boundary,'different',diff,'changed',changedLeft,changedRight)
(root/'pixels.json').write_text(json.dumps(results,indent=2))
assert all(r['different']==0 and r['changedLeft']>0 and r['changedRight']>0 for r in results)
