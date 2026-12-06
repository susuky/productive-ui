await page.keyboard.press('Escape')
await page.get_by_text(source_doc['notes'][0]['title'],exact=True).first.click()
await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(source_doc['notes'][0]['title'])
await page.wait_for_timeout(500)
assert await page.get_by_role('textbox',name='筆記內容',exact=True).inner_text()==revised_ui
import time
profile_path=str(ART/'profile-integrated-source')
def owned_browser_pids(profile):
 out=[]
 for d in Path('/proc').glob('[0-9]*'):
  try:
   cmd=(d/'cmdline').read_bytes().replace(b'\0',b' ').decode(errors='replace')
   if '--user-data-dir='+profile in cmd and 'chrome' in cmd:out.append(int(d.name))
  except (FileNotFoundError,PermissionError,ProcessLookupError):pass
 return out
lifecycle=[]
browser=context.browser
before=owned_browser_pids(profile_path)
await context.close()
after=owned_browser_pids(profile_path)
lifecycle.append({'stage':'close_online_whole_browser','before_pids':before,'after_pids':after,'connected':browser.is_connected(),'time':time.time()})
assert not after and not browser.is_connected()
context=await pw.chromium.launch_persistent_context(profile_path,executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':390,'height':844},accept_downloads=True,offline=True,args=['--no-sandbox'])
page=context.pages[0]
await page.goto(note1_url,wait_until='domcontentloaded')
await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(source_doc['notes'][0]['title'])
await page.wait_for_timeout(900)
editor=page.get_by_role('textbox',name='筆記內容',exact=True)
assert await editor.inner_text()==revised_ui
lifecycle.append({'stage':'first_navigation_offline','online':await page.evaluate('navigator.onLine'),'body_complete':True,'url':page.url,'time':time.time()})
await page.screenshot(path=str(EV/'19-offline-first-navigation.png'))
offline_add='通勤補記：回顧會先比較十位參與者的第一個動作，讓下次標籤修改有明確依據。'
(EV/'offline-authored-original.txt').write_text(offline_add)
await editor.click()
await page.keyboard.press('Control+End')
await page.keyboard.press('Enter')
await page.keyboard.insert_text(offline_add)
await page.wait_for_timeout(1000)
offline_expected=revised_ui+'\n\n'+offline_add
offline_actual=await editor.inner_text()
(EV/'sunday-offline-expected.txt').write_text(offline_expected)
(EV/'sunday-offline-actual.txt').write_text(offline_actual)
assert offline_actual==offline_expected
await page.screenshot(path=str(EV/'20-offline-edited-saved.png'))
print({'offline_saved_status':await page.locator('button.save-status-trigger').get_attribute('aria-label')})
browser=context.browser
before=owned_browser_pids(profile_path)
await context.close()
after=owned_browser_pids(profile_path)
lifecycle.append({'stage':'close_offline_whole_browser','before_pids':before,'after_pids':after,'connected':browser.is_connected(),'time':time.time()})
assert not after and not browser.is_connected()
context=await pw.chromium.launch_persistent_context(profile_path,executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':1440,'height':1000},accept_downloads=True,offline=True,args=['--no-sandbox'])
page=context.pages[0]
await page.goto(note1_url,wait_until='domcontentloaded')
await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(source_doc['notes'][0]['title'])
await page.wait_for_timeout(1000)
editor=page.get_by_role('textbox',name='筆記內容',exact=True)
assert await editor.inner_text()==offline_expected
lifecycle.append({'stage':'offline_reopen_after_whole_browser_close','online':await page.evaluate('navigator.onLine'),'entire_body_equal':True,'time':time.time()})
await page.screenshot(path=str(EV/'21-offline-reopened.png'))
await context.set_offline(False)
await page.wait_for_timeout(1500)
await page.get_by_role('button',name='已儲存',exact=True).wait_for(state='visible')
await page.get_by_role('button',name='設定',exact=True).click()
await page.get_by_role('button',name='匯出工作空間',exact=True).wait_for(state='visible')
async with page.expect_download() as dl:
 await page.get_by_role('button',name='匯出工作空間',exact=True).click()
await (await dl.value).save_as(str(EV/'final-source-export.zip'))
lifecycle.append({'stage':'online_final_native_export','file':'final-source-export.zip','time':time.time()})
(EV/'browser-offline-lifecycle.json').write_text(json.dumps(lifecycle,ensure_ascii=False,indent=2))
print(json.dumps(lifecycle,ensure_ascii=False))
