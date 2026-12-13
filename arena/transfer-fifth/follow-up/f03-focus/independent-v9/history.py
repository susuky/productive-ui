from compare import compare,comparable
from pathlib import Path
import sys,json
d=Path(sys.argv[1])
out=[]
for w in [1440,390,320]:
    def stem(n):return d/(str(w)+'-'+n)
    for save in sorted(d.glob(str(w)+'-*.svg')):
        for a in [save.with_suffix('.json')]:
            if a.exists():out.append(compare(a,save))
    for a,seq in [('blank.json',['restore-blank.json']),('A.svg',['a.json','restore-a.svg','back-a.svg']),('B.svg',['b.svg','back-b.svg','ring-reset.svg']),('ring-down.svg',['ring-redone.svg','roof-reset.svg','reopened.json'])]:
        for b in seq:
            x=Path(a) if a in ('A.svg','B.svg') else stem(a)
            if x.exists() and stem(b).exists():out.append(compare(x,stem(b)))
(d/'comparisons.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
for c in out:
    print(Path(c['left']).name,'→',Path(c['right']).name,len(c['changes']),c.get('differentPixels','-'),str(c['changes'][:1])[:350] if c['changes'] else '')
