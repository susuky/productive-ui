#!/usr/bin/env python3
"""Labelled timing probe: hold one real sync-read response, never alter its payload."""
from pathlib import Path
import argparse, json, sys, time, traceback
sys.path.insert(0,'/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-draft-225')
from replay_support import *
from replay_ui import *

parser=argparse.ArgumentParser()
parser.add_argument('version',choices=['before','candidate'])
parser.add_argument('--attempt',default='timing-probe-1')
parser.add_argument('--port',type=int)
args=parser.parse_args()
run=Run(args.version,args.attempt,args.port or (24590 if args.version=='before' else 24591))
run.report['mode']='timing-probe-held-real-sync-read-response'
gate={'armed':False,'held':None,'released':False}
def intercept(route):
    url=route.request.url
    if gate['armed'] and gate['held'] is None and route.request.method=='GET' and ('/v1/sync/pull?' in url or '/v1/sync/snapshot' in url):
        response=route.fetch()
        gate['held']=(route,response)
        run.event('timing-probe-holding-real-sync-response',url=url,status=response.status,payloadChanged=False)
        # Returning without fulfilment leaves this request pending; normal UI remains operable.
        return
    route.continue_()
def release():
    gate['armed']=False
    if gate['held'] and not gate['released']:
        route,response=gate['held']
        route.fulfill(response=response)
        gate['released']=True
        run.event('timing-probe-original-response-released',payloadChanged=False)
try:
    origin=run.start_server('probe',run.port)
    context,page,_=run.browser('probe')
    context.route('**/v1/sync/**',intercept)
    run.sign_in(page,origin,'probe','atlas225-'+run.label)
    backup_page(page)
    page.get_by_text('Restore from complete backup',exact=True).click()
    page.locator('.backup-bundles input[type=file]').set_input_files(str(FIXTURE))
    confirm=page.get_by_role('button',name='Confirm or resume restore',exact=True)
    confirm.wait_for()
    gate['armed']=True
    confirm.click()
    until=time.monotonic()+40
    while gate['held'] is None and time.monotonic()<until:
        page.wait_for_timeout(50)
    assert gate['held'] is not None, 'No sync-read response was intercepted; this probe did not establish its timing condition'
    completed=page.get_by_text('Restored 91 records and 3 attachments.',exact=True)
    # Let the React publication settle while the actual sync response remains held.
    page.wait_for_timeout(100)
    visible=completed.is_visible()
    run.dump('native/completion-with-sync-held',{'completedVisible':visible,'syncResponseHeld':True,'syncPayloadChanged':False,'mode':run.report['mode']})
    run.shot('completion-with-sync-held',page)
    if args.version=='before':
        run.check('before-publishes-completion-before-sync-read',visible)
        if visible:page.locator('.sidebar a[href="#/train"]').click()
        release()
        if not visible:
            completed.wait_for(timeout=30000)
            page.locator('.sidebar a[href="#/train"]').click()
    else:
        run.check('candidate-keeps-completion-pending-during-sync-read',not visible)
        release()
        completed.wait_for(timeout=30000)
        page.locator('.sidebar a[href="#/train"]').click()
    context.unroute('**/v1/sync/**',intercept)
    open_draft(page)
    original=copy.deepcopy(draft(unpack_native(FIXTURE)))
    recovered=inspect_form(run,page,original,'timing-probe-draft')
    if args.version=='before':
        run.report['beforeMissingDraftAfterEarlyExit']=not recovered
    else:
        run.check('candidate-draft-ready-on-completion',recovered)
    close_form(page)
    run.report['complete']=True
except Exception as error:
    run.report['fatal']={'error':str(error),'traceback':traceback.format_exc()}
    run.event('fatal',error=str(error))
finally:
    try:release()
    except Exception as error:run.report['releaseError']=str(error)
    run.close()
before_evidence=run.report.get('beforeMissingDraftAfterEarlyExit',False) and any(item['name']=='before-publishes-completion-before-sync-read' and item['passed'] for item in run.report['checks'])
run.report['passed']=run.report['complete'] and (before_evidence if args.version=='before' else all(item['passed'] for item in run.report['checks']))
run.flush()
print('ATLAS225_TIMING_PROBE '+json.dumps({'case':run.label,'complete':run.report['complete'],'passed':run.report['passed'],'report':str(run.ev/'report.json')},ensure_ascii=False),flush=True)
raise SystemExit(0 if run.report['passed'] else 1)
