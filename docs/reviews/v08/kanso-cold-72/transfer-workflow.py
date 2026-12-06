import zipfile
native=json.loads(zipfile.ZipFile(EV/'final-source-export.zip').read('workspace.json'))
(EV/'final-source-workspace.json').write_text(json.dumps(native,ensure_ascii=False,indent=2))
transfer_profile=str(ART/'profile-integrated-transfer')
transfer_log=[]
browser=context.browser
before=owned_browser_pids(profile_path)
await context.close()
transfer_log.append({'stage':'source_browser_closed','before_pids':before,'after_pids':owned_browser_pids(profile_path),'connected':browser.is_connected()})
assert not owned_browser_pids(profile_path) and not browser.is_connected()
context=await pw.chromium.launch_persistent_context(transfer_profile,executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':1440,'height':1000},accept_downloads=True,args=['--no-sandbox'])
page=context.pages[0]
await page.goto('http://127.0.0.1:22774/',wait_until='networkidle')
await page.get_by_role('button',name='寫下第一篇筆記',exact=True).wait_for(state='visible')
await page.screenshot(path=str(EV/'22-transfer-empty.png'))
await page.get_by_role('button',name='設定',exact=True).click()
await page.get_by_role('button',name='匯入檔案',exact=True).wait_for(state='visible')
async with page.expect_file_chooser() as fc:
 await page.get_by_role('button',name='匯入檔案',exact=True).click()
await (await fc.value).set_files(str(EV/'final-source-export.zip'))
await page.get_by_role('textbox',name='筆記內容',exact=True).wait_for(state='visible')
await page.wait_for_timeout(1500)
await page.screenshot(path=str(EV/'23-transfer-imported.png'))
reopen_url=page.url
browser=context.browser
before=owned_browser_pids(transfer_profile)
await context.close()
after=owned_browser_pids(transfer_profile)
transfer_log.append({'stage':'transfer_browser_closed_after_native_import','before_pids':before,'after_pids':after,'connected':browser.is_connected()})
assert not after and not browser.is_connected()
context=await pw.chromium.launch_persistent_context(transfer_profile,executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':1440,'height':1000},accept_downloads=True,args=['--no-sandbox'])
page=context.pages[0]
await page.goto(reopen_url,wait_until='networkidle')
await page.get_by_role('textbox',name='筆記內容',exact=True).wait_for(state='visible')
await page.wait_for_timeout(1200)
await page.screenshot(path=str(EV/'24-transfer-reopened.png'))
await page.get_by_role('button',name='設定',exact=True).click()
async with page.expect_download() as dl:
 await page.get_by_role('button',name='匯出工作空間',exact=True).click()
await (await dl.value).save_as(str(EV/'transfer-reopened-export.zip'))
await page.keyboard.press('Escape')
def inline_text(value):
 if isinstance(value,str):return value
 if isinstance(value,list):return ''.join(inline_text(v) for v in value)
 if isinstance(value,dict):return value.get('text','') if 'text' in value else inline_text(value.get('content',[]))
 return ''
def blocks_text(value):
 return '\n\n'.join(inline_text(b.get('content',[])) for b in value.get('blocks',[]))
ui_checks=[]
for note in native['notes']:
 await page.get_by_role('button',name='所有筆記',exact=True).click()
 await page.get_by_role('button').filter(has_text=note['title']).last.click()
 await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(note['title'])
 await page.wait_for_timeout(650)
 actual=await page.get_by_role('textbox',name='筆記內容',exact=True).inner_text()
 expected=blocks_text(note['content'])
 (EV/('transfer-'+note['id']+'-actual.txt')).write_text(actual)
 (EV/('transfer-'+note['id']+'-expected.txt')).write_text(expected)
 ui_checks.append({'id':note['id'],'full_title_equal':True,'full_body_equal':actual==expected,'expected_chars':len(expected),'actual_chars':len(actual),'tags':await page.locator('button.document-tags-trigger').get_attribute('aria-label'),'notebook_trail':await page.locator('summary.trail-current').inner_text()})
 assert actual==expected
await page.get_by_role('button',name='所有筆記',exact=True).click()
await page.get_by_role('button').filter(has_text=source_doc['notes'][0]['title']).last.click()
await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(source_doc['notes'][0]['title'])
await page.get_by_role('textbox',name='筆記內容',exact=True).get_by_role('link',name='資料頁',exact=True).click()
await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(source_doc['notes'][1]['title'])
transfer_log.append({'stage':'native_inline_link_followed_after_reopen','url':page.url,'target_title':await page.get_by_role('textbox',name='筆記標題',exact=True).input_value()})
await page.screenshot(path=str(EV/'25-transfer-link-followed.png'))
(EV/'transfer-browser-lifecycle.json').write_text(json.dumps(transfer_log,ensure_ascii=False,indent=2))
(EV/'transfer-ui-full-comparison.json').write_text(json.dumps(ui_checks,ensure_ascii=False,indent=2))
print(json.dumps({'lifecycle':transfer_log,'full_ui_checks':ui_checks},ensure_ascii=False))
