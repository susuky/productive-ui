import argparse,json,sys,os,time,socket,subprocess,traceback,shutil,re
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
parser=argparse.ArgumentParser(description='Replay the retained native Kanso 165 actions into a new owned output directory.')
parser.add_argument('--output',required=True)
parser.add_argument('--port',type=int,default=24348)
args=parser.parse_args()
ROOT=Path('/home/nvidia/ping/productive-ui')
FROZEN=ROOT/'.artifacts/kanso-evolution-165'
FROZEN_EVID=ROOT/'evidence/v08/kanso-evolution-165'
OWN=Path(args.output).resolve()
if OWN.exists():raise SystemExit('Choose a new output directory; replay preserves its previous evidence.')
OWN.mkdir(parents=True)
EVID=OWN/'evidence';EVID.mkdir()
(EVID/'original-native').symlink_to(FROZEN_EVID/'original-native',target_is_directory=True)
(OWN/'dist-final').symlink_to(Path('/home/nvidia/ping/productive-ui/.artifacts/release-integration-168/dist-integrated-actual'),target_is_directory=True)
(OWN/'text-scale-head.js').symlink_to(FROZEN/'text-scale-head.js')
BUILD=Path('/home/nvidia/ping/productive-ui/.artifacts/release-integration-168/dist-integrated-actual')
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
processes=[];contexts=[];logs=[]
pw=sync_playwright().start()
fixtures=json.loads((FROZEN_EVID/'original-failures/fixtures.json').read_text())
draft_full=json.loads((FROZEN_EVID/'baseline-fresh-draft-missing.json').read_text())['expected_text']
proposal_id='c53b36d1-cc26-486d-bf68-af962a5fdf12'
body_replacement='The proposed cash budget is 520 units, with the accessible desk lamps included in the week-two review.'
def relocate_ports(code):
 for index in range(4):code=code.replace(str(24348+index),str(args.port+index))
 return code


exec(relocate_ports('def emit(obj):\n print(json.dumps(obj,ensure_ascii=False,default=str),flush=True)'),globals())

exec(relocate_ports('def store(name,obj):\n path=EVID/name\n path.parent.mkdir(parents=True,exist_ok=True)\n path.write_text(json.dumps(obj,ensure_ascii=False,indent=2,default=str))\n return str(path.relative_to(ROOT))'),globals())

exec(relocate_ports("def launch_runtime(label,port):\n d=OWN/label\n d.mkdir(parents=True,exist_ok=True)\n l=(EVID/(label+'-runtime.log')).open('a'); logs.append(l)\n r=subprocess.Popen(['node','.artifacts/kanso-cold-135-launcher.mjs',str(BUILD),str(d),str(port)],cwd=ROOT,stdout=l,stderr=subprocess.STDOUT)\n processes.append(r)\n for _ in range(100):\n  if r.poll() is not None: raise RuntimeError('Owned runtime exited '+str(r.returncode))\n  try:\n   with socket.create_connection(('127.0.0.1',port),timeout=.2): break\n  except OSError: time.sleep(.1)\n else: raise RuntimeError('Owned runtime not ready')\n emit({'runtime':label,'pid':r.pid,'port':port,'data':str(d)})\n return r"),globals())

exec(relocate_ports("def launch_browser(label,viewport=None):\n c=pw.chromium.launch_persistent_context(str(OWN/label),executable_path=CHROME,headless=True,accept_downloads=True,viewport=viewport or {'width':1440,'height':960},args=['--no-sandbox','--disable-dev-shm-usage'])\n contexts.append(c)\n p=c.pages[0] if c.pages else c.new_page()\n emit({'browser':label,'initial_url':p.url})\n return c,p"),globals())

exec(relocate_ports("def shot(name):\n path=EVID/(name+'.jpg')\n page.screenshot(path=str(path),type='jpeg',quality=80,full_page=False)\n emit({'screenshot':str(path.relative_to(ROOT)),'bytes':path.stat().st_size})\n return str(path.relative_to(ROOT))"),globals())

exec(relocate_ports("def disk():\n d=shutil.disk_usage('/'); v=100*d.used/d.total\n emit({'disk_percent':v})\n if v>=80: raise RuntimeError('Disk threshold reached')"),globals())

exec(relocate_ports("def stop_runtime(r):\n r.terminate()\n try: r.wait(timeout=15)\n except subprocess.TimeoutExpired: r.kill(); r.wait(timeout=5)\n emit({'stopped_runtime_pid':r.pid,'exit_code':r.returncode})"),globals())

exec(relocate_ports("def ports_state():\n a={}\n for port in [24348,24349,24350,24351]:\n  try:\n   with socket.create_connection(('127.0.0.1',port),timeout=.2): a[port]='open'\n  except OSError: a[port]='closed'\n emit({'ports':a}); return a"),globals())

exec(relocate_ports("def close_result():\n b=page.get_by_role('button',name='關閉檔案處理結果',exact=True)\n if b.count() and b.is_visible(): b.click()"),globals())

exec(relocate_ports("def native_export(name):\n close_result(); page.get_by_role('button',name='設定',exact=True).click()\n with page.expect_download(timeout=30000) as info: page.get_by_role('button',name='匯出工作空間',exact=True).click()\n d=info.value;d.save_as(str(EVID/name))\n store(name+'.download.json',{'name':d.suggested_filename,'url':d.url,'failure':d.failure(),'bytes':(EVID/name).stat().st_size,'body':page.locator('body').inner_text()})\n emit({'native_export':name,'bytes':(EVID/name).stat().st_size})"),globals())

exec(relocate_ports("def edit_state():\n return {'url':page.url,'title':title.input_value(),'text':editor.inner_text(),'html':editor.inner_html(),'active':page.evaluate('document.activeElement?.outerHTML')}"),globals())

def run_code(name,code):
 code=relocate_ports(code)
 with (EVID/'replay-steps.jsonl').open('a') as log:log.write(json.dumps({'id':name,'code':code},ensure_ascii=False)+'\n')
 emit({'start':name,'time':time.time()})
 exec(compile(code,'<'+name+'>','exec'),globals())
 emit({'done':name,'time':time.time()})
def run_script(name):
 run_code(name,(FROZEN/name).read_text())
try:
 run_code("integrated-online-with-capture-attachment",'import zipfile\nwith zipfile.ZipFile(EVID/\'original-native/cold-offline-native.zip\') as archive:\n original_manifest=json.loads(archive.read(\'workspace.json\'))\n original_attachment_bytes={a[\'id\']:archive.read(\'attachments/\'+a[\'path\']) for a in original_manifest[\'attachments\']}\noriginal_notes=original_manifest[\'notes\']\ndef import_native_zip(path):\n page.get_by_role(\'button\',name=\'設定\',exact=True).click()\n with page.expect_file_chooser() as chosen:page.get_by_role(\'button\',name=\'匯入檔案\',exact=True).click()\n chosen.value.set_files(str(path))\n page.get_by_role(\'textbox\',name=\'筆記標題\',exact=True).wait_for()\n page.get_by_role(\'textbox\',name=\'筆記內容\',exact=True).wait_for()\ndef inspect_saved_notes(label,expected=None):\n origin=page.url.split(\'/?\')[0].rstrip(\'/\')\n rows=[]\n for note in original_notes:\n  page.goto(origin+\'/?note=\'+note[\'id\'],wait_until=\'domcontentloaded\')\n  t=page.get_by_role(\'textbox\',name=\'筆記標題\',exact=True)\n  e=page.get_by_role(\'textbox\',name=\'筆記內容\',exact=True)\n  expect(t).to_have_value(note[\'title\']);e.wait_for()\n  if expected:\n   prior=next(x for x in expected if x[\'id\']==note[\'id\'])\n   page.wait_for_function(\'(text)=>document.querySelector(".bn-editor")?.innerText===text\',arg=prior[\'text\'])\n  else:expect(e).not_to_have_text(\'\')\n  images=[]\n  for index in range(e.locator(\'img\').count()):\n   img=e.locator(\'img\').nth(index);img.scroll_into_view_if_needed()\n   img.evaluate(\'(e)=>e.complete && e.naturalWidth>0 || new Promise((resolve,reject)=>{e.addEventListener("load",resolve,{once:true});e.addEventListener("error",reject,{once:true})})\')\n   meta=img.evaluate(\'(e)=>({src:e.src,alt:e.alt,complete:e.complete,naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight})\')\n   data=bytes(page.evaluate(\'async url=>Array.from(new Uint8Array(await (await fetch(url)).arrayBuffer()))\',meta[\'src\']))\n   matches=[key for key,value in original_attachment_bytes.items() if data==value]\n   file=EVID/(label+\'-\'+note[\'id\']+\'-image-\'+str(index)+\'.bin\');file.write_bytes(data)\n   images.append({**meta,\'bytes\':len(data),\'matches_original_attachment_ids\':matches,\'raw_bytes_file\':str(file.relative_to(ROOT))})\n   assert matches\n  row={\'id\':note[\'id\'],\'title\':t.input_value(),\'expected_title\':note[\'title\'],\'text\':e.inner_text(),\'html\':e.inner_html(),\'images\':images,\'url\':page.url}\n  if expected:row[\'expected_text\']=prior[\'text\'];row[\'full_text_equal\']=row[\'text\']==prior[\'text\'];assert row[\'full_text_equal\']\n  rows.append(row)\n  shot(label+\'-\'+note[\'id\'])\n store(label+\'-complete.json\',rows)\n emit({\'saved_notes_inspected\':label,\'notes\':len(rows),\'images\':sum(len(x[\'images\']) for x in rows),\'full_text_lengths\':[len(x[\'text\']) for x in rows]})\n return rows\ndef capture_state():\n f=page.get_by_role(\'textbox\',name=\'快速記錄內容\',exact=True)\n b=page.get_by_role(\'button\',name=re.compile(\'快速記錄筆記本\'))\n return {\'text\':f.input_value(),\'destination\':b.get_attribute(\'aria-label\'),\'notebookId\':b.get_attribute(\'data-notebook-id\'),\'rect\':b.bounding_box(),\'files\':page.locator(\'.capture-files li\').all_text_contents()}\ndef read_raw_capture_store():\n return page.evaluate(\'\'\'async()=>{\n  const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("kanso-editor-drafts");r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});\n  const rows=await new Promise((resolve,reject)=>{const r=db.transaction("drafts").objectStore("drafts").getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});\n  db.close();return rows.filter(x=>x.key.startsWith("quick-capture:")).map(x=>x.files?{...x,files:x.files.map(f=>({...f,bytes:Array.from(new Uint8Array(f.bytes))}))}:x)\n }\'\'\')\nruntime=launch_runtime(\'runtime-final-source\',24348);context,page=launch_browser(\'profile-final-source\')\npage.set_default_timeout(10000);page.goto(\'http://127.0.0.1:24348/\',wait_until=\'domcontentloaded\')\npage.get_by_role(\'button\',name=\'設定\',exact=True).wait_for()\nimport_native_zip(EVID/\'original-native/cold-offline-native.zip\')\nnative_export(\'final-source-before-draft.zip\');close_result()\nsource_ui_notes=inspect_saved_notes(\'final-source-full-notes\')\npage.get_by_role(\'button\',name=\'快速記錄\',exact=True).click()\nfield=page.get_by_role(\'textbox\',name=\'快速記錄內容\',exact=True);field.click();field.fill(draft_full)\nwith page.expect_file_chooser() as attached:page.get_by_role(\'button\',name=\'附加檔案\',exact=True).click()\nattached.value.set_files(str(EVID/\'original-native/room-layout.png\'))\npage.locator(\'.capture-files\').get_by_text(\'room-layout.png\',exact=True).wait_for()\n\npage.get_by_role(\'button\',name=re.compile(\'快速記錄筆記本\')).click();page.get_by_role(\'option\',name=re.compile(\'Personal inbox\')).click()\nsource_draft_expected=capture_state();assert source_draft_expected[\'text\']==draft_full\npage.get_by_role(\'dialog\',name=\'快速記錄\',exact=True).get_by_role(\'button\',name=\'關閉\',exact=True).click();page.reload(wait_until=\'domcontentloaded\');page.get_by_role(\'button\',name=\'快速記錄\',exact=True).click()\nsource_draft_reload=capture_state()\nassert source_draft_reload[\'text\']==draft_full and source_draft_reload[\'notebookId\']==source_draft_expected[\'notebookId\']\nstore(\'final-source-online-draft.json\',{\'expected\':source_draft_expected,\'after_reload\':source_draft_reload,\'raw_store\':read_raw_capture_store()})\nshot(\'final-source-online-draft\');page.keyboard.press(\'Escape\')\nnative_export(\'final-online-draft.zip\');close_result()\nsource_runtime,source_context,source_page=runtime,context,page\nruntime=launch_runtime(\'runtime-final-online-fresh\',24349);context,page=launch_browser(\'profile-final-online-fresh\')\npage.set_default_timeout(10000);page.goto(\'http://127.0.0.1:24349/\',wait_until=\'domcontentloaded\')\npage.get_by_role(\'button\',name=\'設定\',exact=True).wait_for()\nstore(\'final-online-fresh-empty.json\',{\'url\':page.url,\'body\':page.locator(\'body\').inner_text(),\'browser_profile\':\'profile-final-online-fresh\',\'runtime_data\':\'runtime-final-online-fresh\'})\nshot(\'final-online-fresh-empty\')\nimport_native_zip(EVID/\'final-online-draft.zip\')\nfresh_online_notes=inspect_saved_notes(\'final-online-fresh-full-notes\',source_ui_notes)\npage.get_by_role(\'button\',name=\'快速記錄\',exact=True).click()\nfresh_draft=capture_state()\nassert fresh_draft[\'text\']==draft_full and fresh_draft[\'notebookId\']==source_draft_expected[\'notebookId\']\nstore(\'final-online-fresh-draft.json\',{\'expected\':source_draft_expected,\'actual\':fresh_draft,\'raw_store\':read_raw_capture_store()});shot(\'final-online-fresh-draft\')\npage.keyboard.press(\'Escape\');native_export(\'final-online-fresh-reexport.zip\')\ncontext.close();stop_runtime(runtime)\nruntime,context,page=source_runtime,source_context,source_page\nemit({\'final_online_fresh_complete\':True,\'draft_full_equal\':fresh_draft[\'text\']==draft_full,\'destination_equal\':fresh_draft[\'notebookId\']==source_draft_expected[\'notebookId\']})\n\nassert source_draft_expected[\'files\'] and fresh_draft[\'files\']==source_draft_expected[\'files\']\nstore(\'actual-build-native-attachment-summary.json\',{\'build\':str(BUILD),\'source\':source_draft_expected,\'fresh\':fresh_draft,\'completeTextEqual\':fresh_draft[\'text\']==draft_full,\'attachmentNamesEqual\':fresh_draft[\'files\']==source_draft_expected[\'files\']})\n')
except Exception:
 (EVID/"integration-native-failure.txt").write_text(traceback.format_exc())
 raise

finally:
 for context in contexts:
  try:context.close()
  except Exception:pass
 for process in processes:
  if process.poll() is None:stop_runtime(process)
 for log in logs:
  log.flush();log.close()
 pw.stop()

