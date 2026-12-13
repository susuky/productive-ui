from PIL import Image
import sys,os
def sheet(paths,dst):
    rows=[[Image.open(x).convert("RGB") for x in rr] for rr in paths]
    size=(max(sum(x.width+6 for x in rr)-6 for rr in rows),sum(max(x.height for x in rr)+6 for rr in rows)-6)
    sheet=Image.new('RGB',size,'#7e8488')
    y=0
    for rr in rows:
        x=0
        for im in rr:
            sheet.paste(im,(x,y))
            x+=im.width+6
        y+=max(im.height for im in rr)+6
    sheet.save(dst)
if __name__=='__main__':
   aliases=['V29','V35','V26','V33']
   sheet([['explore/'+a+'-4-received-first.png' for a in aliases]],'explore/previews.png')
