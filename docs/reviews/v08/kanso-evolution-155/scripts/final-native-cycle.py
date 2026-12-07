def native_import(profile,port,archive):
 browser(profile)
 page.goto('http://127.0.0.1:'+str(port)+'/',wait_until='domcontentloaded')
 page.wait_for_timeout(350)
 page.get_by_role('button',name='設定',exact=True).click()
 page.get_by_role('button',name='匯入檔案',exact=True).click()
 page.locator('input[type=file]').set_input_files(str(archive))
 page.wait_for_selector('.bn-editor');page.wait_for_timeout(500);page.keyboard.press('Escape')
 emit({'native_import':str(archive),'profile':profile,'port':port,'title':page.locator('.document-title').input_value()})
def native_export(name):
 page.get_by_role('button',name='設定',exact=True).click()
 with page.expect_download() as dl:page.get_by_role('button',name='匯出工作空間',exact=True).click()
 dl.value.save_as(str(EV/name));page.keyboard.press('Escape')
 emit({'native_export':str(EV/name),'bytes':(EV/name).stat().st_size})
def native_edit(label,old,new,undo_redo=False):
 target=page.locator('.bn-block-outer[data-id="bcda173e-8610-47ea-a063-059e299df0d0"] .bn-inline-content')
 target.click()
 selected=target.evaluate('(e,needle)=>{const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const i=n.textContent.indexOf(needle);if(i>=0){const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+needle.length);const s=getSelection();s.removeAllRanges();s.addRange(r);return s.toString();}}return null}',old)
 assert selected==old
 before=page.locator('.bn-editor').inner_text();page.keyboard.insert_text(new);page.wait_for_timeout(100)
 after=page.locator('.bn-editor').inner_text();assert after==before.replace(old,new,1)
 record={'original':old,'replacement':new,'before':before,'after':after,'navigatorOnline':page.evaluate('navigator.onLine')}
 if undo_redo:
  page.keyboard.press('Control+z');page.wait_for_timeout(100);record['undo']=page.locator('.bn-editor').inner_text();assert record['undo']==before
  page.keyboard.press('Control+Shift+z');page.wait_for_timeout(100);record['redo']=page.locator('.bn-editor').inner_text();assert record['redo']==after
 page.keyboard.press('Control+s');page.wait_for_timeout(700);snap(label+'-saved')
 page.reload(wait_until='domcontentloaded');page.wait_for_selector('.bn-editor');page.wait_for_timeout(300)
 record['reloaded']=page.locator('.bn-editor').inner_text();assert record['reloaded']==after
 save(label,record);emit({'edit_save_reload':label,'undo_redo':undo_redo,'characters':len(after),'navigatorOnline':record['navigatorOnline']})
def native_pack(label):
 page.get_by_role('button',name='設定',exact=True).click();page.get_by_role('button',name='離線下載',exact=True).click()
 page.locator('.offline-manager select').first.select_option('workspace');page.locator('.offline-manager').get_by_role('button',name='下載',exact=True).click()
 page.wait_for_function('document.querySelector(".offline-pack")?.textContent.includes("已下載")',timeout=45000)
 save(label,{'text':page.locator('.offline-pack').inner_text(),'entry':page.locator('script[type=module]').get_attribute('src'),'serviceWorker':page.evaluate('navigator.serviceWorker.controller?.scriptURL')})
 snap(label);page.keyboard.press('Escape');emit({'offline_pack_complete':label})
