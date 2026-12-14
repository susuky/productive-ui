import json
from PIL import Image
from pathlib import Path
p=Path('output')
for w in (1440,320,390):
    files=['before','after','screen','proof']
    if not all((p/f'{w}-{name}.png').exists() for name in files):print(w,'missing output');continue
    A,B,S,X=[Image.open(p/f'{w}-{name}.png').convert('RGBA') for name in files]
    split=json.loads((p/f'{w}-save-as.json').read_text())['comparison']['split']
    cut=round(A.width*split)
    assert A.size==B.size==S.size==X.size==(240,160)
    expected=A.copy()
    expected.paste(B.crop((cut,0,B.width,B.height)),(cut,0))
    mismatch=lambda a,b:sum(x!=y for x,y in zip(a.get_flattened_data(),b.get_flattened_data()))
    print(w, 'boundary',cut,'art',A.size,'view vs expected',mismatch(S,expected),'download vs expected',mismatch(X,expected),'diff from before',mismatch(X,A),'diff from after',mismatch(X,B))
    assert mismatch(S,expected)==mismatch(X,expected)==0
    assert min(mismatch(A,X),mismatch(B,X))>0
