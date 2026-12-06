from pathlib import Path
import json,traceback
import browser_helpers as h
routes={'baseline':'/studies/plain-brief-photography/refinement-5/','composition-a':'/reviews/v08/manri-evolution-76/composition-a/','composition-b':'/reviews/v08/manri-evolution-76/composition-b/'}
fixture=h.EV/'photography-transfer-followup-export.json'
results=[]
try:
 for name,route in routes.items():
  h.browser=h.pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
  h.ctx=h.browser.new_context(viewport={'width':1440,'height':1000},permissions=['clipboard-read','clipboard-write'],accept_downloads=True,locale='zh-TW')
  h.page=h.ctx.new_page();p=h.page;p.set_default_timeout(12000)
  p.goto('http://127.0.0.1:19544'+route);p.evaluate('document.fonts.ready');p.wait_for_timeout(100)
  h.shot(name+'-desktop-home')
  p.set_viewport_size({'width':390,'height':844});p.evaluate('scrollTo(0,0)');h.shot(name+'-phone-home')
  h.go_inquiry();h.native_import(fixture)
  source=json.loads(fixture.read_text());values={k:p.locator('#'+k).input_value() for k in ['service','people','month','date','timing','location','purpose','notes','name','contact']}
  assert all(values[k]==source[k] for k in values)
  p.locator('#draft-menu>summary').click()
  p.set_viewport_size({'width':1440,'height':1000});p.evaluate('scrollTo(0,0)');h.shot(name+'-desktop-inquiry')
  p.set_viewport_size({'width':390,'height':480});p.evaluate('scrollTo(0,0)');h.double_fonts(name+'-short-inquiry');p.evaluate('scrollTo(0,0)');h.shot(name+'-short-inquiry-double')
  metrics=p.evaluate("""()=>({firstField:document.querySelector('#service').getBoundingClientRect().toJSON(),bodyWidth:document.documentElement.scrollWidth,viewportWidth:innerWidth})""")
  h.reset_fonts();p.goto('http://127.0.0.1:19544'+route+'#services');p.wait_for_timeout(200);h.double_fonts(name+'-short-services');p.locator('#services').evaluate("(e)=>e.scrollIntoView({block:'start',behavior:'instant'})");h.shot(name+'-short-services-double')
  service_metrics=p.evaluate("""()=>({sectionWidth:document.querySelector('#services').getBoundingClientRect().width,bodyWidth:document.documentElement.scrollWidth,plans:[...document.querySelectorAll('.service-plan')].map(e=>({text:e.innerText,rect:e.getBoundingClientRect().toJSON()})),table:document.querySelector('.comparison-wrap')?{client:document.querySelector('.comparison-wrap').clientWidth,scroll:document.querySelector('.comparison-wrap').scrollWidth}:null})""")
  h.reset_fonts();p.goto('http://127.0.0.1:19544'+route+'#work');p.wait_for_timeout(200);h.double_fonts(name+'-short-gallery');p.locator('#gallery').evaluate("(e)=>e.scrollIntoView({block:'start',behavior:'instant'})");h.shot(name+'-short-gallery-double')
  gallery=p.locator('#gallery').evaluate("(e)=>({columns:getComputedStyle(e).gridTemplateColumns,rect:e.getBoundingClientRect().toJSON()})")
  results.append({'route':name,'completeNativeFormValues':values,'inquiry':metrics,'services':service_metrics,'gallery':gallery})
  h.close_browser()
 h.write('composition-comparison.json',results)
except Exception:
 h.write('composition-first-attempt-failure.json',{'traceback':traceback.format_exc()})
 raise
finally:
 h.close_browser();h.pw.stop()
