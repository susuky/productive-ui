from playwright.async_api import expect
audit_src=(BASE/'skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export function auditInterface','function auditInterface')
axe_path=BASE/'node_modules/axe-core/axe.min.js'
audit_results=[]
async def audit_current(p,label):
 helper=await p.evaluate("()=>{"+audit_src+";return auditInterface();}")
 await p.add_script_tag(path=str(axe_path))
 axe=await p.evaluate("async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})")
 data={'label':label,'helper':helper,'axe':axe}
 (EV/('audit-'+label+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2))
 audit_results.append({'label':label,'helperFindings':helper.get('findings',[]),'axeViolations':[{'id':v['id'],'impact':v['impact'],'nodes':len(v['nodes'])} for v in axe['violations']]})
 print(json.dumps({'audit':label,'helperCount':len(helper.get('findings',[])),'axeViolations':audit_results[-1]['axeViolations']},ensure_ascii=False))
async def capture_enlarged(p,label):
 metrics=await p.evaluate(enlarge_js)
 failures=[]
 for r in metrics['elements']:
  b,a=r['before'],r['after']
  if a is None:failures.append({'path':b['path'],'reason':'node_replaced'});continue
  if abs(float(a['font'][:-2])-2*float(b['font'][:-2]))>.01:failures.append({'path':b['path'],'reason':'font'})
  if b['line'].endswith('px') and abs(float(a['line'][:-2])-2*float(b['line'][:-2]))>.01:failures.append({'path':b['path'],'reason':'line'})
 metrics['failures']=failures
 (EV/('font-values-'+label+'.json')).write_text(json.dumps(metrics,ensure_ascii=False,indent=2))
 assert metrics['rootBefore']['font']==metrics['rootAfter']['font']=='16px'
 assert metrics['rootBefore']['zoom']==metrics['rootAfter']['zoom']=='1'
 assert not failures,failures[:4]
 await p.screenshot(path=str(EV/(label+'-text2x.png')))
 print(json.dumps({'dynamic':label,'elements':len(metrics['elements']),'fontFailures':len(failures)}))
for label,w,h in [('tags-phone',390,844),('tags-narrow',320,844),('tags-short',390,480)]:
 probe=await context.new_page();await probe.set_viewport_size({'width':w,'height':h})
 await probe.goto(note1_url,wait_until='domcontentloaded')
 await expect(probe.get_by_role('textbox',name='筆記內容',exact=True)).to_have_text(offline_expected,use_inner_text=True)
 await probe.locator('.document-tags-trigger').click()
 await expect(probe.get_by_role('textbox',name='筆記標籤',exact=True)).to_be_visible()
 await probe.wait_for_timeout(450)
 await probe.screenshot(path=str(EV/(label+'-normal.png')))
 if label=='tags-phone':await audit_current(probe,label)
 await capture_enlarged(probe,label)
 await probe.close()
probe=await context.new_page();await probe.set_viewport_size({'width':1440,'height':1000})
await probe.goto(note1_url,wait_until='domcontentloaded')
await expect(probe.get_by_role('textbox',name='筆記內容',exact=True)).to_have_text(offline_expected,use_inner_text=True)
await audit_current(probe,'desktop-reader')
await probe.get_by_role('button',name='所有筆記',exact=True).click()
deep_query='An ordinary interruption may reveal a confusing rule'
await probe.get_by_role('textbox',name='搜尋筆記',exact=True).fill(deep_query)
await expect(probe.locator('.note-open').first).to_contain_text(deep_query)
await probe.locator('.note-open[data-note-id="'+sunday+'"]').click()
await expect(probe.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(by_id[sunday]['title'])
await expect(probe.get_by_role('textbox',name='搜尋筆記',exact=True)).to_have_value(deep_query)
await expect(probe.locator('.note-open[data-note-id="'+sunday+'"]')).to_be_visible()
await probe.wait_for_timeout(450)
await probe.screenshot(path=str(EV/'search-deep-final-normal.png'))
await audit_current(probe,'desktop-search')
await capture_enlarged(probe,'search-deep-final')
await probe.close()
(EV/'audit-summary.json').write_text(json.dumps(audit_results,ensure_ascii=False,indent=2))
