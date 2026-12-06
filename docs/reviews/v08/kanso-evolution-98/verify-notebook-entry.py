from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,os,signal,socket,time,urllib.request,zipfile
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/kanso-evolution-98';E=R/'evidence/v08/kanso-evolution-98';W=R/'.artifacts/kanso-evolution-98'
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';rows=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox'])
 try:
  for name,port,dist in [('baseline',23798,R/'.artifacts/kanso-evolution-89/dist-integrated-actual'),('candidate',23800,W/'dist-frozen')]:
   with socket.socket() as s:assert s.connect_ex(('127.0.0.1',port))!=0
   log=(E/('notebook-entry-'+name+'-runtime.log')).open('w');proc=subprocess.Popen(['node',str(D/'runtime.mjs'),str(dist),str(W/('runtime-'+name)),str(port),str(port+1)],stdout=log,stderr=subprocess.STDOUT,start_new_session=True)
   try:
    for _ in range(100):
     assert proc.poll() is None
     try:
      with urllib.request.urlopen(f'http://127.0.0.1:{port}/',timeout=1) as response:
       if response.status==200:break
     except Exception:time.sleep(.15)
    c=browser.new_context(viewport={'width':1440,'height':960},accept_downloads=True);p=c.new_page();p.goto(f'http://127.0.0.1:{port}/',wait_until='networkidle')
    p.get_by_role('navigation',name='主導覽',exact=True).get_by_role('button',name='收件匣',exact=True).first.click()
    p.get_by_role('button',name='新增筆記',exact=True).click();p.get_by_role('textbox',name='筆記標題',exact=True).fill('Inbox entry context');p.wait_for_timeout(600);p.reload(wait_until='networkidle');p.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
    p.get_by_role('button',name='新增筆記本',exact=True).click();p.get_by_role('textbox',name='筆記本名稱',exact=True).fill('收件匣工作之後 / Root notebook')
    parent=p.get_by_role('button',name='上層筆記本',exact=True).inner_text();p.screenshot(path=str(E/(name+'-inbox-notebook-entry.png')))
    assert parent.strip()==('收件匣' if name=='baseline' else '最上層'),parent
    p.get_by_role('button',name='儲存',exact=True).click();p.get_by_role('dialog',name='新增筆記本',exact=True).wait_for(state='hidden')
    p.get_by_role('button',name='設定',exact=True).click()
    with p.expect_download() as ev:p.get_by_role('button',name='匯出工作空間',exact=True).click()
    out=E/(name+'-inbox-notebook-native.zip');ev.value.save_as(str(out));assert ev.value.failure() is None
    data=json.loads(zipfile.ZipFile(out).read('workspace.json'));created=next(b for b in data['notebooks'] if b['name']=='收件匣工作之後 / Root notebook')
    assert created.get('parent_id')==('inbox' if name=='baseline' else None),created
    rows.append({'build':name,'starting_scope':'Editing a note created in Inbox through native controls','parent_label':parent,'created':created});c.close()
   finally:
    if proc.poll() is None:os.killpg(proc.pid,signal.SIGTERM)
    proc.wait(timeout=10);log.close()
 finally:browser.close()
(E/'notebook-entry-comparison.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'passed':True,'rows':rows,'initial_blank_workspace':'Both builds already default to root from the initial all-notes scope; the independent finding occurs while editing an Inbox note. Navigating to the top-level Inbox filter alone already defaults to root in both builds.'},ensure_ascii=False,indent=2)+'\n')
print('KANSO98_CONTEXTUAL_NOTEBOOK_PASS',flush=True)
