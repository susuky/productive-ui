#!/usr/bin/env python3
"""Before/candidate native replay. All runtimes, profiles, exports and evidence belong to225."""
from pathlib import Path
import argparse, copy, json, sys, traceback
sys.path.insert(0,'/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-draft-225')
from replay_support import *
import importlib.util
_ui_spec=importlib.util.spec_from_file_location('atlas225_replay_ui_qualified','/home/nvidia/ping/productive-ui/docs/reviews/v08/release-checks/integration-231/atlas-replay-ui-qualified.py')
_ui_module=importlib.util.module_from_spec(_ui_spec)
_ui_spec.loader.exec_module(_ui_module)
globals().update({name:value for name,value in vars(_ui_module).items() if not name.startswith('_')})

parser=argparse.ArgumentParser()
parser.add_argument('version',choices=['before','candidate'])
parser.add_argument('--attempt',default='normal-2')
parser.add_argument('--port',type=int)
args=parser.parse_args()
port=args.port or (24586 if args.version=='before' else 24587)
run=Run(args.version,args.attempt,port)
run.report.update(replayEntry='native-replay-qualified.py',uiHelper='replay_ui-qualified.py')
source=unpack_native(FIXTURE)
original_draft=copy.deepcopy(draft(source))
pending_export=None
committed_export=None
initial_export=None
try:
    origin=run.start_server('main',port)
    context,page,profile=run.browser('main')
    run.sign_in(page,origin,'main','atlas225-'+run.label)
    restore_and_leave(run,page,FIXTURE,'initial')
    open_draft(page)
    first_draft=inspect_form(run,page,original_draft,'initial-immediate-draft')
    close_form(page)
    run.attempt('week2-continuity',lambda:inspect_week_two(run,page,'initial'),page)
    online_originals=all_originals(run,page,origin,source,'online')
    # The first cold check precedes any manual native export or draft edits.
    page.goto(origin+'/#/overview',wait_until='domcontentloaded')
    page.locator('.sidebar').wait_for()
    page.wait_for_function('!!navigator.serviceWorker.controller',timeout=30000)
    run.shot('before-whole-browser-stop',page)
    page.goto('about:blank')
    run.close_browser('main')
    shutdown=run.stop_server('main')
    run.dump('whole-cold-boundary',{'oldPersistentContextClosed':True,'server':shutdown,'newBrowserOfflineBeforeFirstNavigation':True,'manualExportBeforeCold':False})
    context,page,_=run.browser('cold',profile=profile,offline=True)
    page.goto(origin+'/#/overview',wait_until='domcontentloaded')
    page.locator('.sidebar').wait_for()
    run.check('whole-cold-offline-home',not page.evaluate('navigator.onLine') and not port_open(port))
    run.shot('whole-cold-offline-home',page)
    open_draft(page)
    cold_draft=inspect_form(run,page,original_draft,'whole-cold-original-draft')
    close_form(page)
    offline_originals=all_originals(run,page,origin,source,'whole-cold-offline')
    initial_export=run.attempt('cold-initial-native-export',lambda:export_native(run,page,'cold-initial'),page)
    if initial_export:
        compare_native(run,source,initial_export[1],'cold-initial-full-source')
    if cold_draft:
        pending=copy.deepcopy(original_draft)
        open_draft(page)
        inspect_form(run,page,pending,'offline-before-edit')
        appended='\nAtlas225: after arrival, check rack2 and keep the fifth repetition controlled.'
        pending['fields']['note']=append_with_undo_redo(run,page,pending['fields']['note'],appended,'offline-draft')
        first_key=pending['entries'][0]['key']
        page.locator('.plan-form input[name=weight0]').fill('62.5')
        page.locator('.plan-form input[name=count0]').fill('4')
        pending['fields']['weight'+first_key]='62.5'
        pending['fields']['count'+first_key]='4'
        close_form(page)
        page.reload(wait_until='domcontentloaded')
        open_draft(page)
        assert inspect_form(run,page,pending,'offline-edited-draft-reloaded')
        close_form(page)
        pending_export=export_native(run,page,'offline-pending')
        expected_pending=copy.deepcopy(source)
        header(expected_pending)['planDrafts'][0]['value']=copy.deepcopy(pending)
        compare_native(run,expected_pending,pending_export[1],'pending-full-native')
        open_draft(page)
        assert inspect_form(run,page,pending,'offline-before-first-save')
        save_form(page)
        page.reload(wait_until='domcontentloaded')
        open_saved_form(page,pending['fields']['name'])
        saved_expected=copy.deepcopy(pending)
        saved_expected['fields'].pop('programDay',None)
        assert inspect_form(run,page,saved_expected,'first-save-reloaded',strict_entry_keys=False)
        final_append='\nAtlas225: next saved revision keeps the same technique notes and original attachments.'
        note=page.locator('.plan-form textarea[name=note]')
        note.focus()
        page.keyboard.press('Control+End')
        page.keyboard.type(final_append)
        final_note=pending['fields']['note']+final_append
        assert run.check('next-save-full-note-input',note.input_value()==final_note)
        save_form(page)
        page.reload(wait_until='domcontentloaded')
        view_saved_note(run,page,pending['fields']['name'],final_note,'next-save-reloaded')
        committed_export=export_native(run,page,'offline-committed')
        verify_committed(run,source,committed_export[1],pending,final_note,'offline-committed')
    else:
        run.report['stages'].append({'name':'continue-and-save-original-draft','completed':False,'reason':'The native original draft was absent or changed. No replacement draft was manufactured.'})
        run.check('original-draft-available-for-continuation',False)
        run.flush()
    run.close_browser('cold')
    # Independent empty accounts exercise exported pending and committed native files.
    restores=[]
    if pending_export:restores.append(('pending',pending_export,copy.deepcopy(pending),None))
    if committed_export:restores.append(('committed',committed_export,None,final_note))
    if not restores and initial_export:restores.append(('before-observed',initial_export,None,None))
    for name,exported,expected_pending,note in restores:
        state='empty-'+name
        restore_origin=run.start_server(state,port+2)
        restore_context,restore_page,_=run.browser(state)
        try:
            run.sign_in(restore_page,restore_origin,state,'atlas225-'+run.label+'-'+name)
            restore_and_leave(run,restore_page,exported[0],'empty-'+name)
            if expected_pending:
                open_draft(restore_page)
                inspect_form(run,restore_page,expected_pending,'empty-pending-draft')
                close_form(restore_page)
            elif note:
                view_saved_note(run,restore_page,original_draft['fields']['name'],note,'empty-committed-note')
            all_originals(run,restore_page,restore_origin,source,'empty-'+name)
            restored_export=export_native(run,restore_page,'empty-'+name+'-reexport')
            compare_native(run,exported[1],restored_export[1],'empty-'+name+'-roundtrip')
        finally:
            run.close_browser(state)
            run.stop_server(state)
    run.check('no-uncaught-page-errors',not run.report['pageErrors'],errors=run.report['pageErrors'])
    run.report.update(complete=True,firstDraftExact=first_draft,coldDraftExact=cold_draft,onlineOriginalsExact=online_originals,offlineOriginalsExact=offline_originals,pendingExport=str(pending_export[0]) if pending_export else None,committedExport=str(committed_export[0]) if committed_export else None)
except Exception as error:
    for _name,_context in list(run.contexts.items()):
        for _page in _context.pages:
            if not _page.is_closed():
                try:run.shot('fatal-'+_name,_page)
                except Exception:pass
    run.report['fatal']={'error':str(error),'traceback':traceback.format_exc()}
    run.event('fatal',error=str(error))
    run.flush()
finally:
    run.close()
run.report['passed']=run.report['complete'] and all(item['passed'] for item in run.report['checks']) and all(stage['completed'] for stage in run.report['stages'])
_baseline_checks={'initial-immediate-draft-complete-form','whole-cold-original-draft-complete-form','whole-cold-offline-workout-original','whole-cold-offline-set-original','whole-cold-offline-exercise-original'}
run.report['baselineFailureObserved']=args.version=='before' and run.report['complete'] and any(item['name'] in _baseline_checks and not item['passed'] for item in run.report['checks'])
run.flush()
print('ATLAS225_NATIVE_REPLAY '+json.dumps({'case':run.label,'complete':run.report['complete'],'passed':run.report['passed'],'failedChecks':[item['name'] for item in run.report['checks'] if not item['passed']],'report':str(run.ev/'report.json')},ensure_ascii=False),flush=True)
raise SystemExit(0 if run.report['complete'] and (args.version=='before' or run.report['passed']) else 1)
