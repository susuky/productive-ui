exec((__import__('pathlib').Path(__file__).parent/'capture.py').read_text().split('measurements=[]')[0])
import sys
sys.path.append('/home/nvidia/miniforge3/lib/python3.12/site-packages')
from PIL import Image
from collections import Counter
from urllib.request import urlopen
result={'network':[]}
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 context=browser.new_context(viewport={'width':360,'height':640},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block',has_touch=True,is_mobile=True)
 page=context.new_page();page.clock.set_fixed_time(FIX['at']);page.on('response',lambda r:result['network'].append({'url':r.url,'status':r.status}) if r.status>=400 else None)
 page.goto(BASE);page.get_by_label('帳號',exact=True).fill(FIX['name']);page.get_by_label('密碼',exact=True).fill(SECRET);page.get_by_role('button',name='登入',exact=True).click()
 expect(page.locator('[data-overview-metric=sleep] strong')).not_to_have_text('—',timeout=45000)
 page.evaluate('window.scrollTo(0,0)');hero=page.locator('.today-workout-advice a');hero.scroll_into_view_if_needed()
 result['hero']=hero.evaluate('el=>({rect:el.getBoundingClientRect().toJSON(),color:getComputedStyle(el).color,background:getComputedStyle(el.closest(".today-workout")).backgroundColor})')
 page.screenshot(path=str(OUT/'paint-overview-360.png'))
 page.goto(BASE+'/#/body/sleep?date='+FIX['day']);expect(page.locator('.sleep-stage-plot').first).to_be_visible();page.evaluate('window.scrollTo(0,0)')
 result['heading']=page.locator('h1').evaluate('el=>({rect:el.getBoundingClientRect().toJSON(),color:getComputedStyle(el).color,fill:getComputedStyle(el).webkitTextFillColor,body:getComputedStyle(document.body).backgroundColor})')
 page.screenshot(path=str(OUT/'paint-sleep-360.png'))
 context.close();browser.close()
def ratio(a,b):
 def lum(v):
  c=[x/255 for x in v];c=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]
  return c[0]*.2126+c[1]*.7152+c[2]*.0722
 a,b=sorted([lum(a),lum(b)])
 return round((b+.05)/(a+.05),2)
for k,f,fg,bg in [('hero','paint-overview-360.png',(89,100,78),(233,238,220)),('heading','paint-sleep-360.png',(240,242,233),(16,19,15))]:
 r=result[k]['rect'];im=Image.open(OUT/f).convert('RGB');crop=im.crop((int(r['x']),int(r['y']),int(r['right']),int(r['bottom'])))
 colors=Counter(crop.getdata());result[k].update({'actualForegroundPixels':colors[fg],'actualBackgroundPixels':colors[bg],'contrast':ratio(fg,bg)})
 result[k]['closestPaintedForeground']=min(colors,key=lambda c:sum(abs(c[i]-fg[i]) for i in range(3)))
 result[k]['topColors']=colors.most_common(6)
 result[k]['foregroundDifference']=sum(abs(result[k]['closestPaintedForeground'][i]-fg[i]) for i in range(3))
 result[k]['dominantPaintedForeground']=next(c for c,count in colors.most_common() if c!=bg)
 result[k]['paintedContrast']=ratio(result[k]['dominantPaintedForeground'],bg)
 assert result[k]['paintedContrast']>=4.5 and colors[bg]>0
 assert result[k]['contrast']>=4.5
entry=urlopen('http://127.0.0.1:3001/');html=entry.read().decode()
import re
css=re.search(r'href="([^"]+\.css)"',html).group(1);asset=urlopen('http://127.0.0.1:3001'+css);text=asset.read().decode()
overviewCss=next(p for p in Path('apps/web/dist/assets').glob('Overview-*.css') if 'today-sleep-ribbon' in p.read_text())
overviewAsset=urlopen('http://127.0.0.1:3001/assets/'+overviewCss.name)
overviewStyle=overviewAsset.read().decode()
result['mainService']={'url':'http://127.0.0.1:3001/','status':entry.status,'cssStatus':asset.status,'newPaletteServed':'#10130f' in text,'sleepRibbonStylesServed':'today-sleep-ribbon' in overviewStyle,'overviewCssStatus':overviewAsset.status}
assert result['mainService']['newPaletteServed'] and result['mainService']['sleepRibbonStylesServed']
(OUT/'paint-and-service.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps(result,ensure_ascii=False))
