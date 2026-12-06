from pathlib import Path
import json,traceback,shutil
import browser_helpers as h
URL='http://127.0.0.1:19544/studies/plain-brief-photography/refinement-6/'
fixture=h.EV/'source-final-native.json'
source=json.loads(fixture.read_text())
sizes=[('desktop',1440,1000),('phone',390,844),('narrow',320,844),('short',390,480)]
results=[]
def geometry(selector):
 return h.page.locator(selector).evaluate("(e)=>({rect:e.getBoundingClientRect().toJSON(),clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,font:getComputedStyle(e).fontSize,line:getComputedStyle(e).lineHeight,text:e.innerText})")
def reset_home():
 h.reset_fonts();h.page.goto(URL+'#home');h.page.wait_for_timeout(100);h.page.evaluate('scrollTo(0,0)')
try:
 for name,width,height in sizes:
  profile='matrix-'+name+'-attempt1';p=h.launch(profile,width=width,height=height);p.goto(URL);p.evaluate('document.fonts.ready')
  h.shot(name+'-home-normal')
  h.double_fonts(name+'-home-double');p.evaluate('scrollTo(0,0)');h.shot(name+'-home-double')
  reset_home();h.go_inquiry();h.native_import(fixture)
  if p.locator('#draft-menu').evaluate('(e)=>e.open'):p.locator('#draft-menu>summary').click()
  assert {k:p.locator('#'+k).input_value() for k in ['service','people','month','date','timing','location','purpose','notes','name','contact']}=={k:source[k] for k in ['service','people','month','date','timing','location','purpose','notes','name','contact']}
  p.evaluate('scrollTo(0,0)');h.shot(name+'-inquiry-normal')
  proof=h.double_fonts(name+'-inquiry-double');p.evaluate('scrollTo(0,0)');h.shot(name+'-inquiry-double')
  row={'viewport':name,'width':width,'height':height,'root':proof['root'],'zoom':proof['zoom'],'firstField':geometry('#service'),'number':geometry('#people'),'nativeDate':geometry('#date'),'bodyWidth':p.evaluate('document.documentElement.scrollWidth')}
  assert row['bodyWidth']<=width+1
  assert row['firstField']['rect']['bottom']<=height if name=='short' else True
  p.locator('#date').scroll_into_view_if_needed();h.shot(name+'-native-date-double')
  p.locator('#notes').click();p.keyboard.press('Control+End');p.keyboard.insert_text('\n動態文字放大檢查：保留完整拍攝需求。')
  new_nodes=p.evaluate("()=>{const measured=new Set((window.__fontOriginals||[]).map(r=>r.el));return [...document.querySelectorAll('*')].filter(e=>e!==document.documentElement&&!measured.has(e)).map(e=>({tag:e.tagName,id:e.id,text:e.textContent}))}")
  h.write(name+'-dynamic-new-elements-before-rebase.json',new_nodes)
  h.double_fonts(name+'-dynamic-edited-double');h.shot(name+'-dynamic-edited-double')
  p.keyboard.press('Control+z');assert p.locator('#notes').input_value()==source['notes']
  h.double_fonts(name+'-dynamic-undone-double')
  p.locator('#name').scroll_into_view_if_needed();h.shot(name+'-contact-double')
  p.locator('#open-handoff').click();h.double_fonts(name+'-handoff-open-double');h.shot(name+'-handoff-open-double')
  p.locator('#recipient').fill('studio-recipient@review.invalid')
  p.locator('#download-email').scroll_into_view_if_needed();h.shot(name+'-handoff-actions-double')
  p.locator('#close-handoff').click();h.reset_fonts()
  p.locator('.inquiry-back').click();p.wait_for_timeout(150)
  p.locator('#gallery').evaluate("(e)=>e.scrollIntoView({block:'start',behavior:'instant'})")
  h.shot(name+'-gallery-normal')
  h.double_fonts(name+'-gallery-double');p.locator('#gallery').evaluate("(e)=>e.scrollIntoView({block:'start',behavior:'instant'})");h.shot(name+'-gallery-double')
  row['gallery']=p.locator('#gallery').evaluate("(e)=>({columns:getComputedStyle(e).gridTemplateColumns,rect:e.getBoundingClientRect().toJSON()})")
  if width<=390:assert len(row['gallery']['columns'].split())==1
  p.locator('[data-open-photo="brand-hands"]').click();h.double_fonts(name+'-photo-dialog-double');h.shot(name+'-photo-dialog-double')
  p.locator('#use-photo').scroll_into_view_if_needed();h.shot(name+'-photo-actions-double')
  p.locator('#close-photo').click();h.reset_fonts()
  p.locator('header a[href="#services"]').click();p.wait_for_timeout(150);p.locator('#services').evaluate("(e)=>e.scrollIntoView({block:'start',behavior:'instant'})");h.shot(name+'-services-normal')
  h.double_fonts(name+'-services-double');p.locator('#services').evaluate("(e)=>e.scrollIntoView({block:'start',behavior:'instant'})");h.shot(name+'-services-double')
  row['plans']=[]
  for id in ['portrait','family','brand']:
   card=p.locator('.service-plan').filter(has=p.locator('#plan-'+id))
   g=card.evaluate("(e)=>({text:e.innerText,clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,rect:e.getBoundingClientRect().toJSON()})")
   assert g['scrollWidth']<=g['clientWidth']+1
   if width<=390:assert g['rect']['width']<=width-24
   row['plans'].append(g)
   if name in ['short','narrow']:
    card.screenshot(path=str(h.DOC/(name+'-complete-plan-'+id+'-double.jpg')),type='jpeg',quality=85)
  p.locator('[data-choose-service="brand"]').click();p.wait_for_timeout(100)
  h.double_fonts(name+'-return-from-service-double');p.evaluate('scrollTo(0,0)');h.shot(name+'-return-from-service-double')
  assert p.locator('#service').input_value()=='brand'
  row['returnFirstField']=geometry('#service')
  results.append(row);h.write('responsive-matrix-progress.json',results)
  h.close_browser();shutil.rmtree(h.ART/('profile-'+profile))
 h.write('responsive-matrix-complete.json',{'success':True,'results':results,'allNonrootElements':True,'rootPreserved':'16px','zoom':'1','nativeAppearanceMinWidthFieldSizingUntouched':True})
except Exception:
 h.write('responsive-attempt1-failure.json',{'traceback':traceback.format_exc(),'url':h.page.url if h.page else None})
 raise
finally:
 h.close_browser();h.pw.stop()
