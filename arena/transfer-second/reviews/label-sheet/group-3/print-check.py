from pathlib import Path
import json, re, subprocess
from PIL import Image,ImageColor
from contact import products,sheet
def read(p):return json.loads(p.read_text())
def pdf(base,file,page):
    pdfpath=base/(file+'.pdf')
    info=subprocess.check_output(['pdfinfo',pdfpath],text=True)

    w,h=map(float,re.search(r'Page size:\s+([\d.]+) x ([\d.]+) pts',info).groups())
    count=int(re.search(r'Pages:\s+(\d+)',info)[1])

    text=(base/(file+'.pdf.txt')).read_text()

    im=Image.open(base/(file+'-print.png')).convert('RGB')
    output={'pages':count,'mm':[round(i*25.4/72,3) for i in (w,h)],'extent':{},'words':text.split()}
    for sticker in page['stickers']:
        col=ImageColor.getrgb(sticker['color'])
        mask=im.point([255 if abs(i-c)<2 else 0 for c in col for i in range(256)])
        from PIL import ImageChops as IC
        r,g,b=mask.split()
        from PIL import ImageFilter
        body=IC.darker(IC.darker(r,g),b)
        bounds=body.getbbox() if sticker["id"]!="info" else body.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5)).getbbox()
        if bounds:
            x,y,right,bottom=bounds
            mm=[round(i*25.4/144,2) for i in (x,y,right-x,bottom-y)]
            target=[sticker[k] for k in ('x','y','width','height')]
            output['extent'][sticker['id']]={'mm':mm,'maxError':round(max(abs(e-f) for e,f in zip(mm,target)),3)}
        else: output['extent'][sticker['id']]={'missing':True}
    return output
if __name__=='__main__':
    for alias in products:
        base=Path('session')/alias
        d=read(base/'project.json')
        v={p['name']:pdf(base,p['name'],p) for p in d['pages']}
        (base/'print-measurements.json').write_text(json.dumps(v,ensure_ascii=False,indent=2))
        print(alias,[(s,r['pages'],r['mm'],max(x.get('maxError',999) for x in r['extent'].values())) for s,r in v.items()])



