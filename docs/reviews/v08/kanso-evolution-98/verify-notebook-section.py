from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,os,signal,socket,time,urllib.request,zipfile
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/kanso-evolution-98';E=R/'evidence/v08/kanso-evolution-98';W=R/'.artifacts/kanso-evolution-98'
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
SOURCE=R/'evidence/v08/kanso-cold-92/native-export-one.zip'
rows=[];cleanup=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox'])
 try:
  for name,port,dist in [('baseline',23798,R/'.artifacts/kanso-evolution-89/dist-integrated-actual'),('candidate',23800,W/'dist-frozen')]:
   with socket.socket() as s:assert s.connect_ex(('127.0.0.1',port))!=0
   runtime=W/('runtime-notebook-'+name);assert not runtime.exists()
   log=(E/('notebook-section-'+name+'-runtime.log')).open('w')
   proc=subprocess.Popen(['node',str(D/'runtime.mjs'),str(dist),str(runtime),str(port),str(port+1)],stdout=log,stderr=subprocess.STDOUT,start_new_session=True)
   try:
    for _ in range(100):
     assert proc.poll() is None
     try:
      with urllib.request.urlopen(f'http://127.0.0.1:{port}/',timeout=1) as response:
       if response.status==200:break
     except Exception:time.sleep(.15)
    c=browser.new_context(viewport={'width':1440,'height':960},accept_downloads=True)
    p=c.new_page();p.set_default_timeout(10000);p.goto(f'http://127.0.0.1:{port}/',wait_until='networkidle')
    p.get_by_role('button',name='設定',exact=True).click()
    with p.expect_file_chooser() as ev:p.get_by_role('button',name='匯入檔案',exact=True).click()
    ev.value.set_files(str(SOURCE));p.wait_for_timeout(1600)
    p.locator('.tree-window').get_by_role('button',name='收件匣',exact=True).click()
    p.get_by_role('button',name='新增筆記本',exact=True).click()
    p.get_by_role('textbox',name='筆記本名稱',exact=True).fill('取材與日常 / Field notes')
    parent=p.get_by_role('button',name='上層筆記本',exact=True).inner_text()
    p.screenshot(path=str(E/(name+'-inbox-notebook-section.png')))
    assert parent.strip()==('收件匣' if name=='baseline' else '最上層'),parent
    p.get_by_role('button',name='儲存',exact=True).click()
    p.get_by_role('dialog',name='新增筆記本',exact=True).wait_for(state='hidden')
    p.get_by_role('button',name='設定',exact=True).click()
    with p.expect_download() as ev:p.get_by_role('button',name='匯出工作空間',exact=True).click()
    out=E/(name+'-inbox-notebook-section-native.zip');ev.value.save_as(str(out));assert ev.value.failure() is None
    data=json.loads(zipfile.ZipFile(out).read('workspace.json'))
    created=next(b for b in data['notebooks'] if b['name']=='取材與日常 / Field notes')
    assert created.get('parent_id')==('inbox' if name=='baseline' else None),created
    source=json.loads(zipfile.ZipFile(SOURCE).read('workspace.json'))
    for key in ['notes','links','versions']:
     assert data[key]==source[key],key
    rows.append({'build':name,'source':str(SOURCE.relative_to(R)),'starting_scope':'Inbox notebook selected through its tree heading','parent_label':parent,'created':created,'all_original_notes_links_versions_equal':True})
    c.close()
   finally:
    if proc.poll() is None:os.killpg(proc.pid,signal.SIGTERM)
    proc.wait(timeout=10);log.close()
    cleanup.append({'runtime':str(runtime),'pid':proc.pid,'closed':proc.poll() is not None})
 finally:browser.close()
(E/'notebook-section-comparison.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'passed':True,'rows':rows,'cleanup':cleanup,'scope_observations':'The initial all-notes scope and the top-level Inbox filter already default to root in both builds. Selecting the Inbox notebook via its tree heading reproduces the previous context-dependent nesting.'},ensure_ascii=False,indent=2)+'\n')
print('KANSO98_NOTEBOOK_SECTION_PASS',flush=True)
