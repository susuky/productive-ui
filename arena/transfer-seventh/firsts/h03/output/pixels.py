from PIL import Image
import json,io,base64,sys
prefix='output/'+sys.argv[1]+'-'
for w in [1440,320,390]:
    def png(name):
        return Image.open(prefix+name+'-'+str(w)+'.png').convert('RGBA')
    def compare(a,b):
        assert a.size==b.size
        mismatch=sum(px!=py for px,py in zip(a.getdata(),b.getdata()))
        print(w,'dimensions',a.size,'different pixels',mismatch)
        assert mismatch==0
    project=json.load(open(prefix+'project-'+str(w)+'.json'))
    before=Image.open(io.BytesIO(base64.b64decode(project['comparison']['before'].split(',')[1]))).convert('RGBA')
    assert before.size==(240,160)
    compare(before,png('before'))
    compare(png('after'),png('native'))
    cut=round(project['comparison']['split']*before.width)
    print('PNG seam at source column',cut)
    for live,result in [('native','proof'),('edited-again','proof2')]:
        expected=png(live)
        expected.paste(before.crop((0,0,cut,before.height)),(0,0))
        compare(png(result),expected)
