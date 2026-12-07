#!/usr/bin/env python3
"""Capture the two actual Kanso builds with the same full native workspace and selected note."""
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,socket,time,shutil,traceback
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-143/matched-gallery-final'
W=R/'.artifacts/release-integration-143/matched-gallery'
E.mkdir(parents=True,exist_ok=True);W.mkdir(parents=True,exist_ok=True)
fixture=R/'evidence/v08/kanso-evolution-140/candidate-offline-output.zip'
expected=json.loads((R/'evidence/v08/kanso-evolution-140/fresh-native-import-proof.json').read_text())['fullMainText']
scale=(R/'docs/reviews/v08/release-checks/integration-143/matched-text-scale.js').read_text()
main_id='17d65877-c9e0-4349-aac4-328cd856c2e4'
expected_parent=json.loads((R/'evidence/v08/kanso-evolution-140/fresh-native-import-proof.json').read_text())['freshParentIds']
observations=[]
def listening(port):
 s=socket.socket();value=s.connect_ex(('127.0.0.1',port))==0;s.close();return value
with sync_playwright() as pw:
 for stage,build,port in [('before',R/'.artifacts/release-integration-133/dist-integrated-actual',24300),('after',R/'.artifacts/release-integration-143/dist-integrated-actual',24302)]:
  assert build.is_dir()
  assert not listening(port) and not listening(port+1)
  data=W/(stage+'-runtime');profile=W/(stage+'-profile')
  resumed=stage=='before' and data.exists() and profile.exists()
  assert resumed or (not data.exists() and not profile.exists())
  runtime_log=(E/(stage+'-runtime.log')).open('w')
  runtime=subprocess.Popen(['node','.artifacts/kanso-cold-135-launcher.mjs',str(build),str(data),str(port)],cwd=R,stdout=runtime_log,stderr=subprocess.STDOUT)
  context=None;success=False
  try:
   for _ in range(300):
    if listening(port):break
    assert runtime.poll() is None,(stage,runtime.poll())
    time.sleep(.1)
   assert listening(port)
   context=pw.chromium.launch_persistent_context(str(profile),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'],viewport={'width':1440,'height':960},accept_downloads=True,reduced_motion='reduce')
   page=context.pages[0];errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto('http://127.0.0.1:'+str(port)+'/',wait_until='networkidle')
   if not resumed:
    page.get_by_role('button',name='設定',exact=True).click()
    page.get_by_role('button',name='匯入檔案',exact=True).click()
    page.locator('input[type="file"]').last.set_input_files(str(fixture))
    page.get_by_text('已匯入 10 篇筆記',exact=False).wait_for(timeout=30000)
    page.keyboard.press('Escape')
   page.get_by_role('button',name='港灣夜行研究',exact=True).first.click()
   page.locator('.notes-pane .note-open[data-note-id="'+main_id+'"]').click()
   editor=page.get_by_role('textbox',name='筆記內容',exact=True);editor.wait_for()
   assert editor.inner_text()==expected,(stage,len(editor.inner_text()),len(expected))
   ids=page.locator('.notes-pane .note-open[data-note-id]').evaluate_all('(es)=>es.map(e=>e.dataset.noteId)')
   assert ids==expected_parent,(stage,ids,expected_parent)
   for label,width,height,factor in [('desktop',1440,960,1),('desktop-text200',1440,960,2),('short',390,480,1),('short-text200',390,480,2)]:
    page.set_viewport_size({'width':width,'height':height});page.reload(wait_until='networkidle')
    page.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
    page.evaluate('async()=>{await document.fonts.ready;document.activeElement?.blur()}')
    page.locator('.note-primary .note-workspace').evaluate('(e)=>e.scrollTo(0,0)')
    metrics=None
    if factor==2:
     metrics=page.evaluate(scale)
     assert metrics['rootFont']=='16px' and metrics['zoom']=='1'
     (E/(stage+'-'+label+'-text-metrics.json')).write_text(json.dumps(metrics,ensure_ascii=False,indent=2)+'\n')
     mismatches=[x for x in metrics['measured'] if not(abs(x['fontRatio']-2)<.001 and (x['lineRatio'] is None or abs(x['lineRatio']-2)<.001))]
     if mismatches:
      page.screenshot(path=str(E/(stage+'-'+label+'-scale-mismatch.jpg')),type='jpeg',quality=92)
      print('TEXT_SCALE_MISMATCH',json.dumps(mismatches,ensure_ascii=False),flush=True)
     assert not mismatches
    page.evaluate('document.activeElement?.blur()');page.mouse.move(3,110)
    page.wait_for_timeout(400)
    fulltext=page.get_by_role('textbox',name='筆記內容',exact=True).inner_text();assert fulltext==expected
    geometry=page.evaluate("""()=>({viewport:{width:innerWidth,height:innerHeight},documentWidth:document.documentElement.scrollWidth,title:document.querySelector('.note-primary .document-title')?.getBoundingClientRect().toJSON(),body:document.querySelector('.note-primary .bn-editor')?.getBoundingClientRect().toJSON(),list:[...document.querySelectorAll('.notes-pane .note-row')].map(e=>({id:e.querySelector('[data-note-id]')?.dataset.noteId,title:e.querySelector('.note-row-title')?.innerText,rect:e.getBoundingClientRect().toJSON()}))})""")
    filename=stage+'-'+label+'.jpg';page.screenshot(path=str(E/filename),type='jpeg',quality=92)
    observations.append({'stage':stage,'build':str(build.relative_to(R)),'fixture':str(fixture.relative_to(R)),'selectedNoteId':main_id,'parentOrder':ids,'viewport':{'width':width,'height':height},'textFactor':factor,'fullMainText':fulltext,'fullMainTextEqual':True,'geometry':geometry,'screenshot':str((E/filename).relative_to(R)),'pageErrors':list(errors)})
    assert not errors
    print('CAPTURED',stage,label,flush=True)
   success=True
  except:
   (E/(stage+'-failure.txt')).write_text(traceback.format_exc());raise
  finally:
   if context:context.close()
   runtime.terminate();exit_code=runtime.wait(timeout=20);runtime_log.close()
   assert not listening(port) and not listening(port+1)
   cleanup={'stage':stage,'runtimePid':runtime.pid,'runtimeExitCode':exit_code,'portsClosed':True,'browserContextClosed':True,'successful':success}
   if success:
    for item in [data,profile]:
     if item.exists():shutil.rmtree(item)
    cleanup['ownedRuntimeAndProfileRemoved']=True
   (E/(stage+'-cleanup.json')).write_text(json.dumps(cleanup,indent=2)+'\n')
(E/'matched-state.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'purpose':'Same complete native workspace, selected note, viewport and text scale across actual133 and actual143 frontend builds. No review score is inferred.','fixture':str(fixture.relative_to(R)),'observations':observations,'shared19544Alive':listening(19544)},ensure_ascii=False,indent=2)+'\n')
print('MATCHED_KANSO_CAPTURES_COMPLETE',len(observations),flush=True)
