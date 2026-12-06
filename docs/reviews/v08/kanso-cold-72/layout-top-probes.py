await page.get_by_text(source_doc['notes'][0]['title'],exact=True).first.click()
await page.wait_for_timeout(300)
note1_url=page.url
(EV/'note1-url.txt').write_text(note1_url)
enlarge_js="async () => {\n const makePath=e=>{let a=[];for(let n=e;n&&n.nodeType===1;n=n.parentElement){let ix=n.parentElement?Array.from(n.parentElement.children).filter(s=>s.localName===n.localName).indexOf(n)+1:1;a.unshift(n.localName+':nth-of-type('+ix+')')}return a.join('>')};\n const els=Array.from(document.querySelectorAll('*')).filter(e=>e!==document.documentElement);\n const before=els.map((e,i)=>{const c=getComputedStyle(e);return {i,path:makePath(e),tag:e.tagName,id:e.id,cls:typeof e.className==='string'?e.className:'',name:e.getAttribute('aria-label'),text:(e.innerText||'').slice(0,70),value:('value' in e?e.value:null),font:c.fontSize,line:c.lineHeight,appearance:c.appearance,fieldSizing:c.fieldSizing,minWidth:c.minWidth,zoom:c.zoom,width:c.width,height:c.height,visible:!!e.getClientRects().length}});\n const rootBefore={font:getComputedStyle(document.documentElement).fontSize,line:getComputedStyle(document.documentElement).lineHeight,zoom:getComputedStyle(document.documentElement).zoom};\n const style=document.createElement('style');\n style.textContent=before.map(b=>b.path+'{font-size:'+String(parseFloat(b.font)*2)+'px!important;'+(/^[0-9.]+px$/.test(b.line)?'line-height:'+String(parseFloat(b.line)*2)+'px!important;':'')+'}').join('\\n');\n document.head.appendChild(style);\n await new Promise(resolve=>setTimeout(resolve,350));\n const after=before.map((b,i)=>{const e=document.querySelector(b.path),c=getComputedStyle(e);return {i,font:c.fontSize,line:c.lineHeight,appearance:c.appearance,fieldSizing:c.fieldSizing,minWidth:c.minWidth,zoom:c.zoom,width:c.width,height:c.height}});\n return {rootBefore,rootAfter:{font:getComputedStyle(document.documentElement).fontSize,line:getComputedStyle(document.documentElement).lineHeight,zoom:getComputedStyle(document.documentElement).zoom},elements:before.map((b,i)=>({before:b,after:after[i]}))};\n}"
layout_results=[]
for label,w,h in [('desktop',1440,1000),('phone',390,844),('narrow',320,844),('short',390,480)]:
 probe=await context.new_page()
 await probe.set_viewport_size({'width':w,'height':h})
 await probe.goto(note1_url,wait_until='networkidle')
 await probe.get_by_role('textbox',name='筆記內容',exact=True).wait_for(state='visible')
 await probe.wait_for_timeout(1400)
 await probe.get_by_role('textbox',name='筆記標題',exact=True).scroll_into_view_if_needed()
 await probe.screenshot(path=str(EV/('layout-top-'+label+'-normal.png')))
 metrics=await probe.evaluate(enlarge_js)
 assert metrics['rootBefore']['font']=='16px' and metrics['rootAfter']['font']=='16px'
 assert metrics['rootAfter']['zoom']=='1'
 failures=[r for r in metrics['elements'] if abs(float(r['after']['font'][:-2])-2*float(r['before']['font'][:-2]))>0.01]
 assert not failures
 assert all(r['before']['line']=='normal' or abs(float(r['after']['line'][:-2])-2*float(r['before']['line'][:-2]))<0.02 for r in metrics['elements'])
 (EV/('font-values-top-'+label+'.json')).write_text(json.dumps(metrics,ensure_ascii=False,indent=2))
 await probe.wait_for_timeout(100)
 await probe.get_by_role('textbox',name='筆記標題',exact=True).scroll_into_view_if_needed()
 await probe.screenshot(path=str(EV/('layout-top-'+label+'-text2x.png')))
 geometry=await probe.evaluate("""()=>({viewport:{w:innerWidth,h:innerHeight},rootFont:getComputedStyle(document.documentElement).fontSize,rootZoom:getComputedStyle(document.documentElement).zoom,bodyWidth:document.body.scrollWidth,htmlWidth:document.documentElement.scrollWidth,inputs:Array.from(document.querySelectorAll('input,textarea')).filter(e=>e.getClientRects().length).map(e=>({name:e.getAttribute('aria-label'),value:e.value,font:getComputedStyle(e).fontSize,line:getComputedStyle(e).lineHeight,rect:{x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height},scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,appearance:getComputedStyle(e).appearance,fieldSizing:getComputedStyle(e).fieldSizing,minWidth:getComputedStyle(e).minWidth}))})""")
 layout_results.append({'label':label,'elementCount':len(metrics['elements']),'geometry':geometry})
 await probe.close()
(EV/'layout-top-summary.json').write_text(json.dumps(layout_results,ensure_ascii=False,indent=2))
print(json.dumps(layout_results,ensure_ascii=False))
