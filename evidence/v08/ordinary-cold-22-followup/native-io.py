async def native_import(product,page,path,name):
 if product=='A':
  await page.locator('summary[aria-label="筆記與資料選單"]').click()
  async with page.expect_file_chooser() as fc:
   await page.locator('#importNotes').click()
 elif product=='P':
  await page.locator('#data-menu-button').click()
  async with page.expect_file_chooser() as fc:
   await page.get_by_text('匯入課程資料',exact=True).click()
 else:
  await page.locator('#menu-button').click()
  async with page.expect_file_chooser() as fc:
   await page.locator('#import-button').click()
 chooser=await fc.value
 await chooser.set_files(str(path))
 await page.wait_for_timeout(650)
 await capture(page,name+'-import-confirm')
 if product=='P':
  await page.locator('#submit-form').click()
 elif product=='G':
  await page.get_by_role('button',name='匯入這份備份',exact=True).click()
 await page.wait_for_timeout(650)
 await capture(page,name+'-imported')
 emit('native-import',{'product':product,'page':name,'file':str(path),'url':page.url})
async def native_export(product,page,path,name):
 if product=='A':
  if not await page.locator('#exportNotes').is_visible():
   await page.locator('summary[aria-label="筆記與資料選單"]').click()
  target=page.locator('#exportNotes')
 elif product=='P':
  await page.locator('#data-menu-button').click()
  target=page.get_by_text('下載資料備份',exact=True)
 else:
  await page.locator('#menu-button').click()
  target=page.locator('#export-button')
 async with page.expect_download() as dl:
  await target.click()
 download=await dl.value
 await download.save_as(str(path))
 emit('download',{'product':product,'page':name,'suggested':download.suggested_filename,'path':str(path),'bytes':path.stat().st_size})
 return path
