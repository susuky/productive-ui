def export_complete(page,port,label,out):
 page.set_viewport_size({'width':1440,'height':960})
 page.goto(f'http://127.0.0.1:{port}/#/settings/data');page.reload();page.locator('.backup-bundles').wait_for()
 listing=page.locator('.backup-bundles-list article');before=listing.count();before_text=listing.all_inner_texts()
 page.get_by_role('button',name='Create backup',exact=True).click()
 for attempt in range(80):
  page.wait_for_timeout(250)
  if listing.count()>before and listing.first.get_by_role('button',name='Download',exact=True).count():break
  page.get_by_role('button',name='Refresh backups',exact=True).click()
 assert listing.count()>before,{'beforeCount':before,'afterCount':listing.count(),'text':listing.all_inner_texts()}
 first=listing.first;first.get_by_role('button',name='Download',exact=True).wait_for()
 with page.expect_download() as download:first.get_by_role('button',name='Download',exact=True).click()
 path=out/'native-exports'/(label+'.atlas');path.parent.mkdir(parents=True,exist_ok=True);download.value.save_as(path)
 details={'path':str(path),'bytes':path.stat().st_size,'suggestedFilename':download.value.suggested_filename,'articleCountBefore':before,'articleCountAfter':listing.count(),'beforeArticles':before_text,'selectedArticle':first.inner_text(),'scripts':page.locator('script[src]').evaluate_all('(els)=>els.map(e=>e.getAttribute("src"))')}
 write_json(out/'raw'/(label+'-export-ui.json'),details);print('NATIVE_EXPORT',details,flush=True);return path
