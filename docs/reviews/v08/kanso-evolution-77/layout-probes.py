from playwright.async_api import expect
enlarge_js=(BASE/'docs/reviews/v08/kanso-evolution-77/enlarge-text.js').read_text()
layout_results=[]
for label,w,h in [('desktop',1440,1000),('phone',390,844),('narrow',320,844),('short',390,480)]:
 probe=await context.new_page()
 await probe.set_viewport_size({'width':w,'height':h})
 await probe.goto(note1_url,wait_until='domcontentloaded')
 await expect(probe.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(by_id[sunday]['title'])
 await expect(probe.get_by_role('textbox',name='筆記內容',exact=True)).to_have_text(offline_expected,use_inner_text=True)
 await probe.wait_for_timeout(700)
 await probe.mouse.move(int(w*.72),min(h-110,420))
 await probe.mouse.wheel(0,-10000)
 await probe.wait_for_timeout(200)
 await probe.screenshot(path=str(EV/('layout-'+label+'-normal.png')))
 metrics=await probe.evaluate(enlarge_js)
 font_failures=[]
 for r in metrics['elements']:
  b,a=r['before'],r['after']
  if a is None:font_failures.append({'path':b['path'],'reason':'node_replaced'});continue
  if abs(float(a['font'][:-2])-2*float(b['font'][:-2]))>.01:font_failures.append({'path':b['path'],'reason':'font','before':b['font'],'after':a['font']})
  if b['line'].endswith('px') and abs(float(a['line'][:-2])-2*float(b['line'][:-2]))>.01:font_failures.append({'path':b['path'],'reason':'line','before':b['line'],'after':a['line']})
 metrics['failures']=font_failures
 (EV/('font-values-'+label+'.json')).write_text(json.dumps(metrics,ensure_ascii=False,indent=2))
 assert metrics['rootBefore']['font']=='16px' and metrics['rootAfter']['font']=='16px'
 assert metrics['rootBefore']['zoom']=='1' and metrics['rootAfter']['zoom']=='1'
 assert not font_failures,font_failures[:5]
 await probe.screenshot(path=str(EV/('layout-'+label+'-text2x.png')))
 geometry=await probe.evaluate("""()=>({viewport:{w:innerWidth,h:innerHeight},rootFont:getComputedStyle(document.documentElement).fontSize,rootZoom:getComputedStyle(document.documentElement).zoom,bodyWidth:document.body.scrollWidth,htmlWidth:document.documentElement.scrollWidth,save:{label:document.querySelector('.save-status-trigger')?.getAttribute('aria-label'),local:document.querySelector('.save-status')?.dataset.localState},inputs:Array.from(document.querySelectorAll('input,textarea')).filter(e=>e.getClientRects().length).map(e=>({name:e.getAttribute('aria-label'),value:e.value,font:getComputedStyle(e).fontSize,line:getComputedStyle(e).lineHeight,rect:e.getBoundingClientRect().toJSON(),scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,appearance:getComputedStyle(e).appearance,fieldSizing:getComputedStyle(e).fieldSizing,minWidth:getComputedStyle(e).minWidth})),controls:Array.from(document.querySelectorAll('.content-toolbar button,.content-toolbar summary')).filter(e=>{const r=e.getBoundingClientRect();return e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&r.width&&r.height&&r.bottom>0&&r.top<innerHeight&&!e.closest('details:not([open]) .popover-menu')}).map(e=>({name:e.getAttribute('aria-label')||e.textContent,rect:e.getBoundingClientRect().toJSON()}))})""")
 layout_results.append({'label':label,'elementCount':len(metrics['elements']),'fontFailures':len(font_failures),'geometry':geometry})
 (EV/'layout-summary.json').write_text(json.dumps(layout_results,ensure_ascii=False,indent=2))
 print(json.dumps({'layout':label,'elements':len(metrics['elements']),'fontFailures':len(font_failures),'bodyWidth':geometry['bodyWidth'],'htmlWidth':geometry['htmlWidth'],'viewportWidth':w,'saveLabel':geometry['save']['label']},ensure_ascii=False))
 await probe.close()
