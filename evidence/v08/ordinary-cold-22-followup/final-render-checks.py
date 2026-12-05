async def measure_capture(page,name,options):
 js=(ROOT/'skills/productive-ui/scripts/measure-workspace.mjs').read_text().replace('export function measureWorkspace','function measureWorkspace')
 result=await page.evaluate(js+'\n measureWorkspace',options)
 (EV/(name+'-workspace.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
 emit('workspace',{'name':name,'result':result})
 return result
async def final_render_checks():
 for product in ['A','P','G']:
  p=pages[product+'-after'];await restore_fonts(p);await p.set_viewport_size({'width':1440,'height':900});await p.reload();await p.wait_for_timeout(350)
  await audit_capture(p,product+'-after-default-1440x900')
  options={'A':{'workspace':':has(>.detail-cover)','records':'.tasting-note,.recipe-block','text':'.detail-title'},'P':{'workspace':':has(>.detail-heading)','records':'tr[data-person]','text':'#detail-title'},'G':{'workspace':'.ledger','records':'.loan-row','text':'.gear-name'}}[product]
  await measure_capture(p,product+'-after-default-1440x900',options)
  await p.set_viewport_size({'width':390,'height':844});await audit_capture(p,product+'-after-default-390x844')
 p=pages['G-after']
 await p.get_by_text('歸還',exact=True).click();await p.wait_for_timeout(350)
 for w,h in [(390,844),(320,568),(390,420)]:
  await restore_fonts(p);await p.set_viewport_size({'width':w,'height':h});await double_fonts(p,f'G-final-return-{w}x{h}-2x')
  await capture(p,f'G-final-return-{w}x{h}-2x')
 await audit_capture(p,'G-final-return-390x420-2x',{'root':'#editor'})
 await measure_capture(p,'G-final-return-390x420-2x',{'workspace':'.dialog-body','records':'.gear-choice','text':'.choice-name'})
 await p.locator('.return-borrower summary').click();await capture(p,'G-final-full-borrower-390x420-2x')
 await p.mouse.move(190,240);await p.mouse.wheel(0,190);await p.wait_for_timeout(150);await capture(p,'G-final-full-borrower-tail-390x420-2x')
 await p.locator('.return-borrower summary').click();await p.get_by_role('button',name='展開器材名稱',exact=True).click()
 await p.mouse.move(190,230);await p.mouse.wheel(0,330);await p.wait_for_timeout(150);await capture(p,'G-final-full-gear-tail-390x420-2x')
 await p.mouse.wheel(0,1800);await p.wait_for_timeout(150);await capture(p,'G-final-full-note-tail-390x420-2x')
 await restore_fonts(p);await p.keyboard.press('Escape')
 p=pages['A-after']
 await p.get_by_role('button',name='編輯這杯',exact=True).click();await p.wait_for_timeout(350)
 await audit_capture(p,'A-final-editor-390x844',{'root':'#noteDialog'})
 await p.set_viewport_size({'width':390,'height':420});await double_fonts(p,'A-final-editor-390x420-2x')
 await audit_capture(p,'A-final-editor-390x420-2x',{'root':'#noteDialog'})
 await measure_capture(p,'A-final-editor-390x420-2x',{'workspace':'.form-body','records':'.form-section','text':'textarea[name=bean]'})
 await restore_fonts(p);await p.locator('#closeForm').click()
 p=pages['P-after']
 await p.locator('.course-title-button').click();await p.wait_for_timeout(300)
 await p.set_viewport_size({'width':320,'height':568});await double_fonts(p,'P-final-title-320x568-2x')
 await capture(p,'P-final-title-320x568-2x')
 await p.locator('.course-name-view .modal-body').click();await p.keyboard.press('Control+End');await capture(p,'P-final-title-tail-320x568-2x')
 await audit_capture(p,'P-final-title-320x568-2x',{'root':'#modal'})
 await restore_fonts(p);await p.set_viewport_size({'width':390,'height':420});await double_fonts(p,'P-final-title-390x420-2x')
 await measure_capture(p,'P-final-title-390x420-2x',{'workspace':'.course-name-view .modal-body','records':'.full-course-name','text':'.full-course-name'})
 await restore_fonts(p);await p.get_by_role('button',name='返回名單',exact=True).click()
 for state in ['before','after']:
  p=pages['P-'+state];await restore_fonts(p);await p.set_viewport_size({'width':390,'height':844});await p.keyboard.press('Control+Home')
  await element_geometry(p,'P-'+state+'-roster-390x844',['.detail-heading','#enrolled-roster','.empty-roster','.wait-section','#waiting-roster'])
 emit('final-render-checks',{'complete':True})
