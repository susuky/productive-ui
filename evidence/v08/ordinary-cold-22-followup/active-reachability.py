async def audit_capture(page,name,options=None):
 js=(ROOT/'skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export function auditInterface','function auditInterface')
 result=await page.evaluate(js+'\n auditInterface', options or {})
 (EV/(name+'-audit.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
 emit('audit',{'name':name,'findings':result['findings'],'manualCount':len(result['manual'])})
async def element_geometry(page,name,selectors):
 result=await page.evaluate("""ss=>Object.fromEntries(ss.map(s=>{const e=document.querySelector(s);if(!e)return[s,null];const r=e.getBoundingClientRect();return[s,{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,clientHeight:e.clientHeight,scrollHeight:e.scrollHeight,scrollTop:e.scrollTop,text:e.innerText}]}))""",selectors)
 (EV/(name+'-specific-geometry.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
 emit('specific-geometry',{'name':name,'elements':result})
 return result
async def G_reachability():
 for state in ['before','after']:
  p=pages['G-'+state]
  await element_geometry(p,'G-'+state+'-return-390x420-2x',['#editor','.dialog-heading','.dialog-body','.dialog-footer','#confirm-return'])
 p=pages['G-after']
 await p.locator('.return-borrower summary').click();await capture(p,'G-after-return-full-borrower-390x420-2x')
 await p.mouse.move(180,220);await p.mouse.wheel(0,240);await p.wait_for_timeout(150)
 await capture(p,'G-after-return-full-borrower-tail-390x420-2x')
 await p.locator('.return-borrower summary').click()
 await p.get_by_role('button',name='展開器材名稱',exact=True).click();await p.wait_for_timeout(150)
 await capture(p,'G-after-return-full-gear-390x420-2x')
 await p.mouse.move(180,250);await p.mouse.wheel(0,390);await p.wait_for_timeout(150)
 await capture(p,'G-after-return-full-gear-tail-390x420-2x')
 await p.mouse.wheel(0,1800);await p.wait_for_timeout(150)
 await capture(p,'G-after-return-note-tail-390x420-2x')
 emit('return-selection',{'date':await p.locator('#returned-at').input_value(),'checked':await p.locator('input[name=return-gear]:checked').count()})
 await p.locator('#confirm-return').click();await p.wait_for_timeout(300)
 await double_fonts(p,'G-after-return-confirmed-390x420-2x');await capture(p,'G-after-return-confirmed-390x420-2x')
 await p.get_by_role('button',name='復原',exact=True).click();await p.wait_for_timeout(300)
 await double_fonts(p,'G-after-return-undone-390x420-2x');await capture(p,'G-after-return-undone-390x420-2x')
 await restore_fonts(p)
 await restore_fonts(pages['G-before']);await pages['G-before'].keyboard.press('Escape')
async def P_title_read():
 for state in ['before','after']:
  p=pages['P-'+state]
  await p.set_viewport_size({'width':390,'height':844});await p.keyboard.press('Control+Home')
  selector='.long-course-title summary' if state=='before' else '.course-title-button'
  await p.locator(selector).click();await p.wait_for_timeout(350)
  await capture(p,'P-'+state+'-full-title-390x844')
  await p.set_viewport_size({'width':390,'height':420});await double_fonts(p,'P-'+state+'-full-title-390x420-2x')
  await capture(p,'P-'+state+'-full-title-390x420-2x')
  if state=='after':
   await p.locator('.course-name-view .modal-body').click();await p.keyboard.press('Control+End');await p.wait_for_timeout(150)
   await capture(p,'P-after-full-title-tail-390x420-2x')
   await audit_capture(p,'P-after-full-title-390x420-2x',{'root':'#modal'})
   await p.get_by_role('button',name='返回名單',exact=True).click();await p.wait_for_timeout(200)
   emit('title-close-focus',await p.evaluate("()=>({tag:document.activeElement.tagName,class:document.activeElement.className,text:document.activeElement.innerText,scrollY})"))
   await double_fonts(p,'P-after-title-closed-390x420-2x');await capture(p,'P-after-title-closed-390x420-2x')
  else:
   await p.locator(selector).click()
  await restore_fonts(p)
async def A_editor_views():
 for state in ['before','after']:
  p=pages['A-'+state]
  await p.set_viewport_size({'width':1440,'height':900});await p.keyboard.press('Control+Home')
  await p.get_by_role('button',name='編輯這杯',exact=True).click();await p.wait_for_timeout(350)
  for w,h in SIZES:
   await restore_fonts(p);await p.set_viewport_size({'width':w,'height':h})
   await capture(p,f'A-{state}-editor-{w}x{h}')
   if (w,h) in [(320,568),(390,420)]:
    await double_fonts(p,f'A-{state}-editor-{w}x{h}-2x')
    await capture(p,f'A-{state}-editor-{w}x{h}-2x')
  await element_geometry(p,'A-'+state+'-editor-390x420-2x',['.dialog-head','.dialog-scroll','.dialog-footer','#saveNote','#closeForm'])
  await restore_fonts(p)
