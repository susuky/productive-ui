#!/usr/bin/env python3
"""Isolated causal probe. Hold one real post-import sync READ response; preserve its payload."""
from pathlib import Path
from datetime import datetime, timezone
import argparse, copy, importlib.util, json, re, sys, time, traceback
sys.path.insert(0,'/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-draft-225')
from replay_support import *
_spec=importlib.util.spec_from_file_location('atlas225_probe_ui',DOC/'replay_ui-qualified.py')
_ui=importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_ui)
# Reuse only normal UI navigation, attachment and form-close helpers.
backup_page=_ui.backup_page
open_draft=_ui.open_draft
close_form=_ui.close_form
all_originals=_ui.all_originals

parser=argparse.ArgumentParser()
parser.add_argument('version',choices=['before','candidate'])
parser.add_argument('--attempt',default='causal-2')
parser.add_argument('--port',type=int)
args=parser.parse_args()
run=Run(args.version,args.attempt,args.port or (24610 if args.version=='before' else 24611))
run.report.update(mode='causal-probe-held-real-post-import-sync-response',entry='timing-probe-first-status.py',normalReplay=False,modifiedResponseBodies=False)
source=unpack_native(FIXTURE)
expected_draft=copy.deepcopy(draft(source))
gate={'armed':False,'held':None,'released':False,'owner':None,'info':None}
message='Restored 91 records and 3 attachments.'

def intercept(route):
    url=route.request.url
    is_read=route.request.method=='GET' and ('/v1/sync/pull?' in url or '/v1/sync/snapshot' in url)
    if not gate['armed'] or gate['held'] is not None or not is_read:
        route.continue_()
        return
    response=route.fetch()
    body=response.json()
    rows=body.get('records',[]) if '/snapshot' in url else [item.get('row',{}) for item in body.get('changes',[])]
    # Hold only a response that actually contains the imported native program.
    # Empty bootstrap/background sync responses pass through unchanged.
    imported=any(row.get('id')==PROGRAM and row.get('kind')=='training_blocks' for row in rows)
    if not imported:
        route.fulfill(response=response)
        return
    gate['held']=(route,response)
    gate['owner']=route.request.headers.get('x-atlas-account')
    gate['heldAtMs']=time.monotonic()*1000
    gate['info']={'url':url,'status':response.status,'recordRowsInResponse':len(rows),'containsImportedProgram':True,'owner':gate['owner'],'receivedAt':datetime.now(timezone.utc).isoformat(),'payloadChanged':False}
    run.dump('held-sync-response-info',gate['info'])
    run.event('probe-hold-real-post-import-sync-read',**gate['info'])
    # The browser request remains pending. No fulfilment, abort, payload edit or DB write.
def release():
    gate['armed']=False
    if gate['held'] and not gate['released']:
        route,response=gate['held']
        route.fulfill(response=response)
        gate['released']=True
        gate['heldForMs']=time.monotonic()*1000-gate['heldAtMs']
        run.event('probe-release-original-sync-response',heldForMs=gate['heldForMs'],payloadChanged=False)

def local_playback_state(page,label):
    owner=gate['owner']
    assert owner, 'The held native sync request did not identify its account'
    result=page.evaluate("""async ({owner,sourceId,media})=>{
      const name='atlas-v1-'+owner;
      const known=(await indexedDB.databases()).some(item=>item.name===name);
      if(!known)throw Error('Owned repository does not exist');
      const db=await new Promise((resolve,reject)=>{
        const request=indexedDB.open(name);
        request.onsuccess=()=>resolve(request.result);
        request.onerror=()=>reject(request.error);
        request.onupgradeneeded=()=>{request.transaction.abort();reject(Error('Readonly observation cannot create a repository'));};
      });
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction(['meta','records'],'readonly');
        const store=tx.objectStore('meta');
        const read=key=>new Promise((ok,fail)=>{const request=store.get(key);request.onsuccess=()=>ok(request.result?.value);request.onerror=()=>fail(request.error);});
        const count=new Promise((ok,fail)=>{const request=tx.objectStore('records').count();request.onsuccess=()=>ok(request.result);request.onerror=()=>fail(request.error);});
        const pending=Promise.all([
          read('plan-form:v1:'+owner+':'+sourceId),
          count,
          ...media.flatMap(id=>[read('media:'+id+':state'),read('media:'+id+':0')])
        ]);
        let values;
        pending.then(result=>{values=result;}).catch(reject);
        tx.oncomplete=()=>{
          db.close();
          const attachments=media.map((id,index)=>({id,state:values[2+index*2]??null,firstChunkBytes:typeof values[3+index*2]==='string'?atob(values[3+index*2]).length:0}));
          resolve({database:name,readOnly:true,recordCount:values[1],draft:values[0]??null,attachments});
        };
        tx.onerror=()=>{db.close();reject(tx.error);};
      });
    }""",{'owner':owner,'sourceId':expected_draft['sourceId'],'media':[item['id'] for item in MEDIA]})
    mapped=copy.deepcopy(expected_draft)
    mapped['ownerId']=owner
    result['originalDraftDifferences']=all_differences(mapped,result['draft'])
    result['originalDraftExact']=not result['originalDraftDifferences']
    result['allPlaybackChunksReady']=all(row['firstChunkBytes']==len(source['entries'][row['id']]['bytes']) for row in result['attachments'])
    result['sourceNoteCharacters']=len(expected_draft['fields']['note'])
    result['online']=page.evaluate('navigator.onLine')
    run.dump('native/'+label+'-readonly-playback-state',result)
    run.event('observe-owned-readonly-repository',label=label,records=result['recordCount'],originalDraftExact=result['originalDraftExact'],playbackChunksReady=result['allPlaybackChunksReady'])
    return result

def inspect_basic_draft(page,label):
    open_draft(page)
    form=page.locator('.plan-form')
    details=form.locator('details.plan-metadata')
    if details.get_attribute('open') is None:details.locator(':scope > summary').click()
    actual={
        'name':form.locator('input[name=name]').input_value(),
        'note':form.locator('textarea[name=note]').input_value(),
        'exerciseIds':form.locator('.plan-target-card input[name^=exercise]').evaluate_all('(nodes)=>nodes.map(node=>node.value)'),
        'entryKeys':form.locator('.plan-target-card').evaluate_all('(nodes)=>nodes.map(node=>node.dataset.entryKey)'),
        'online':page.evaluate('navigator.onLine'),
    }
    expected={'name':expected_draft['fields']['name'],'note':expected_draft['fields']['note'],'exerciseIds':[entry['exerciseId'] for entry in expected_draft['entries']],'entryKeys':[entry['key'] for entry in expected_draft['entries']]}
    actual['expected']=expected
    actual['originalDraftExact']=all(actual[key]==value for key,value in expected.items())
    run.dump('native/'+label+'-full-basic-draft',actual)
    run.shot(label,page)
    close_form(page)
    return actual

try:
    origin=run.start_server('probe',run.port)
    context,page,profile=run.browser('probe')
    context.route('**/v1/sync/**',intercept)
    run.sign_in(page,origin,'probe','atlas225-'+run.label)
    backup_page(page)
    page.get_by_text('Restore from complete backup',exact=True).click()
    page.locator('.backup-bundles input[type=file]').set_input_files(str(FIXTURE))
    confirm=page.get_by_role('button',name='Confirm or resume restore',exact=True)
    confirm.wait_for()
    page.evaluate("""message=>{
      window.__atlas225Probe={message,firstCompletedAt:null,leftAt:null};
      const observer=new MutationObserver(()=>{
        if([...document.querySelectorAll('.backup-bundles [role=status]')].some(node=>(node.textContent.trim()===message || node.textContent.trim().startsWith('Completed ·')))){
          window.__atlas225Probe.firstCompletedAt=performance.timeOrigin+performance.now();observer.disconnect();
        }
      });
      observer.observe(document.body,{subtree:true,childList:true,characterData:true});
      window.addEventListener('hashchange',()=>{
        if(location.hash==='#/train'&&window.__atlas225Probe.leftAt===null)window.__atlas225Probe.leftAt=performance.timeOrigin+performance.now();
      });
    }""",message)
    gate['armed']=True
    confirm.click()
    until=time.monotonic()+40
    while gate['held'] is None and time.monotonic()<until:
        page.wait_for_timeout(50)
    assert gate['held'] is not None, 'No real sync response containing the native program was held'
    # A labelled timing condition only; this interval is absent from every normal replay.
    page.wait_for_timeout(100)
    completed=page.locator('.backup-bundles [role=status]').filter(has_text=re.compile(r'^Completed(?:\s|$)|^'+re.escape(message)+r'$')).first
    completion_while_held=completed.is_visible()
    held_state=local_playback_state(page,'while-sync-response-held')
    run.shot('while-sync-response-held',page)
    run.dump('native/causal-boundary',{'completedVisibleWhileSyncHeld':completion_while_held,'rawResponse':gate['info'],'ownedRepository':held_state,'normalReplay':False,'addedCondition':'One real post-import sync-read response remains pending, unchanged'})
    if args.version=='before':
        run.check('before-completes-before-local-hydration',completion_while_held and not held_state['originalDraftExact'] and not held_state['allPlaybackChunksReady'])
        if completion_while_held:
            page.locator('.sidebar a[href="#/train"]').click()
            page.wait_for_url('**/#/train')
        release()
        if not completion_while_held:
            completed.wait_for(timeout=30000)
            page.locator('.sidebar a[href="#/train"]').click()
    else:
        run.check('candidate-waits-for-local-hydration',not completion_while_held and not held_state['originalDraftExact'] and not held_state['allPlaybackChunksReady'])
        release()
        completed.wait_for(timeout=30000)
        page.locator('.sidebar a[href="#/train"]').click()
    page.wait_for_url('**/#/train')
    context.unroute('**/v1/sync/**',intercept)
    # Wait for the normal native record sync/view, never for draft/media hydration.
    _ui.open_program(page)
    post_state=local_playback_state(page,'after-native-completion-navigation')
    timing=page.evaluate('window.__atlas225Probe')
    timing.update(heldForMs=gate['heldForMs'],addedLatency=True,payloadChanged=False)
    run.dump('native/completion-navigation-timing',timing)
    run.check('native-records-restored',post_state['recordCount']==source['manifest']['recordCount'])
    online_exact=all_originals(run,page,origin,source,'probe-online')
    run.check('native-online-originals-exact',online_exact)
    page.goto(origin+'/#/overview',wait_until='domcontentloaded')
    page.locator('.sidebar').wait_for()
    page.wait_for_function('!!navigator.serviceWorker.controller',timeout=30000)
    page.goto('about:blank')
    run.close_browser('probe')
    server_stop=run.stop_server('probe')
    context,page,_=run.browser('probe-cold',profile=profile,offline=True)
    page.goto(origin+'/#/overview',wait_until='domcontentloaded')
    page.locator('.sidebar').wait_for()
    run.check('whole-browser-server-cold-offline',not page.evaluate('navigator.onLine') and not port_open(run.port))
    cold_state=local_playback_state(page,'whole-cold-before-opening-draft')
    cold_draft=inspect_basic_draft(page,'whole-cold-native-draft')
    offline_exact=all_originals(run,page,origin,source,'probe-whole-cold-offline')
    media_checks={item['name']:item for item in run.report['checks']}
    offline_names=['probe-whole-cold-offline-'+scope+'-original' for scope in ('workout','set','exercise')]
    all_offline_unavailable=all(name in media_checks and media_checks[name]['passed'] is False and media_checks[name].get('reason')=='Original unavailable' for name in offline_names)
    if args.version=='before':
        causal=completion_while_held and not held_state['originalDraftExact'] and not held_state['allPlaybackChunksReady'] and post_state['recordCount']==91 and not post_state['originalDraftExact'] and not post_state['allPlaybackChunksReady'] and online_exact and not cold_draft['originalDraftExact'] and not cold_state['originalDraftExact'] and not cold_state['allPlaybackChunksReady'] and all_offline_unavailable
        run.check('before-matches-both-observed-symptoms-after-early-completion',causal)
    else:
        causal=not completion_while_held and post_state['recordCount']==91 and post_state['originalDraftExact'] and post_state['allPlaybackChunksReady'] and online_exact and cold_state['originalDraftExact'] and cold_state['allPlaybackChunksReady'] and cold_draft['originalDraftExact'] and offline_exact
        run.check('candidate-completion-retains-draft-and-cold-originals',causal)
    run.report.update(complete=True,causalResult=causal,completionVisibleWhileHeld=completion_while_held,heldForMs=gate['heldForMs'],onlineOriginalsExact=online_exact,offlineOriginalsExact=offline_exact,allOfflineOriginalsExplicitlyUnavailable=all_offline_unavailable,wholeBrowserClosed=True,ownedServerStop=server_stop)
except Exception as error:
    run.report['fatal']={'error':str(error),'traceback':traceback.format_exc()}
    for name,ctx in list(run.contexts.items()):
        for current_page in ctx.pages:
            if not current_page.is_closed():
                try:run.shot('fatal-'+name,current_page)
                except Exception:pass
    run.event('fatal',error=str(error))
finally:
    try:release()
    except Exception as error:run.report['releaseError']=str(error)
    run.close()
run.report['passed']=run.report['complete'] and bool(run.report.get('causalResult')) and not run.report['pageErrors'] and all(stage['completed'] for stage in run.report['stages'])
run.flush()
print('ATLAS225_CAUSAL_PROBE '+json.dumps({'case':run.label,'complete':run.report['complete'],'passed':run.report['passed'],'addedSyncResponseLatency':True,'responsePayloadChanged':False,'report':str(run.ev/'report.json')},ensure_ascii=False),flush=True)
raise SystemExit(0 if run.report['passed'] else 1)
