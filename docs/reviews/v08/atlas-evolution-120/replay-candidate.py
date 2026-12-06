#!/usr/bin/env python3
"""Replay Atlas120's bounded native gates against a frozen frontend.
Run in one managed Python PTY. Outputs and runtime/profile state belong to --workspace.
The neutral independent-review entry is start-thin-runtime.py.
"""
from pathlib import Path
import argparse,asyncio,ast,json,os,shutil,socket,subprocess,time
from playwright.async_api import async_playwright
D=Path(__file__).resolve().parent
P=D.parents[3]
A=Path('/home/nvidia/ping/training-atlas')
PY='/home/nvidia/ping/markword/.venv/bin/python'
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
parser=argparse.ArgumentParser()
parser.add_argument('--workspace',type=Path,required=True)
parser.add_argument('--dist',type=Path,default=P/'.artifacts/atlas-evolution-120/dist-frozen')
args=parser.parse_args()
args.port=24233;args.fresh_port=24232
W=args.workspace.resolve();W.mkdir(parents=True,exist_ok=False)
E=W/'evidence';E.mkdir()
for helper in ['compare-native.py','layout-measurement.py','read-full-ui.py']:
 exec(compile((D/helper).read_text(),str(D/helper),'exec'),globals())
E=W/'evidence'
nativeOriginal=P/'evidence/v08/atlas-cold-115/native-original.atlas'
_,stream=decode(nativeOriginal)
records=[r['value'] for r in stream if r['type']=='record']
sessions=sorted([r for r in records if r['kind']=='sessions'],key=lambda r:r['data']['date'])
variant='replay'
children=[];contexts=[]
def dfcheck():
 out=subprocess.check_output(['df','-h','/'],text=True)
 usage=int(out.strip().splitlines()[-1].split()[4].removesuffix('%'))
 assert usage<80
 return {'text':out,'reported_usage_percent':usage}
async def capture(name,pg=None):
 pg=pg or page
 await pg.screenshot(path=str(E/(name+'.png')))
 (E/(name+'.txt')).write_text(await pg.locator('body').inner_text())
async def browser_profile(name,port,owner,runtime_name):
 context=await pw.chromium.launch_persistent_context(str(W/name),executable_path=CHROME,headless=True,viewport={'width':1440,'height':960},args=['--no-sandbox','--disable-dev-shm-usage'])
 contexts.append(context)
 pg=context.pages[0];pg.set_default_timeout(15000)
 await pg.goto(f'http://127.0.0.1:{port}',wait_until='domcontentloaded')
 await pg.locator('input[name="name"]').fill(owner)
 await pg.locator('input[name="secret"]').fill(json.loads((W/runtime_name/'local-development-access.json').read_text())['accessCode'])
 await pg.get_by_role('button',name='登入',exact=True).click()
 await pg.get_by_role('button',name='開始訓練',exact=True).wait_for()
 return context,pg
async def start_runtime(name,port):
 child=subprocess.Popen([PY,str(D/'start-thin-runtime.py'),'--workspace',str(W/name),'--dist',str(args.dist),'--source',str(A),'--port',str(port)])
 children.append(child)
 for _ in range(150):
  with socket.socket() as sock:ready=sock.connect_ex(('127.0.0.1',port))==0
  if ready:return child
  await asyncio.sleep(.1)
 raise RuntimeError('Runtime did not listen')
async def native_import(pg,path,label):
 await pg.get_by_role('link',name='資料與設定',exact=True).click()
 await pg.get_by_text('從完整備份還原',exact=True).click()
 await pg.locator('input[accept=".atlas,application/octet-stream"]').set_input_files(str(path))
 await pg.get_by_role('button',name='確認還原或接續',exact=True).wait_for()
 await capture(label+'-preview',pg)
 await pg.get_by_role('button',name='確認還原或接續',exact=True).click()
 await pg.get_by_text('已還原 20 筆紀錄。',exact=True).wait_for(timeout=60000)
 await capture(label+'-complete',pg)
async def native_export(pg,label,previous_count=0):
 await pg.set_viewport_size({'width':1440,'height':960})
 await pg.get_by_role('link',name='資料與設定',exact=True).click()
 await pg.get_by_role('button',name='建立備份',exact=True).click()
 for _ in range(300):
  if await pg.get_by_role('button',name='下載',exact=True).count()==previous_count+1:break
  await asyncio.sleep(.2)
 else:raise RuntimeError('The same native export job did not complete')
 await capture(label+'-complete',pg)
 async with pg.expect_download() as pending:
  await pg.get_by_role('button',name='下載',exact=True).first.click()
 path=E/(label+'.atlas')
 await (await pending.value).save_as(str(path))
 return path
async def run_helper(name):
 await eval(compile((D/name).read_text(),str(D/name),'exec',flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT),globals())
async def picker_gate():
 context,pg=await browser_profile('profile-picker',args.port,'Atlas120 replay picker','runtime-main')
 await pg.get_by_role('button',name='開始訓練',exact=True).click()
 dialog=pg.get_by_role('dialog')
 await dialog.locator('input[name="name"]').fill(sessions[0]['data']['name'])
 await dialog.locator('input[name="date"]').fill(sessions[0]['data']['date'])
 await dialog.get_by_role('button',name='建立',exact=True).click()
 await pg.get_by_role('button',name='新增動作',exact=True).click()
 await pg.get_by_role('searchbox',name='搜尋動作、別名或器材',exact=True).fill('barbell squat')
 await pg.locator('.picker-exercise').filter(has=pg.get_by_text('槓鈴深蹲',exact=True)).click()
 await pg.get_by_role('button',name='新增組',exact=True).click()
 await pg.get_by_role('textbox',name='第 1 組總重量 kg',exact=True).fill('60')
 await pg.get_by_role('spinbutton',name='第 1 組次數',exact=True).fill('8')
 effort=pg.get_by_role('combobox',name='第 1 組 RPE',exact=True)
 await effort.click();await pg.keyboard.press('Home')
 for _ in range(9):await pg.keyboard.press('ArrowDown')
 await pg.keyboard.press('Enter')
 assert await effort.input_value()=='6'
 await pg.get_by_role('button',name='記錄第 1 組',exact=True).click()
 await pg.get_by_role('button',name='記錄第 1 組',exact=True).wait_for(state='hidden')
 await pg.get_by_role('button',name='新增動作',exact=True).click()
 search=pg.get_by_role('searchbox',name='搜尋動作、別名或器材',exact=True)
 assert await search.input_value()==''
 choices=await pg.locator('.picker-exercise .exercise-name').all_text_contents()
 assert len(choices)>1
 await capture('picker-after-first-movement',pg)
 await pg.locator('.picker-exercise').filter(has=pg.get_by_text('坐姿滑輪划船',exact=True)).click()
 assert await pg.locator('.routine-block').count()==2
 (E/'picker-gate.json').write_text(json.dumps({'choices':choices,'second_movement_added_without_search':True},ensure_ascii=False,indent=2))
 await capture('picker-second-movement',pg)
 await context.close();contexts.remove(context);shutil.rmtree(W/'profile-picker')
async def main():
 global pw,page,pageAfter,pageFresh,runtimeAfter,runtimeFresh,ctxAfter,ctxFresh
 print(dfcheck())
 pw=await async_playwright().start()
 offline_done=False
 try:
  runtimeAfter=await start_runtime('runtime-main',args.port)
  ctxAfter,pageAfter=await browser_profile('profile-main',args.port,'Atlas120 replay main','runtime-main')
  page=pageAfter
  await native_import(pageAfter,nativeOriginal,'source-import')
  mainExport=await native_export(pageAfter,'native-main-export')
  compare(nativeOriginal,mainExport,'native-original-to-main')
  await read_full_ui(pageAfter,'source-full-content')
  await pageAfter.get_by_role('link',name='訓練',exact=True).first.click()
  await pageAfter.get_by_text(sessions[0]['data']['name'],exact=True).click()
  for width,height in [(1440,960),(390,844),(320,568),(390,480)]:
   await pageAfter.set_viewport_size({'width':width,'height':height})
   await measured_capture('session',width,height,'normal')
   await double_text();await measured_capture('session',width,height,'2x');await restore_text()
  await pageAfter.get_by_role('button',name='當日筆記',exact=True).click()
  await run_helper('keyboard-note.py')
  await picker_gate()
  runtimeFresh=await start_runtime('runtime-fresh',args.fresh_port)
  ctxFresh,pageFresh=await browser_profile('profile-fresh',args.fresh_port,'Atlas120 replay fresh','runtime-fresh')
  await native_import(pageFresh,mainExport,'fresh-import')
  freshExport=await native_export(pageFresh,'native-fresh-reexport')
  compare(mainExport,freshExport,'native-main-to-fresh')
  compare(nativeOriginal,freshExport,'native-original-to-fresh')
  await read_full_ui(pageFresh,'fresh-full-content')
  page=pageAfter
  await page.set_viewport_size({'width':320,'height':568})
  await page.get_by_role('link',name='訓練',exact=True).first.click()
  await page.get_by_text(sessions[1]['data']['name'],exact=True).click()
  await page.locator('.session-title-toggle').click()
  await double_text();await measured_capture('expanded-title',320,568,'2x')
  await page.get_by_role('textbox',name='第 1 組總重量 kg',exact=True).first.click()
  await page.keyboard.press('Tab');await page.keyboard.press('Tab')
  native=page.get_by_role('combobox',name='第 1 組 RPE',exact=True).first
  assert await native.evaluate('e=>e===document.activeElement')
  original=await native.input_value()
  await page.keyboard.press('ArrowUp');await page.keyboard.press('ArrowDown')
  assert await native.input_value()==original
  await restore_text()
  await page.get_by_role('button',name='儲存第 1 組修改',exact=True).click()
  await page.get_by_role('button',name='儲存第 1 組修改',exact=True).wait_for(state='hidden')
  await page.reload()
  post=await native_export(page,'native-after-edit-restored',previous_count=1)
  compare(mainExport,post,'native-post-edit-differences')
  await pageFresh.evaluate('navigator.serviceWorker.ready')
  # The observed closure script uses the two dedicated default ports.
  await run_helper('whole-offline-restart.py')
  offline_done=True
  (E/'replay-complete.json').write_text(json.dumps({'completed':True,'dist':str(args.dist),'disk':dfcheck()},indent=2))
 finally:
  if not offline_done:
   for context in contexts:
    try:await context.close()
    except Exception:pass
   for child in children:
    if child.poll() is None:child.terminate();await asyncio.to_thread(child.wait,10)
   await pw.stop()
asyncio.run(main())
