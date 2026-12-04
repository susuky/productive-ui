exec((__import__('pathlib').Path(__file__).parent/'capture.py').read_text().split('measurements=[]')[0])
audit=Path('/home/nvidia/ping/productive-ui/skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export function','function')
result=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 for width,height in [(1440,960),(390,640)]:
  ctx=browser.new_context(viewport={'width':width,'height':height},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
  page=ctx.new_page();page.clock.set_fixed_time(FIX['at']);page.goto(BASE)
  page.get_by_label('帳號',exact=True).fill(FIX['name']);page.get_by_label('密碼',exact=True).fill(SECRET);page.get_by_role('button',name='登入',exact=True).click()
  expect(page.locator('[data-overview-metric=sleep] strong')).not_to_have_text('—',timeout=45000)
  for name,route in [r for r in ROUTES[:4] if not os.environ.get('ATLAS_AUDIT_PAGES') or r[0] in os.environ['ATLAS_AUDIT_PAGES'].split(',')]:
   page.goto(BASE+'/#'+route);expect(page.locator('.main-content')).to_be_visible();page.wait_for_timeout(350)
   record={'viewport':[width,height],'page':name,'audit':page.evaluate('()=>{'+audit+';return auditInterface({root:".main-content",minTextPx:12,targetPx:24})}')}
   if name=='sleep':record['segments']=page.locator('.sleep-stage-plot').first.locator('[data-sleep-stage]').evaluate_all('els=>els.map(x=>({stage:x.dataset.sleepStage,start:x.dataset.start,end:x.dataset.end}))')
   if name=='training':
    record['paint']=page.locator('.routine-block').first.locator('tbody[data-next-set=true] input[name=weight], tbody[data-next-set=true] .set-complete-label, tbody[data-next-set=true] .set-badge').evaluate_all('els=>els.map(el=>({text:el.value||el.textContent,selector:el.className,foreground:getComputedStyle(el).color,fill:getComputedStyle(el).webkitTextFillColor,background:[el,el.parentElement,el.parentElement.parentElement].map(x=>getComputedStyle(x).backgroundColor),rect:el.getBoundingClientRect().toJSON()}))')
    page.screenshot(path=str(OUT/f'paint-training-{width}.png'))
   result.append(record)
  ctx.close()
 browser.close()
if os.environ.get('ATLAS_AUDIT_PAGES'):
 old=json.loads((OUT/'audit-and-paint.json').read_text());result=[x for x in old if x['page'] not in os.environ['ATLAS_AUDIT_PAGES'].split(',')]+result
(OUT/'audit-and-paint.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps([{'viewport':r['viewport'],'page':r['page'],'findings':len(r['audit']['findings'])} for r in result]))
