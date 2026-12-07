def export_complete(page,port,label,out):
 page.set_viewport_size({'width':1440,'height':960})
 page.goto(f'http://127.0.0.1:{port}/#/settings/data');page.reload();page.locator('.backup-bundles').wait_for()
 before=page.locator('.backup-bundles-list article').all_inner_texts()
 with page.expect_response(lambda r:r.request.method=='POST' and r.url.endswith('/v1/backups')) as creation:
  page.get_by_role('button',name='Create backup',exact=True).click()
 created=creation.value.json();backup_id=created['id'];history=[]
 for attempt in range(80):
  with page.expect_response(lambda r:r.request.method=='GET' and r.url.endswith('/v1/backups')) as listing_response:
   page.get_by_role('button',name='Refresh backups',exact=True).click()
  backups=listing_response.value.json()['backups'];matches=[(i,b) for i,b in enumerate(backups) if b['id']==backup_id]
  history.append({'attempt':attempt,'items':[{'id':b['id'],'status':b['status']} for b in backups]})
  if matches and matches[0][1]['status']=='ready':break
  page.wait_for_timeout(250)
 assert matches and matches[0][1]['status']=='ready',history
 index=matches[0][0];assert index<20
 article=page.locator('.backup-bundles-list article').nth(index);button=article.get_by_role('button',name='Download',exact=True);button.wait_for()
 with page.expect_download() as download:button.click()
 path=out/'native-exports'/(label+'.atlas');path.parent.mkdir(parents=True,exist_ok=True);download.value.save_as(path)
 decoded=native_codec['decode'](path);assert decoded['header']['id']==backup_id
 details={'path':str(path),'bytes':path.stat().st_size,'createdBackupId':backup_id,'nativeHeaderId':decoded['header']['id'],'creationReusedExisting':created.get('reused',False),'beforeArticles':before,'selectedArticleIndex':index,'selectedArticle':article.inner_text(),'nativeRecordCount':len(decoded['records'])-1,'refreshes':history,'scripts':page.locator('script[src]').evaluate_all('(els)=>els.map(e=>e.getAttribute("src"))')}
 write_json(out/'raw'/(label+'-export-ui.json'),details);print('NATIVE_EXPORT',details,flush=True);return path
