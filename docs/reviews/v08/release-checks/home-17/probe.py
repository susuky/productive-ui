home_results=[]
def home_capture(phase):
 for w,h,large in ((1440,900,False),(390,640,False),(320,568,False),(320,568,True)):
  ct,pg=fresh_page(w,h);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.goto('http://127.0.0.1:5840/');settled(pg)
  if large:double_text(pg);settled(pg)
  met=pg.evaluate("""()=>{let r=s=>{let e=document.querySelector(s),b=e.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height,bottom:b.bottom,text:e.textContent.trim()}};return {kicker:r('.hero-kicker'),stage:r('.product-stage'),command:r('.command-line'),foot:r('.install-foot'),overflow:document.documentElement.scrollWidth-innerWidth}}""")
  pg.screenshot(path=str(home17/(phase+'-'+str(w)+'-'+('2x' if large else '1x')+'.png')))
  home_results.append({'phase':phase,'viewport':[w,h],'textScale':2 if large else 1,'metrics':met,'pageErrors':errors})
  ct.close()
home_capture('before')
old=home_source.read_text();assert old.count('ONE DESIGN ENGINEER SKILL')==1
home_source.write_text(old.replace('ONE DESIGN ENGINEER SKILL','One skill to design and build your UI.'))
(home17/'after.html.txt').write_text(home_source.read_text())
home_capture('after')
(home17/'results.json').write_text(json.dumps(home_results,ensure_ascii=False,indent=2))
(home17/'probe.py').write_text(pui_job['code'])
print('HOME_RESULTS',json.dumps(home_results,ensure_ascii=False))
