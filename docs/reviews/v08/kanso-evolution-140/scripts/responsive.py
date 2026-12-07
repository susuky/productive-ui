if page.locator('.document-menu[open]').count():page.locator('summary[aria-label="筆記操作"]').click()
page.keyboard.press('Escape')
reset_text()
def select_note(note_id):
 page.keyboard.press('Control+k')
 page.locator('.command-search input').fill(native_by_id[note_id]['title'])
 page.locator('.command-row[data-result-kind="note"]').first.wait_for()
 page.locator('.command-row[data-result-kind="note"]').first.click()
 page.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
 page.wait_for_timeout(350)
 assert page.get_by_role('textbox',name='筆記標題',exact=True).input_value()==native_by_id[note_id]['title']
select_note(main_id)
page.set_viewport_size({'width':1440,'height':960})
if page.get_by_role('button',name='展開筆記清單',exact=True).is_visible():page.get_by_role('button',name='展開筆記清單',exact=True).click()
assert note_text()==expected_main
responsive=[]
for label,viewport in [('desktop',{'width':1440,'height':960}),('phone',{'width':390,'height':844}),('narrow',{'width':320,'height':568}),('short',{'width':390,'height':480})]:
 reset_text()
 page.set_viewport_size(viewport)
 title=page.get_by_role('textbox',name='筆記標題',exact=True)
 title.focus()
 page.locator('.note-primary .note-workspace').evaluate('(e)=>e.scrollTo(0,0)')
 page.evaluate('document.activeElement?.blur()')
 page.mouse.move(3,110)
 page.wait_for_timeout(400)
 normal=geometry()
 snap('20-'+label+'-normal')
 scale_text('21-'+label+'-editor-200')
 page.locator('.note-primary .note-workspace').evaluate('(e)=>e.scrollTo(0,0)')
 page.wait_for_timeout(200)
 enlarged=geometry()
 snap('21-'+label+'-editor-200')
 rows=page.locator('.notes-pane .note-row').evaluate_all('(es)=>es.filter(e=>e.getClientRects().length).map(e=>({title:e.querySelector(".note-row-title").getBoundingClientRect().toJSON(),meta:e.querySelector(".note-row-meta")?.getBoundingClientRect().toJSON(),row:e.getBoundingClientRect().toJSON()}))')
 page.locator('summary[aria-label="筆記操作"]').click()
 scale_text('22-'+label+'-menu-200')
 menu=page.locator('.document-menu > .popover-menu')
 actions=menu.locator(':scope > button,:scope > a,:scope > details > summary')
 checks=[]
 for i in range(actions.count()):
  action=actions.nth(i)
  if not action.is_visible():continue
  action.scroll_into_view_if_needed()
  checks.append(action.evaluate('(e)=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {text:e.innerText,rect:r.toJSON(),hit:e===hit||e.contains(hit)};}'))
 menu.evaluate('(e)=>e.scrollTop=e.scrollHeight')
 page.wait_for_timeout(150)
 snap('22-'+label+'-menu-bottom-200')
 bounds=menu.bounding_box()
 dock=page.locator('.mobile-dock').bounding_box() if page.locator('.mobile-dock').count() else None
 responsive.append({'label':label,'normal':normal,'enlarged':enlarged,'listTextBounds':rows,'menu':bounds,'dock':dock,'actions':checks})
 assert enlarged['documentWidth']==viewport['width']
 assert all(x['hit'] for x in checks)
 if dock:assert bounds['y']+bounds['height']<=dock['y']
 page.locator('summary[aria-label="筆記操作"]').click()
 (EV/'responsive-affected-flow.json').write_text(json.dumps(responsive,ensure_ascii=False,indent=2))
 emit({'viewport':label,'bodyYnormal':normal['body']['y'],'bodyY200':enlarged['body']['y'],'menuActions':len(checks),'allHitTargets':all(x['hit'] for x in checks)})
