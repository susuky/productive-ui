#!/usr/bin/env python3
"""Normal UI before/candidate replay: complete native workspace and real block URLs."""
from pathlib import Path
import argparse, json, sys, traceback
sys.path.insert(0,'/home/nvidia/ping/productive-ui/docs/reviews/v08/kanso-offline-226')
from native_support_qualified import *

parser=argparse.ArgumentParser()
parser.add_argument('version',choices=['before','candidate'])
parser.add_argument('--attempt',default='normal-2')
parser.add_argument('--port',type=int)
args=parser.parse_args()
run=Run(args.version,args.attempt,args.port or (24630 if args.version=='before' else 24632))
original=native(FIXTURE)

def cold_open(page,url,text,block,exists,label):
    started=time.monotonic()
    page.goto(url,wait_until='domcontentloaded')
    arrived=True
    try:
        page.wait_for_function("(expected) => document.querySelector('[contenteditable=true]')?.innerText === expected",arg=text,timeout=12000)
    except Exception:
        arrived=False
    body=page.locator('body').inner_text()
    observed={'url':page.url,'online':page.evaluate('navigator.onLine'),'serverPortClosed':not port_open(run.port),'seconds':round(time.monotonic()-started,3),'fullExpectedText':text,'fullObservedText':editor(page).inner_text() if editor(page).count() else None,'bodyText':body,'block':block,'anchorExpectedToExist':exists,'anchorExists':bool(page.locator('.bn-editor [data-id="'+block+'"]').count())}
    if arrived and exists:
        target=page.locator('.bn-editor [data-id="'+block+'"]').first
        try:
            page.wait_for_function("(id) => {const e=document.querySelector('.bn-editor [data-id=\"'+CSS.escape(id)+'\"]');if(!e)return false;const r=e.getBoundingClientRect();return r.top>=0&&r.top<innerHeight&&r.bottom>0}",arg=block,timeout=5000)
        except Exception:
            pass
        observed['anchorBounds']=target.evaluate('(e)=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,viewportHeight:innerHeight}}')
        bounds=observed['anchorBounds']
        run.check(label+'-existing-anchor-visible',bounds['top']>=0 and bounds['top']<bounds['viewportHeight'] and bounds['bottom']>0)
    run.dump('native/'+label+'-full-arrival',observed)
    run.shot(label+'-direct-arrival',page)
    okay=arrived and observed['fullObservedText']==text and observed['anchorExists']==exists and '目前無法連線，請稍後重試。' not in body
    run.check(label+'-direct-complete-document',okay,seconds=observed['seconds'],anchorExists=observed['anchorExists'])
    if not okay:
        # Preserve the direct-entry failure before exercising ordinary recovery.
        open_note(page,RIVER)
        restored=editor(page).inner_text()
        run.dump('native/'+label+'-normal-list-recovery',{'fullExpectedText':text,'fullObservedText':restored,'url':page.url})
        run.check(label+'-normal-list-complete-document',restored==text)
        run.shot(label+'-normal-list-recovery',page)
    return okay

def replace_document(context,page,before,block):
    text=('河岸修繕工作坊：下一次現場安排。每一位來訪者先說明物件的用途、受損經過與想保留的細節，接待桌記錄聯絡方式、約定日期和可接受的處理範圍。'
          '木工桌靠近西側入口，縫補桌保留完整走道，電器測試與飲水區分開。志工先確認工具、照明、手套與標示，再把原始照片放在對應物件旁。'
          'When the workshop opens, ask each visitor what they want to keep about the object before deciding which repair method to use. '
          'Record the original condition, the agreed work, the parts that still need to be ordered, and the person responsible for the next conversation. '
          'The intake team should keep the wide passage clear, carry large pieces with two people, and return each original drawing to the visitor after recording the agreed details. '
          'For the wooden chair, check the joint movement and the west entrance width before moving it to the repair bench. '
          'For the canvas bag, keep the original seam photograph beside the material list and ask the owner which marks they want preserved. '
          'For the desk lamp, write down the observed symptom and leave the electrical inspection to the assigned qualified volunteer. '
          'After each session, save the complete notes, keep the original attachments, and record one concrete next action with a date and an owner. '
          'Mina will confirm the intake table position. Yu will bring the complete fabric samples. Alex will check that the storage labels match the items on the shelves. '
          'The final walk-through begins at the entrance, follows the visitor route, and ends at the return desk so unfinished work is easy to find the following morning.')
    context.grant_permissions(['clipboard-read','clipboard-write'],origin=page.url.split('?')[0].rstrip('/'))
    field=editor(page)
    field.click()
    page.keyboard.press('Control+a')
    page.evaluate('(text)=>navigator.clipboard.writeText(text)',text)
    page.keyboard.press('Control+v')
    page.wait_for_function("(text)=>document.querySelector('[contenteditable=true]')?.innerText===text",arg=text)
    typed=field.inner_text()
    page.keyboard.press('Control+z')
    undone=field.inner_text()
    page.keyboard.press('Control+Shift+z')
    redone=field.inner_text()
    run.dump('native/full-native-replacement-undo-redo',{'original':before,'clipboard':text,'typed':typed,'undo':undone,'redo':redone})
    assert run.check('full-native-replacement-undo-redo',typed==text and undone==before and redone==text)
    # Ctrl+S is followed immediately by real reload, without an autosave wait.
    page.keyboard.press('Control+s')
    page.reload(wait_until='domcontentloaded')
    page.wait_for_function("(text)=>document.querySelector('[contenteditable=true]')?.innerText===text",arg=text,timeout=30000)
    page.get_by_role('button',name='已同步',exact=True).wait_for(timeout=45000)
    absent=not page.locator('.bn-editor [data-id="'+block+'"]').count()
    run.dump('native/rewritten-anchor-state',{'url':page.url,'originalBlock':block,'originalBlockAbsent':absent,'fullText':editor(page).inner_text()})
    assert run.check('old-real-anchor-removed-by-complete-rewrite',absent)
    run.shot('online-rewritten-document-stale-anchor',page)
    return text

try:
    base=run.start('main')
    context,page,profile=run.browser('main')
    import_workspace(run,page,base,FIXTURE,'initial')
    route=search_note(run,page)
    valid_url=route['url']
    valid_text=route['fullEditorText']
    block=route['block']
    prepare_offline(run,page,'valid')
    valid_baseline=export_workspace(run,page,'valid-online-baseline')
    compare_initial_import(run,valid_baseline)
    original_bytes(run,FIXTURE,valid_baseline,'initial-import')
    unchanged_archive_members(run,FIXTURE,valid_baseline,'initial-import')
    run.close_browser('main')
    run.stop('main')

    context,page,_=run.browser('valid-cold',profile=profile,offline=True)
    valid_result=cold_open(page,valid_url,valid_text,block,True,'valid-cold')
    visible_originals(run,page,'valid-cold')
    capture_draft(run,page,original,'valid-cold')
    valid_offline=export_workspace(run,page,'valid-cold-full')
    compare_workspace(run,valid_baseline,valid_offline,'valid-cold')
    original_bytes(run,valid_baseline,valid_offline,'valid-cold')
    unchanged_archive_members(run,valid_baseline,valid_offline,'valid-cold')
    run.close_browser('valid-cold')

    base=run.start('main')
    context,page,_=run.browser('rewrite',profile=profile)
    page.goto(valid_url,wait_until='domcontentloaded')
    page.wait_for_function("(text)=>document.querySelector('[contenteditable=true]')?.innerText===text",arg=valid_text,timeout=30000)
    replacement=replace_document(context,page,valid_text,block)
    stale_url=page.url
    assert page.evaluate("new URLSearchParams(location.search).get('block')")==block
    prepare_offline(run,page,'stale')
    stale_baseline=export_workspace(run,page,'stale-online-baseline')
    compare_workspace(run,valid_baseline,stale_baseline,'full-rewrite',edited_note=RIVER)
    original_bytes(run,valid_baseline,stale_baseline,'full-rewrite')
    run.close_browser('rewrite')
    run.stop('main')

    context,page,_=run.browser('stale-cold',profile=profile,offline=True)
    stale_result=cold_open(page,stale_url,replacement,block,False,'stale-cold')
    visible_originals(run,page,'stale-cold')
    # Return through the original stale URL to exercise the exact saved route again.
    page.goto(stale_url,wait_until='domcontentloaded')
    if args.version=='candidate':
        page.wait_for_function("(text)=>document.querySelector('[contenteditable=true]')?.innerText===text",arg=replacement,timeout=12000)
    else:
        try:editor(page).wait_for(timeout=12000)
        except Exception:open_note(page,RIVER)
    field=editor(page)
    field.click()
    page.keyboard.press('Control+End')
    appended=' Next save: confirm the original chair photograph with Mina before the morning setup.'
    page.keyboard.type(appended,delay=2)
    final_text=replacement+appended
    typed=field.inner_text()
    page.keyboard.press('Backspace')
    deleted=field.inner_text()
    page.keyboard.press('Control+z')
    undone=field.inner_text()
    page.keyboard.press('Control+Shift+z')
    redone=field.inner_text()
    page.keyboard.press('Control+z')
    retained=field.inner_text()
    run.dump('native/offline-next-save-undo-redo',{'before':replacement,'append':appended,'typed':typed,'deleted':deleted,'undo':undone,'redo':redone,'retained':retained})
    assert run.check('offline-next-save-native-undo-redo',typed==final_text and deleted==final_text[:-1] and undone==final_text and redone==deleted and retained==final_text)
    page.keyboard.press('Control+s')
    page.reload(wait_until='domcontentloaded')
    page.wait_for_function("(text)=>document.querySelector('[contenteditable=true]')?.innerText===text",arg=final_text,timeout=30000)
    run.shot('offline-next-save-immediate-reload',page)
    run.check('offline-next-save-immediate-reload',editor(page).inner_text()==final_text)
    offline_final=export_workspace(run,page,'offline-final')
    compare_workspace(run,stale_baseline,offline_final,'offline-next-save',edited_note=RIVER)
    original_bytes(run,stale_baseline,offline_final,'offline-next-save')
    capture_draft(run,page,original,'stale-cold')
    run.close_browser('stale-cold')

    restore_base=run.start('restored',run.port+4)
    context,page,_=run.browser('restored')
    import_workspace(run,page,restore_base,offline_final,'restored')
    restored=export_workspace(run,page,'restored-full')
    compare_workspace(run,offline_final,restored,'empty-native-restore')
    original_bytes(run,offline_final,restored,'empty-native-restore')
    unchanged_archive_members(run,offline_final,restored,'empty-native-restore')
    open_note(page,RIVER)
    run.check('restored-full-rewritten-note',editor(page).inner_text()==final_text)
    capture_draft(run,page,original,'restored')
    visible_originals(run,page,'restored')
    run.shot('restored-native-workspace',page)
    run.check('no-page-errors',not run.report['pageErrors'],errors=run.report['pageErrors'])
    run.report.update(complete=True,validAnchorColdDirect=valid_result,staleAnchorColdDirect=stale_result,onlineValidURL=valid_url,onlineStaleURL=stale_url)
except Exception as error:
    run.report['fatal']={'error':str(error),'traceback':traceback.format_exc()}
    run.event('fatal',error=str(error))
finally:
    run.close()
run.report['passed']=run.report['complete'] and all(item['passed'] for item in run.report['checks']) and not run.report.get('cleanupErrors')
run.flush()
print('KANSO226_NATIVE_REPLAY '+json.dumps({'case':run.label,'complete':run.report['complete'],'passed':run.report['passed'],'failedChecks':[item['name'] for item in run.report['checks'] if not item['passed']],'report':str(run.ev/'report.json')},ensure_ascii=False),flush=True)
raise SystemExit(0 if run.report['complete'] and (args.version=='before' or run.report['passed']) else 1)
