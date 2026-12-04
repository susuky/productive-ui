exec((__import__('pathlib').Path(__file__).parent/'capture.py').read_text().split('measurements=[]')[0])
CSS=r"""
.workout-editor{max-inline-size:64rem}
.routine-block .routine-table-wrap .routine-set-table,
.routine-block .routine-table-wrap .routine-set-table tbody{display:block}
.routine-block .routine-set-table thead{display:none!important}
.routine-block .routine-table-wrap .routine-set-table tbody:not([hidden]){padding:1rem;margin-block:.75rem;border:1px solid var(--line);border-radius:1rem;background:var(--surface)}
.routine-block .routine-table-wrap .routine-set-table tr.training-pending-row{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:.75rem!important;border:0!important;padding:0!important}
.routine-block .routine-table-wrap .routine-set-table .set-number{grid-column:1 / 3!important;grid-row:2!important;inline-size:auto}
.routine-block .routine-table-wrap .routine-set-table .metric-cell:nth-of-type(3){grid-column:1!important;grid-row:1!important}
.routine-block .routine-table-wrap .routine-set-table .metric-cell:nth-of-type(4){grid-column:2!important;grid-row:1!important}
.routine-block .routine-table-wrap .routine-set-table .set-effort-cell{grid-column:3!important;grid-row:1!important}
.routine-block .routine-table-wrap .routine-set-table .row-options{grid-column:3!important;grid-row:2!important;inline-size:auto}
.routine-block .routine-set-table .previous-cell{display:none}
.routine-block .routine-table-wrap .routine-set-table .metric-label.mobile-label,.routine-block .inline-set-label{display:block!important;font-size:.75rem;margin-block-end:.5rem;color:var(--muted)}
.routine-block .routine-set-table input,.routine-block .routine-set-table select{font-size:1.7rem!important;block-size:4rem!important;min-block-size:4rem!important;text-align:center}
.routine-block .set-record-control,.routine-block .set-record-control>button{inline-size:100%;block-size:3rem}
.routine-block .set-record-control>button{flex-direction:row!important;gap:.75rem}
.routine-block .set-complete-label{font-size:.9rem;margin:0}
.routine-block .set-row-controls .btn{inline-size:100%;block-size:3rem}
.routine-block .set-block-tools{display:none}
@media(min-width:900px){
.workout-exercises{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem}
.workout-exercises>.training-exercise-block{min-inline-size:0}
.routine-block .set-block-heading{align-items:flex-start}
.routine-block .exercise-thumbnail{display:none}
.routine-block .block-context{font-size:.75rem}
}
"""
(OUT/'composition-b.css').write_text(CSS)
result=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 for width,height in [(390,640),(320,568),(1440,960)]:
  ctx=browser.new_context(viewport={'width':width,'height':height},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block',is_mobile=width<600,has_touch=width<600)
  page=ctx.new_page();page.clock.set_fixed_time(FIX['at']);page.goto(BASE)
  page.get_by_label('帳號',exact=True).fill(FIX['name']);page.get_by_label('密碼',exact=True).fill(SECRET);page.get_by_role('button',name='登入',exact=True).click()
  expect(page.locator('[data-overview-metric=sleep] strong')).not_to_have_text('—',timeout=45000)
  page.goto(BASE+'/#/train?session='+FIX['activeId']);expect(page.locator('.routine-block').first).to_be_visible()
  page.add_style_tag(content=CSS);page.evaluate('window.scrollTo(0,0)')
  page.screenshot(path=str(OUT/f'composition-b-training-{width}x{height}.png'))
  result.append({'viewport':[width,height],'pendingRows':page.locator('.training-pending-row[data-record-status=planned]').evaluate_all('els=>els.filter(e=>e.getBoundingClientRect().height).map(e=>({top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom}))'),'overflow':page.evaluate('document.documentElement.scrollWidth-innerWidth')})
  ctx.close()
 browser.close()
(OUT/'composition-b-observations.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result))
