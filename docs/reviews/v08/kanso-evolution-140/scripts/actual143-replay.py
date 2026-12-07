actual143_proof={'exactFrontendDist':str(actual143_dist),'runtimePid':runtime.pid,'runtimeWorkspace':str(ART/'runtime-fresh-import'),'profile':str(ART/'profile-actual143-replay'),'ports':port_state(),'viewport':{'width':390,'height':480},'startedAt':time.time(),'navigation':[]}
nav_buttons='.mobile-navigation .primary-nav.library-nav > button'
for factor in [1,2]:
 for index in range(5):
  if not page.locator('.mobile-navigation').is_visible():
   page.get_by_role('button',name='開啟導覽',exact=True).click()
  if factor==2:scale_text('actual143-navigation-200-'+str(index))
  else:reset_text()
  button=page.locator(nav_buttons).nth(index)
  button.scroll_into_view_if_needed()
  state=button.evaluate('(e)=>{const r=e.getBoundingClientRect();const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {text:e.innerText,label:e.getAttribute("aria-label"),rect:r.toJSON(),hit:e===hit||e.contains(hit),disabled:e.disabled,fontSize:getComputedStyle(e).fontSize,lineHeight:getComputedStyle(e).lineHeight};}')
  assert state['rect']['height']>=44 and state['hit'] and not state['disabled']
  if factor==2 and index==0:snap('actual143-02-navigation-200')
  button.click()
  page.locator('.mobile-navigation').wait_for(state='hidden')
  page.wait_for_timeout(200)
  state.update({'factor':factor,'afterClickUrl':page.url,'afterClickVisibleText':page.locator('body').inner_text()[:250],'navigationClosed':True})
  actual143_proof['navigation'].append(state)
  (EV/'actual143-affected-replay.json').write_text(json.dumps(actual143_proof,ensure_ascii=False,indent=2))
  emit({'actual143Navigation':state['text'],'factor':factor,'height':state['rect']['height'],'clickedAndClosed':True})
reset_text()
select_note(main_id)
assert note_text()==expected_offline
page.locator('.note-primary .note-workspace').evaluate('(e)=>e.scrollTo(0,0)')
page.evaluate('document.activeElement?.blur()')
actual143_proof['normalEditor']=geometry()
snap('actual143-03-editor-normal')
page.locator('summary[aria-label="筆記操作"]').click()
menu=page.locator('.document-menu > .popover-menu')
menu.evaluate('(e)=>e.scrollTop=e.scrollHeight')
actual143_proof['normalMenu']={'bounds':menu.bounding_box(),'dock':page.locator('.mobile-dock').bounding_box(),'last':menu.get_by_role('button',name='移至垃圾桶',exact=True).bounding_box()}
snap('actual143-04-menu-end-normal')
page.locator('summary[aria-label="筆記操作"]').click()
page.reload(wait_until='domcontentloaded')
page.get_by_role('button',name='搜尋工作區',exact=True).wait_for()
select_note(main_id)
scale_text('actual143-editor-remount-200')
page.locator('.note-primary .note-workspace').evaluate('(e)=>e.scrollTo(0,0)')
page.evaluate('document.activeElement?.blur()')
assert note_text()==expected_offline
actual143_proof['enlargedEditor']=geometry()
snap('actual143-05-editor-200')
page.locator('summary[aria-label="筆記操作"]').click()
scale_text('actual143-menu-remount-200')
menu=page.locator('.document-menu > .popover-menu')
actions=menu.locator(':scope > button,:scope > a,:scope > details > summary')
checks=[]
for index in range(actions.count()):
 action=actions.nth(index)
 if not action.is_visible():continue
 action.scroll_into_view_if_needed()
 state=action.evaluate('(e)=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {text:e.innerText,rect:r.toJSON(),hit:e===hit||e.contains(hit),disabled:!!e.disabled,pointerEvents:getComputedStyle(e).pointerEvents};}')
 assert state['hit'] and not state['disabled'] and state['pointerEvents']!='none'
 checks.append(state)
menu.evaluate('(e)=>e.scrollTop=e.scrollHeight')
actual143_proof['enlargedMenu']={'bounds':menu.bounding_box(),'dock':page.locator('.mobile-dock').bounding_box(),'commands':checks}
assert actual143_proof['enlargedMenu']['bounds']['y']+actual143_proof['enlargedMenu']['bounds']['height']<=actual143_proof['enlargedMenu']['dock']['y']
snap('actual143-06-menu-end-200')
page.locator('summary[aria-label="筆記操作"]').click()
reset_text()
select_note(child_id)
scale_text('actual143-nested-editor-remount-200')
page.locator('.note-primary .note-workspace').evaluate('(e)=>e.scrollTo(0,0)')
page.evaluate('document.activeElement?.blur()')
actual143_proof['nestedEditor']={'geometry':geometry(),'notebookText':page.locator('.mobile-current-notebook').inner_text(),'fullTitle':page.get_by_role('textbox',name='筆記標題',exact=True).input_value()}
assert actual143_proof['nestedEditor']['notebookText']=='現場原始記錄'
snap('actual143-07-nested-editor-200')
page.locator('.mobile-tabs-trigger').click()
scale_text('actual143-location-menu-remount-200')
actual143_proof['locationMenu']={'fullText':page.locator('.mobile-tabs-panel:popover-open').inner_text(),'bounds':page.locator('.mobile-tabs-panel:popover-open').bounding_box()}
snap('actual143-08-location-menu-200')
page.keyboard.press('Escape')
(EV/'actual143-affected-replay.json').write_text(json.dumps(actual143_proof,ensure_ascii=False,indent=2))
emit({'actual143ReplayComplete':True,'navigationClicked':len(actual143_proof['navigation']),'commandsHittable':len(checks),'body200':actual143_proof['enlargedEditor']['body']['y'],'menu':actual143_proof['enlargedMenu']['bounds'],'dock':actual143_proof['enlargedMenu']['dock'],'nestedNotebook':actual143_proof['nestedEditor']['notebookText']})
