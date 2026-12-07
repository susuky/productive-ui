from pathlib import Path
import json,shutil,zipfile,tempfile
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
W=R/'.artifacts/release-integration-173/bookshop13-portable'
E=R/'evidence/v08/release-checks/integration-173/bookshop13-portable'
D=R/'docs/studies/plain-brief-bookshop'
W.mkdir(parents=True,exist_ok=True);E.mkdir(parents=True,exist_ok=True)
source=W/'source';source.mkdir(exist_ok=True)
for name in ('styles.css','refinement.css','catalog.js','display.woff2','FONT-LICENSE.txt','ASSETS.md'):
 shutil.copy2(D/'refinement-3'/name,source/name)
for name in ('index.html','app.js','sw.js','evolution.css','owner-config.js'):
 text=(D/'refinement-13'/name).read_text().replace('../refinement-3/','./')
 (source/name).write_text(text)
(source/'README.txt').write_text('頁邊 refinement13\n\n解壓縮後開啟 index.html 即可使用。預留簿保存本機資料；在「書目管理」匯出全部資料，再於另一台裝置匯入接續。所有原始書名、作者、備註、ID與預留關係都保留。\n\n程式與書封：Productive UI。字型授權：FONT-LICENSE.txt。\n')
packages=D/'packages';packages.mkdir(exist_ok=True)
bundle=packages/'bookshop-refinement-13-offline.zip'
with zipfile.ZipFile(bundle,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for f in sorted(source.iterdir()):z.write(f,f.name)
run=W/'extracted';run.mkdir(exist_ok=True)
with zipfile.ZipFile(bundle) as z:z.extractall(run)
originalPath=R/'evidence/v08/ordinary-cold-162/native/book/server-off-offline-final.json'
original=json.loads(originalPath.read_text())
selected=next(r for r in original['data']['reservations'] if r['status']=='pending' and r.get('pickup'))
results=[]
with tempfile.TemporaryDirectory(prefix='browser-',dir=W) as profile, sync_playwright() as pw:
 def launch():
  c=pw.chromium.launch_persistent_context(profile,executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'],viewport={'width':390,'height':844},accept_downloads=True)
  c.set_offline(True)
  assert all(p.url=='about:blank' for p in c.pages)
  return c
 c=launch()
 try:
  p=c.pages[0];p.goto((run/'index.html').as_uri());p.get_by_role('button',name='書目管理',exact=True).click();p.locator('dialog[open] [data-action=data]').click()
  p.locator('#backupFile').set_input_files(str(originalPath));p.get_by_role('button',name='匯入並取代',exact=True).click();p.get_by_role('button',name='關閉',exact=True).click()
  p.get_by_role('button',name='取書台',exact=True).click()
  p.screenshot(path=str(E/'offline-imported.png'),full_page=True)
  p.get_by_role('button',name='書目管理',exact=True).click();p.locator('dialog[open] [data-action=data]').click()
  with p.expect_download() as ev:p.get_by_role('button',name='匯出全部資料',exact=True).click()
  ev.value.save_as(str(E/'offline-export.json'));actual=json.loads((E/'offline-export.json').read_text())
  assert actual['data']==original['data']
  results.append({'phase':'extracted ZIP, offline before first file navigation, native import/export','fullDataEqual':True})
 finally:c.close()
 c=launch()
 try:
  p=c.pages[0];p.goto((run/'index.html').as_uri());p.get_by_role('button',name='取書台',exact=True).click()
  p.get_by_role('button',name=f"查看 {selected['code']} {selected['name']} 的預留",exact=True).click()
  assert selected['pickup']['address'] in p.locator('body').inner_text()
  assert selected['pickup']['hours'] in p.locator('body').inner_text()
  p.get_by_role('button',name='修改取書資料',exact=True).click()
  r=selected
  actual={k:p.locator('#'+i).input_value() for i,k in [('editName','name'),('editContact','contact'),('editDate','pickupDate'),('editNotes','notes')]}
  expected=original['data']['recordDrafts'].get(r['id'],{k:r[k] for k in actual})
  (E/'cold-editor-complete-values.json').write_text(json.dumps({'reservationId':r['id'],'savedRecord':r,'pendingRecord':original['data']['recordDrafts'].get(r['id']),'actual':actual,'expected':expected},ensure_ascii=False,indent=2)+'\n')
  assert actual==expected
  p.screenshot(path=str(E/'whole-browser-cold-offline.png'),full_page=True)
  results.append({'phase':'whole browser closed; offline before first file navigation','completeVisibleValuesEqual':True,'values':actual})
 finally:c.close()
(E/'verification.json').write_text(json.dumps({'pass':True,'bytes':bundle.stat().st_size,'files':sorted(p.name for p in source.iterdir()),'results':results,'profileRemoved':True},ensure_ascii=False,indent=2)+'\n')
shutil.rmtree(source);shutil.rmtree(run)
print(json.dumps({'pass':True,'zip':str(bundle),'bytes':bundle.stat().st_size,'checks':len(results)}))
