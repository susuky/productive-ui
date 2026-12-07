import json
job_id=(E/'authored-job-id.txt').read_text()
for mode in ['root','descendants']:
 page.set_viewport_size({'width':320,'height':480});page.goto('http://127.0.0.1:24440/studies/frame-studio/#job='+job_id,wait_until='networkidle');page.reload(wait_until='networkidle');page.wait_for_selector('#material-options');page.evaluate('window.scrollTo(0,0)')
 page.add_script_tag(content=enlarge_source)
 result={'mode':mode,'initial':page.evaluate('opts=>enlargeText(opts)',{'factor':2,'includeRoot':mode=='root'})}
 page.screenshot(path=str(E/('final-enlarged-'+mode+'-entry.jpg')),quality=88,animations='disabled')
 result['initial_audit']=audit_page(page)
 result['initial_controls']={s:measure(page,s) for s in ['#title','.identity summary','#photo-preview','#width','#height','#material-options','#quote-download','#save-job']}
 # Inspect the changed material and return to the accepted quote.
 page.locator('[data-material="wood:standard"]').click()
 result['post_choice']=page.evaluate("()=>observeEnlargedText('after-material-choice')")
 assert page.locator('#total').inner_text()=='1,569'
 result['fresh_choice_measurement']=page.evaluate('opts=>enlargeText(opts)',{'factor':2,'includeRoot':mode=='root'})
 page.locator('[data-material="aluminum:low"]').click()
 result['post_restore_choice']=page.evaluate("()=>observeEnlargedText('after-restoring-material')")
 result['fresh_restored_measurement']=page.evaluate('opts=>enlargeText(opts)',{'factor':2,'includeRoot':mode=='root'})
 page.locator('#save-job').click();wait_saved()
 result['post_save']=page.evaluate("()=>observeEnlargedText('after-save')")
 result['save_succeeded']=page.locator('#total').inner_text()=='1,664'
 page.locator('#width').scroll_into_view_if_needed();page.locator('#width').click()
 result['width_reached']=measure(page,'#width');result['save_reached']=measure(page,'#save-job')
 page.screenshot(path=str(E/('final-enlarged-'+mode+'-pricing.jpg')),quality=88,animations='disabled')
 # Return to the list using the visible phone navigation, then operate the data menu.
 page.locator('#back-list').click()
 result['post_navigation']=page.evaluate("()=>observeEnlargedText('returned-to-list')")
 page.evaluate('()=>restoreText()')
 result['list_measurement']=page.evaluate('opts=>enlargeText(opts)',{'factor':2,'includeRoot':mode=='root'})
 page.locator('#data-open').click()
 result['menu_observation']=page.evaluate("()=>observeEnlargedText('data-menu-open')")
 result['menu_audit']=audit_page(page,'#data-dialog')
 page.locator('#export-workspace').scroll_into_view_if_needed()
 result['export_reached']=measure(page,'#export-workspace')
 with page.expect_download() as ev:page.locator('#export-workspace').click()
 ev.value.save_as(str(E/('final-enlarged-'+mode+'-export.json')))
 result['export_succeeded']=len(json.loads((E/('final-enlarged-'+mode+'-export.json')).read_text())['records'])==7
 page.screenshot(path=str(E/('final-enlarged-'+mode+'-menu.jpg')),quality=88,animations='disabled')
 page.get_by_role('button',name='關閉資料與設定').click()
 result['post_menu_close']=page.evaluate("()=>observeEnlargedText('data-menu-closed')")
 page.evaluate('()=>restoreText()')
 (E/('final-enlarged-'+mode+'.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
 print('FINAL_TEXT',mode,'initial_findings',result['initial_audit']['findings'],'menu_findings',result['menu_audit']['findings'],'save',result['save_succeeded'],'export',result['export_succeeded'])
page.set_viewport_size({'width':1440,'height':1000});page.goto('http://127.0.0.1:24440/studies/frame-studio/#job='+job_id,wait_until='networkidle')
