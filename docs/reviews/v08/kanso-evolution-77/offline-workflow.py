# Prepare Offline download through Settings before running this file.
profile_path=str(ART/'profile-candidate')
def owned_browser_pids(profile):
 result=[]
 for d in Path('/proc').glob('[0-9]*'):
  try:
   cmd=(d/'cmdline').read_bytes().replace(b'\0',b' ').decode(errors='replace')
   if '--user-data-dir='+profile in cmd and 'chrome' in cmd:result.append(int(d.name))
  except (FileNotFoundError,PermissionError,ProcessLookupError):pass
 return result
lifecycle=[]
await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(by_id[sunday]['title'])
await expect(page.get_by_role('textbox',name='筆記內容',exact=True)).to_have_text(revised_ui,use_inner_text=True)
await expect(page.locator('.save-status')).to_have_attribute('data-state','saved')
await page.get_by_role('button',name='設定',exact=True).click()
async with page.expect_download() as dl:
 await page.get_by_role('button',name='匯出工作空間',exact=True).click()
await (await dl.value).save_as(str(EV/'native-before-offline.zip'))
await page.keyboard.press('Escape')
browser=context.browser
before=owned_browser_pids(profile_path)
await context.close()
after=owned_browser_pids(profile_path)
lifecycle.append({'stage':'close-online-whole-browser','before_pids':before,'after_pids':after,'connected':browser.is_connected(),'at':time.time()})
assert before and not after and not browser.is_connected()
context=await pw.chromium.launch_persistent_context(profile_path,executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':390,'height':844},accept_downloads=True,offline=True,args=['--no-sandbox'])
page=context.pages[0]
lifecycle.append({'stage':'before-first-navigation','offline_configured':True,'at':time.time()})
note1_url='http://127.0.0.1:22977/?note='+sunday
await page.goto(note1_url,wait_until='domcontentloaded')
await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(by_id[sunday]['title'])
editor=page.get_by_role('textbox',name='筆記內容',exact=True)
await expect(editor).to_have_text(revised_ui,use_inner_text=True)
assert await editor.inner_text()==revised_ui
await expect(page.locator('.save-status')).to_have_attribute('data-local-state','saved')
lifecycle.append({'stage':'first-navigation-offline','online':await page.evaluate('navigator.onLine'),'full_body_equal':True,'save_label':await page.locator('.save-status-trigger').get_attribute('aria-label'),'at':time.time()})
await page.screenshot(path=str(EV/'offline-first-navigation.png'))
await page.evaluate("""()=>{window.e77OfflineSaveEvents=[];const el=document.querySelector('.save-status');const read=()=>window.e77OfflineSaveEvents.push({at:performance.now(),state:el.dataset.state,local:el.dataset.localState,sync:el.dataset.syncState,label:el.querySelector('button')?.getAttribute('aria-label')});new MutationObserver(read).observe(el,{attributes:true,childList:true,subtree:true});read()}""")
offline_append=authored['offline_append']
await editor.click()
await page.keyboard.press('Control+End')
await page.keyboard.press('Enter')
await page.keyboard.insert_text(offline_append)
offline_expected=revised_ui+'\n\n'+offline_append
await expect(editor).to_have_text(offline_expected,use_inner_text=True)
assert await editor.inner_text()==offline_expected
await page.wait_for_function("window.e77OfflineSaveEvents.some(e=>e.local==='saving') && document.querySelector('.save-status').dataset.localState==='saved'")
events=await page.evaluate('window.e77OfflineSaveEvents')
(EV/'offline-actual-save-events.json').write_text(json.dumps(events,ensure_ascii=False,indent=2))
(EV/'offline-expected-complete.txt').write_text(offline_expected)
(EV/'offline-actual-complete.txt').write_text(await editor.inner_text())
await page.screenshot(path=str(EV/'offline-edited-locally-saved.png'))
lifecycle.append({'stage':'offline-edit-local-write-complete','save_label':await page.locator('.save-status-trigger').get_attribute('aria-label'),'local_state':await page.locator('.save-status').get_attribute('data-local-state'),'observed_saving_then_saved':True,'full_body_equal':True,'at':time.time()})
browser=context.browser
before=owned_browser_pids(profile_path)
await context.close()
after=owned_browser_pids(profile_path)
lifecycle.append({'stage':'close-offline-whole-browser','before_pids':before,'after_pids':after,'connected':browser.is_connected(),'at':time.time()})
assert before and not after and not browser.is_connected()
context=await pw.chromium.launch_persistent_context(profile_path,executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':390,'height':844},accept_downloads=True,offline=True,args=['--no-sandbox'])
page=context.pages[0]
await page.goto(note1_url,wait_until='domcontentloaded')
await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(by_id[sunday]['title'])
editor=page.get_by_role('textbox',name='筆記內容',exact=True)
await expect(editor).to_have_text(offline_expected,use_inner_text=True)
assert await editor.inner_text()==offline_expected
await expect(page.locator('.save-status')).to_have_attribute('data-local-state','saved')
lifecycle.append({'stage':'offline-reopen-after-whole-browser-close','online':await page.evaluate('navigator.onLine'),'full_body_equal':True,'save_label':await page.locator('.save-status-trigger').get_attribute('aria-label'),'at':time.time()})
await page.screenshot(path=str(EV/'offline-reopened-complete.png'))
(EV/'offline-browser-lifecycle.json').write_text(json.dumps(lifecycle,ensure_ascii=False,indent=2))
print(json.dumps({'offline_first_navigation':True,'offline_edit_exact':True,'offline_reopen_exact':True,'whole_browser_closures':2,'save_events':len(events),'save_labels':list(dict.fromkeys(e['label'] for e in events))},ensure_ascii=False))
