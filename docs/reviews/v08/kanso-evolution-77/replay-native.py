#!/usr/bin/env python3
"""Replay the operated Kanso77 native workflow in two new isolated workspaces.

Run from the productive-ui root with the supplied Python interpreter.
Ports 22977–22980 must be free. No application API or browser storage writes.
All outputs go to owned replays/<run-name> directories.
"""
import argparse, asyncio, ast, json, os, runpy, shutil, signal, socket, subprocess, time, zipfile
from pathlib import Path
from playwright.async_api import async_playwright, expect

BASE=Path(__file__).resolve().parents[4]
DOC=Path(__file__).resolve().parent
OWN_ART=BASE/'.artifacts/kanso-evolution-77'
OWN_EV=BASE/'evidence/v08/kanso-evolution-77'
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
SUNDAY='21a579d0-154f-4f78-938b-3694f0daef57'
READING='5ae1b972-38fa-4f81-83fb-e8bb716aa2c7'
CHILD_BOOK='34cc0274-7344-4c6f-a49a-9c8831f113e4'
PARENT_BOOK='4ae91052-0e97-4d3a-ad6d-7051798ff3c5'

def browser_pids(profile):
 result=[]
 for item in Path('/proc').glob('[0-9]*'):
  try:
   command=(item/'cmdline').read_bytes().replace(b'\0',b' ').decode(errors='replace')
   if '--user-data-dir='+str(profile) in command and 'chrome' in command:result.append(int(item.name))
  except (OSError,ValueError):pass
 return result

def port_open(port):
 with socket.socket() as sock:
  sock.settimeout(.2)
  return sock.connect_ex(('127.0.0.1',port))==0

async def main():
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('--run-name',default=time.strftime('%Y%m%d-%H%M%S'))
 args=parser.parse_args()
 if not args.run_name or any(c not in 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_' for c in args.run_name):
  parser.error('run-name must contain letters, digits, hyphens or underscores')
 for port in (22977,22978,22979,22980):
  if port_open(port):raise RuntimeError('Port is already in use: '+str(port))
 art=OWN_ART/'replays'/args.run_name
 out=OWN_EV/'replays'/args.run_name
 art.mkdir(parents=True,exist_ok=False)
 out.mkdir(parents=True,exist_ok=False)
 shutil.copyfile(OWN_EV/'input-native-complete.zip',out/'input-native-complete.zip')
 source=json.loads(zipfile.ZipFile(out/'input-native-complete.zip').read('workspace.json'))
 proc=None
 log=None
 pw=await async_playwright().start()
 env={'__name__':'native_replay_stage','BASE':BASE,'ART':art,'EV':out,'Path':Path,
      'json':json,'zipfile':zipfile,'time':time,'asyncio':asyncio,'pw':pw,
      'source_doc':source,'expect':expect,'EVIDENCE_DIR':out}
 life=[]
 async def stage(name):
  code=compile((DOC/name).read_text(),str(DOC/name),'exec',flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
  result=eval(code,env,env)
  if asyncio.iscoroutine(result):await result
 async def start_runtime(label,port):
  nonlocal proc,log
  log=(out/(label+'-runtime.log')).open('w')
  proc=subprocess.Popen([shutil.which('node'),str(DOC/'runtime.mjs'),str(OWN_ART/'candidate'),
      str(OWN_ART/'dist-final'),str(art/('workspace-'+label)),str(port),str(port+1)],
      cwd=BASE,stdout=log,stderr=subprocess.STDOUT,start_new_session=True)
  for _ in range(150):
   if proc.poll() is not None:raise RuntimeError(label+' runtime exited: '+str(proc.returncode))
   if port_open(port):return
   await asyncio.sleep(.2)
  raise TimeoutError(label+' runtime did not listen')
 async def stop_runtime():
  nonlocal proc,log
  if proc is not None:
   if proc.poll() is None:
    os.killpg(proc.pid,signal.SIGTERM)
    try:await asyncio.to_thread(proc.wait,timeout=20)
    except subprocess.TimeoutExpired:
     os.killpg(proc.pid,signal.SIGKILL)
     await asyncio.to_thread(proc.wait)
   life.append({'runtime_exit_code':proc.returncode})
   proc=None
  if log is not None:log.close();log=None
 async def launch(profile,offline=False):
  ctx=await pw.chromium.launch_persistent_context(str(profile),executable_path=CHROME,
      headless=True,viewport={'width':1440,'height':1000},accept_downloads=True,
      offline=offline,args=['--no-sandbox'])
  env['context']=ctx
  env['page']=ctx.pages[0] if ctx.pages else await ctx.new_page()
  return env['page']
 async def close_browser(profile,label):
  before=browser_pids(profile)
  ctx=env.get('context')
  if ctx is not None:
   await ctx.close()
   env['context']=None
  after=browser_pids(profile)
  life.append({'stage':label,'profile':str(profile),'before_pids':before,'after_pids':after})
  assert not after
 async def export(path):
  page=env['page']
  await page.set_viewport_size({'width':1440,'height':1000})
  await page.get_by_role('button',name='設定',exact=True).click()
  async with page.expect_download() as download:
   await page.get_by_role('button',name='匯出工作空間',exact=True).click()
  await (await download.value).save_as(str(path))
  await page.keyboard.press('Escape')
 async def verify_ui(notes,url,label):
  page=env['page'];rows=[]
  for note in notes:
   await page.goto(url+'/?note='+note['id'],wait_until='domcontentloaded')
   title=page.get_by_role('textbox',name='筆記標題',exact=True)
   body=page.get_by_role('textbox',name='筆記內容',exact=True)
   expected=env['native_text'](note)
   await expect(title).to_have_value(note['title'])
   await expect(body).to_have_text(expected,use_inner_text=True)
   assert await body.inner_text()==expected
   await expect(page.locator('.save-status')).to_have_attribute('data-state','saved',timeout=45000)
   rows.append({'id':note['id'],'expected_title':note['title'],'actual_title':await title.input_value(),
                'expected_body':expected,'actual_body':await body.inner_text()})
  (out/(label+'-all-four-ui.json')).write_text(json.dumps(rows,ensure_ascii=False,indent=2))
 try:
  await start_runtime('source',22977)
  source_profile=art/'profile-candidate'
  page=await launch(source_profile)
  await page.goto('http://127.0.0.1:22977/',wait_until='networkidle')
  await page.screenshot(path=str(out/'fresh-empty.png'))
  await page.get_by_role('button',name='設定',exact=True).click()
  async with page.expect_file_chooser() as chooser:
   await page.get_by_role('button',name='匯入檔案',exact=True).click()
  await (await chooser.value).set_files(str(out/'input-native-complete.zip'))
  await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(source['notes'][0]['title'])
  await expect(page.locator('.save-status')).to_have_attribute('data-state','saved',timeout=45000)
  await stage('native-daily-workflow.py')
  page=env['page']
  first=page.locator('.note-open').first
  second=page.locator('.note-open').nth(1)
  second_id=await second.get_attribute('data-note-id')
  await first.focus()
  await page.keyboard.press('ArrowDown')
  assert await second.evaluate('e=>e===document.activeElement')
  await page.keyboard.press('Enter')
  await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(env['by_id'][second_id]['title'])
  assert await page.get_by_role('textbox',name='搜尋筆記',exact=True).input_value()=='分類籃'
  await page.locator('.note-open[data-note-id="'+SUNDAY+'"]').click()
  await page.locator('.document-tags-trigger').click()
  await page.get_by_role('textbox',name='筆記標籤',exact=True).press_sequentially('動線觀察',delay=80)
  await page.get_by_role('textbox',name='筆記標籤',exact=True).press('Enter')
  await page.get_by_role('button',name='完成',exact=True).click()
  await expect(page.locator('.save-status')).to_have_attribute('data-state','saved')
  await page.locator('.note-open[data-note-id="'+READING+'"]').click()
  await page.locator('.document-menu > summary').click()
  await page.get_by_role('button',name='移至…',exact=True).click()
  child=next(b for b in source['notebooks'] if b['id']==CHILD_BOOK)
  await page.get_by_text(child['name'],exact=True).last.click()
  await expect(page.locator('.save-status')).to_have_attribute('data-state','saved')
  await page.goto('http://127.0.0.1:22977/?note='+SUNDAY,wait_until='domcontentloaded')
  await expect(page.get_by_role('textbox',name='筆記內容',exact=True)).to_have_text(env['revised_ui'],use_inner_text=True)
  await page.get_by_role('button',name='設定',exact=True).click()
  await page.get_by_role('button',name='離線下載',exact=True).click()
  await page.get_by_role('combobox',name='離線下載範圍',exact=True).select_option('workspace')
  await page.get_by_role('button',name='下載',exact=True).click()
  await expect(page.get_by_role('button',name='下載',exact=True)).to_be_enabled(timeout=45000)
  await expect(page.get_by_role('dialog',name='離線下載',exact=True)).to_contain_text('已下載')
  (out/'offline-preparation.txt').write_text(await page.get_by_role('dialog').inner_text())
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await stage('offline-workflow.py')
  page=env['page']
  await env['context'].set_offline(False)
  await expect(page.locator('.save-status')).to_have_attribute('data-state','saved',timeout=45000)
  await page.set_viewport_size({'width':1440,'height':1000})
  for note in source['notes']:
   await page.goto('http://127.0.0.1:22977/?note='+note['id'],wait_until='domcontentloaded')
   await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(note['title'])
  await page.locator('.mobile-tabs-trigger').click()
  panel=page.locator('.mobile-tabs-panel:popover-open')
  await panel.get_by_role('button',name=env['by_id'][READING]['title'],exact=True).click()
  if await page.locator('.mobile-tabs-panel:popover-open').count():await page.keyboard.press('Escape')
  await page.locator('.mobile-tabs-trigger').click()
  await panel.get_by_role('button',name='分頁操作 '+env['by_id'][READING]['title'],exact=True).click()
  await page.get_by_role('menuitem',name='關閉分頁',exact=True).click()
  closed_label=await page.locator('.mobile-tabs-trigger').get_attribute('aria-label')
  for bid in [PARENT_BOOK,CHILD_BOOK]:
   row=page.locator('.workspace-tree [data-tree-id="book:'+bid+'"]')
   if await row.get_attribute('aria-expanded')=='false':await row.locator('.tree-toggle').click()
  rows=[]
  for note in source['notes']:
   row=page.locator('.workspace-tree [data-tree-id="note:'+note['id']+'"]')
   await row.get_by_role('button',name=note['title'],exact=True).click()
   expected=env['offline_expected'] if note['id']==SUNDAY else env['native_text'](note)
   await expect(page.get_by_role('textbox',name='筆記內容',exact=True)).to_have_text(expected,use_inner_text=True)
   actual=await page.get_by_role('textbox',name='筆記內容',exact=True).inner_text()
   assert actual==expected
   rows.append({'id':note['id'],'expected_full_body':expected,'actual_full_body':actual})
  (out/'native-tabs-switch-close-sidebar-reopen.json').write_text(json.dumps({
     'closed_label':closed_label,'reopened_label':await page.locator('.mobile-tabs-trigger').get_attribute('aria-label'),
     'sidebar_opens_current_tab':True,'all_four':rows},ensure_ascii=False,indent=2))
  await export(out/'final-source-export.zip')
  final=json.loads(zipfile.ZipFile(out/'final-source-export.zip').read('workspace.json'))
  await verify_ui(final['notes'],'http://127.0.0.1:22977','source')
  await stage('compare-authored-complete.py')
  await close_browser(source_profile,'source-complete')
  await stop_runtime()
  await start_runtime('transfer',22979)
  transfer_profile=art/'profile-transfer'
  page=await launch(transfer_profile)
  await page.goto('http://127.0.0.1:22979/',wait_until='networkidle')
  await page.get_by_role('button',name='設定',exact=True).click()
  async with page.expect_file_chooser() as chooser:
   await page.get_by_role('button',name='匯入檔案',exact=True).click()
  await (await chooser.value).set_files(str(out/'final-source-export.zip'))
  await expect(page.locator('.save-status')).to_have_attribute('data-state','saved',timeout=45000)
  await close_browser(transfer_profile,'transfer-after-native-import')
  page=await launch(transfer_profile)
  await verify_ui(final['notes'],'http://127.0.0.1:22979','transfer')
  await page.goto('http://127.0.0.1:22979/?note='+SUNDAY,wait_until='domcontentloaded')
  await page.get_by_role('link',name='資料頁',exact=True).click()
  await expect(page.get_by_role('textbox',name='筆記標題',exact=True)).to_have_value(env['by_id'][READING]['title'])
  await export(out/'transfer-after-whole-browser.zip')
  compare=runpy.run_path(str(DOC/'compare-native.py'),run_name='native_compare')
  result=compare['compare'](out/'final-source-export.zip',out/'transfer-after-whole-browser.zip',out/'native-final-source-to-transfer-comparison.json')
  assert not result['missing_entries'] and not result['added_entries']
  assert all(d['path'] in ['$.exported_at','$.sourceOrigins[0]'] for d in result['workspace_differences'])
  assert all(e['complete_bytes_equal'] for e in result['entry_comparisons'] if e['entry']!='workspace.json')
  (out/'replay-result.json').write_text(json.dumps({'pass':True,'complete_notes':len(final['notes']),
      'versions':len(final['versions']),'links':len(final['links']),'zip_entries':len(result['source_entries']),
      'transfer_differences':result['workspace_differences']},ensure_ascii=False,indent=2))
  print('Native replay passed; outputs: '+str(out))
 finally:
  ctx=env.get('context')
  if ctx is not None:await ctx.close()
  await pw.stop()
  await stop_runtime()
  (out/'runtime-browser-lifecycle.json').write_text(json.dumps(life,ensure_ascii=False,indent=2))

if __name__=='__main__':
 asyncio.run(main())
