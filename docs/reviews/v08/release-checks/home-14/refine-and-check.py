from pathlib import Path
from playwright.sync_api import sync_playwright
import json,datetime
r=Path('/home/nvidia/ping/productive-ui')
out=r/'docs/reviews/v08/release-checks/home-14'
for name in ['before-index.html','before-home.css']:
 p=out/name
 if p.exists():p.rename(out/(name+'.txt'))
p=r/'docs/home.css'
s=p.read_text()
s+='''

/* Let enlarged text reflow through the same content and controls. */
.home .site-header{height:auto;min-height:84px;flex-wrap:wrap;padding-block:14px}
.home .hero{grid-template-columns:minmax(0,.85fr) minmax(0,1.25fr)}
.home .hero-copy,.home .stage-caption>div,.home .strip-product>div,.home .showcase-heading>div{min-width:0}
.home h1,.home h2,.home .strip-product p{overflow-wrap:anywhere;hyphens:auto}
.home .command-token{max-width:100%;white-space:normal;overflow-wrap:anywhere}
.home .command-line button{flex:none}
.home .install-foot,.home footer>div{flex-wrap:wrap}
.home .showcase-heading{flex-wrap:wrap}
.home .showcase-heading>a{max-width:100%;gap:5px;white-space:normal}
.home .scene-tabs,.home .comparison-actions{flex-wrap:wrap;min-width:0;max-width:100%}
.home .stage-go svg{width:22px;height:22px}
@media(max-width:760px){
 .home .site-header{min-height:66px;padding-block:12px}
 .home .hero{grid-template-columns:minmax(0,1fr)}
 .home .hero-description{display:block;font-size:14px;line-height:1.5;margin:12px 0 0;max-width:32em}
 .home .hero-description br{display:none}
 .home .product-stage{height:auto}
 .home .stage-link>img{height:199px;min-height:199px;flex:none}
 .home .stage-caption{flex-shrink:0}
 .home .product-tabs{right:10px;max-width:100%;display:flex;flex-wrap:wrap}
 .home .product-tabs button{min-width:0;flex:1 1 auto;overflow-wrap:anywhere}
 .home .install-foot{flex-wrap:wrap}
 .home .strip-arrow{flex:none}
 .home .showcase-heading>div{flex:1 1 60%}
 .home .showcase-heading>a{flex:0 1 auto}
}
@media(max-width:360px){
 .home .site-header{min-height:59px}
 .home .stage-link>img{height:137px;min-height:137px}
}
'''
p.write_text(s)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True)
 results=[]
 for width,height in [(1440,900),(390,640),(320,568),(390,400)]:
  for scale in [1,2]:
   c=b.new_context(viewport={'width':width,'height':height},permissions=['clipboard-read','clipboard-write'])
   p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto('http://127.0.0.1:5840/',wait_until='networkidle')
   if scale==2:p.evaluate("""()=>{const all=[...document.querySelectorAll('*')].map(e=>[e,getComputedStyle(e).fontSize]);for(const[e,s]of all)e.style.fontSize=parseFloat(s)*2+'px'}""")
   name=f'after-{width}x{height}-text{scale*100}'
   p.screenshot(path=str(out/(name+'.png')))
   d=p.evaluate("""()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,headingFont:getComputedStyle(document.querySelector('h1')).fontSize,descriptionVisible:getComputedStyle(document.querySelector('.hero-description')).display!=='none',description:document.querySelector('.hero-description').innerText,overflow:[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,id:e.id,cls:typeof e.className==='string'?e.className:'',right:e.getBoundingClientRect().right,left:e.getBoundingClientRect().left})).filter(e=>e.right>innerWidth+1||e.left< -1).slice(0,30)})""")
   p.get_by_role('button',name='Copy installation command').click()
   d['clipboard']=p.evaluate('navigator.clipboard.readText()')
   for product in ['festival','stillwork','margin']:
    p.locator('button[data-product="'+product+'"]').click()
    assert p.locator('#work').get_attribute('data-product')==product
   d.update({'viewport':{'width':width,'height':height},'textScale':scale,'pageErrors':errors})
   results.append(d);c.close()
 b.close()
report={'observedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'runs':results}
(out/'after-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False))
