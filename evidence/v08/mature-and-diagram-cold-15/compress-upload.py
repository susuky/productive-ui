import numpy as np
rng=np.random.default_rng(15)
w,h=1800,1200
x=np.arange(w)[None,:];y=np.arange(h)[:,None]
a=np.empty((h,w,3),dtype=np.uint8)
for c,(base,dy,dx) in enumerate([(190,-.07,.02),(117,.04,.01),(90,.08,.03)]):
 a[:,:,c]=np.clip(base+dy*y+dx*x+rng.normal(0,5,(h,w)),0,255)
im=Image.fromarray(a);dr=ImageDraw.Draw(im)
dr.ellipse((1110,120,1350,360),fill=(250,210,130))
for i in range(18):
 left=i*105;top=540+(i*71)%200
 dr.rectangle((left,top,left+80,1140),fill=(24+i%3*14,45,60))
 for yy in range(top+20,1100,24):
  for xx in range(left+9,left+75,17):dr.rectangle((xx,yy,xx+6,yy+11),fill=(205,175,102))
dr.text((60,60),'TAIPEI / EVENING\nOriginal review image 1800 x 1200',(250,248,235),stroke_width=1)
im.save(E/'taipei-evening-original.png')
alpha=Image.new('RGBA',(960,720));ad=ImageDraw.Draw(alpha);ad.rounded_rectangle((70,70,890,650),80,fill=(43,135,220,220));ad.ellipse((310,190,650,530),fill=(255,170,44,255));ad.text((320,340),'TRANSPARENT PNG',(0,0,0,255));alpha.save(E/'graphic-alpha.png')
page.locator('input[type=file]').set_input_files(str(E/'taipei-evening-original.png'))
page.wait_for_timeout(3500)
print(json.dumps(snap('compress-desktop-upload'),ensure_ascii=False))
print(page.locator('input,select,button,a').evaluate_all('(els)=>els.map(e=>({tag:e.tagName,type:e.type,text:e.innerText,aria:e.getAttribute("aria-label"),name:e.name,value:e.value,href:e.getAttribute("href")}))'))
