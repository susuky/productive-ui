from pathlib import Path
from compare import compare
import json,sys
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path(".")
paths=[]
for svg in sorted(root.glob('*/*.svg')):
    base=svg.with_suffix('.json')
    if not base.exists() and svg.stem.endswith('-saveas'):base=svg.with_name(svg.stem[:-7]+'.json')
    if not base.exists() and svg.parent.name=='explore':base=svg.with_name(svg.stem.split('-')[0]+'-box.json')
    if not base.exists():print('missing',svg);continue
    r=compare(base,svg)
    paths.append(r)
print('DOM vs SVG',len(paths),'unequal',sum(bool(r['changes']) for r in paths))
for r in paths:
    if r['changes'] and '320-' in r['left']:print(r['left'],str(r['changes'])[:290])
(root/'canvas-xml.json').write_text(json.dumps(paths,ensure_ascii=False,indent=2))
pairs=[]
for w in ('1440','390','320'):
    for folder,original,undo in [
        ('dirty1','A','beforeEdit'),('dirty1','B','redoB'),('dirty1','undo','redoEdit'),('poemedit1','A','undo'),('list1','A-list','absolute-undo'),('position1','A','absolute-undo'),('position1','A','stepped-undo'),('position1','A','single-undo'),
        ('xpos1','A','absolute-undo'),('xpos1','A-relative','relative-undo'),('ypos1','A-relative','relative-undo'),
        ('ime1','A','commit-undo'),('ime1','A','cancel-undo'),('ime1','A','cancel-redo'),
        ('poem1','A','unfill'),('poem1','fill','refill'),('poem1','fill','unright'),('poem1','right','reright'),
        ('layer1','A','undo'),('layer1','down','redo'),('shapes2','line','reline'),('shapes2','rotate','rerotate'),
        ('shapes2','grouped','regrouped'),('save2','A','a'),('save2','B','b'),('save2','A','undo'),('save2','B','redo'),
        ('quick1','immediate-redo','pause-redo'),('quick1','immediate-undo','pause-undo')]:
        left=Path(original+'.svg') if original in ('A','B','A-relative','A-list') else root/folder/(w+'-'+original+'.svg')
        right=root/folder/(w+'-'+undo+'.svg')
        rec=compare(left,right)
        pairs.append(rec)
        if '320-' in str(right):print(left,right,len(rec['changes']),rec['differentPixels'])
(root/'render-comparisons.json').write_text(json.dumps(pairs,ensure_ascii=False,indent=2))
