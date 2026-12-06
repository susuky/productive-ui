from pathlib import Path
from datetime import datetime, timezone
import argparse
import difflib
import json
import traceback
from playwright.sync_api import sync_playwright

ROOT=Path.cwd()
EV=ROOT/'evidence/v08/coffee-refinement-63'
ART=ROOT/'.artifacts/coffee-refinement-63'
ORIGINAL=ROOT/'evidence/v08/ordinary-cold-46'
R19=ROOT/'docs/studies/current-input/new-product/refinement-19/app'
R20=ROOT/'docs/studies/current-input/new-product/refinement-20/app'
CANONICAL=ROOT/'docs/apps/coffee-notes'
BASE='http://127.0.0.1:19544/apps/coffee-notes/'
BROWSER='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
KEY='aftertaste.notes.v1'
parser=argparse.ArgumentParser()
parser.add_argument('--run-label',default='offline1')
args=parser.parse_args()
RUN=EV/args.run_label
PROFILE=ART/args.run_label
if RUN.exists() or PROFILE.exists():
    raise RuntimeError('Use a new run label to retain the existing evidence.')
RUN.mkdir(parents=True)
PROFILE.parent.mkdir(parents=True,exist_ok=True)

def dump(name,value):
    (RUN/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')

existing=json.loads((ORIGINAL/'coffee20-followup-comparison.json').read_text())
source=json.loads((ORIGINAL/'coffee20-native-export.json').read_text())
authored=json.loads((ORIGINAL/'authored-coffee.json').read_text())
expected=source['notes']
assert expected==existing['saved']
assert expected[0]['flavors']==[authored['flavor']]
assert all(c['equal'] for c in existing['field_checks'])
runtime=['index.html','app.js','styles.css','sw.js','mark.svg']
equality={f:(CANONICAL/f).read_text()==(R20/f).read_text() for f in runtime}
assert all(equality.values())
assert 'id="customFlavor" maxlength="24"' in (R19/'index.html').read_text()
assert 'id="customFlavor" maxlength="24"' not in (CANONICAL/'index.html').read_text()
patch=[]
for f in runtime:
    patch+=list(difflib.unified_diff((R19/f).read_text().splitlines(keepends=True),(R20/f).read_text().splitlines(keepends=True),fromfile='a/refinement-19/app/'+f,tofile='b/refinement-20/app/'+f))
(EV/'existing-refinement19-to20.diff').write_text(''.join(patch))
report={
 'startedAt':datetime.now(timezone.utc).isoformat(),
 'scope':'Supplement only: existing full authored entry/native transfer evidence is reused; canonical runtime already equals refinement 20.',
 'canonicalURL':BASE,'canonicalEqualsRefinement20':equality,
 'runtimeModified':False,
 'existingEvidence':{
  'path':'evidence/v08/ordinary-cold-46/coffee20-followup-comparison.json',
  'fieldChecks':existing['field_checks'],
  'savedEqualsReloaded':existing['saved']==existing['reloaded'],
  'savedEqualsFullBrowserReopened':existing['saved']==existing['fully_closed_and_reopened'],
  'savedEqualsFreshImported':existing['saved']==existing['imported_in_new_profile'],
  'savedEqualsExportNotes':existing['saved']==existing['native_export']['notes'],
  'savedEqualsReexportNotes':existing['saved']==existing['native_reexport']['notes'],
  'reloadDifferences':existing['reload_diffs'],'reopenDifferences':existing['reopen_diffs'],
  'importDifferences':existing['import_diffs'],'reexportDifferences':existing['reexport_diffs'],
  'originalScoreUnchanged':existing['original_score_unchanged'],
  'fullFlavorPreserved':existing['full_flavor_preserved']
 },
 'nativeKeys':list(expected[0]),'recordId':expected[0]['id'],'expectedNative':expected,
 'snapshots':{},'comparisons':{},'closures':[],'pageErrors':[]
}
contexts=[]
pw=None

def record(name):
    dump('report.json',report)
    print(json.dumps({'event':name,'run':str(RUN.relative_to(ROOT))},ensure_ascii=False),flush=True)

def launch(offline=False):
    c=pw.chromium.launch_persistent_context(str(PROFILE),executable_path=BROWSER,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'],viewport={'width':1440,'height':1000},locale='zh-TW',timezone_id='UTC')
    contexts.append(c)
    c.set_default_timeout(15000)
    c.set_offline(offline)
    p=c.pages[0] if c.pages else c.new_page()
    p.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
    return c,p

def close(c,label):
    browser=c.browser
    c.close()
    contexts.remove(c)
    value={'label':label,'contextClosed':True,'browserConnectedAfterClose':browser.is_connected() if browser else None}
    report['closures'].append(value)
    assert value['browserConnectedAfterClose'] is False
    record('full-browser-close')

def snapshot(p,name):
    actual=p.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",KEY)
    value={'url':p.url,'native':actual,'visibleFlavor':p.locator('#noteDetail .taste-tag').all_inner_texts(),'selectedId':p.locator('#noteDetail [data-edit]').first.get_attribute('data-edit')}
    report['snapshots'][name]=value
    differences=[]
    for i,(a,b) in enumerate(zip(expected,actual)):
        for key in sorted(set(a)|set(b)):
            if a.get(key)!=b.get(key):differences.append({'record':i,'field':key,'expected':a.get(key),'actual':b.get(key)})
    if len(expected)!=len(actual):differences.append({'field':'recordCount','expected':len(expected),'actual':len(actual)})
    report['comparisons'][name]={'allFieldsEqual':expected==actual,'differences':differences}
    dump(name+'.json',value)
    assert expected==actual,json.dumps(differences,ensure_ascii=False)
    assert value['visibleFlavor']==[authored['flavor']]
    assert value['selectedId']==expected[0]['id']
    p.screenshot(path=str(RUN/(name+'.jpg')),type='jpeg',quality=85,animations='disabled')
    record(name)
    return actual

try:
    pw=sync_playwright().start()
    c,p=launch()
    p.goto(BASE,wait_until='load')
    report['freshProfileStorageBeforeImport']=p.evaluate("(key)=>localStorage.getItem(key)",KEY)
    assert report['freshProfileStorageBeforeImport'] is None
    p.locator('#dataMenu summary').click()
    with p.expect_file_chooser() as chooser:p.locator('#importNotes').click()
    chooser.value.set_files(str(ORIGINAL/'coffee20-native-export.json'))
    p.wait_for_function("document.getElementById('importFile').value===''&&document.getElementById('appStatus').textContent.includes('已匯入 1 杯')")
    p.locator('#noteList [data-open="'+expected[0]['id']+'"]').click()
    snapshot(p,'canonical-online-import')
    p.evaluate('navigator.serviceWorker.ready')
    p.wait_for_function('navigator.serviceWorker.controller!==null')
    report['serviceWorker']=p.evaluate("({controller:navigator.serviceWorker.controller.scriptURL})")
    saved_url=p.url
    close(c,'canonical-online-full-close')
    c,p=launch(offline=True)
    report['offlineInitialURL']=p.url
    assert p.url=='about:blank'
    response=p.goto(saved_url,wait_until='load')
    report['offlineNavigation']={'offlineSetBeforeFirstNavigation':True,'status':response.status,'fromServiceWorker':response.from_service_worker}
    assert response.from_service_worker and response.status==200
    snapshot(p,'canonical-offline-full-reopen')
    report['outsideScopeProbe']=p.evaluate("async()=>{try{await fetch('/coffee63-network-probe',{cache:'no-store'});return {failed:false}}catch(e){return {failed:true,error:e.message}}}")
    assert report['outsideScopeProbe']['failed']
    close(c,'canonical-offline-full-close')
    assert not report['pageErrors']
    report['outcome']='passed'
    record('offline-continuity-passed')
except Exception as error:
    report['outcome']='failed'
    report['failure']={'error':str(error),'traceback':traceback.format_exc()}
    (RUN/'failure.txt').write_text(traceback.format_exc())
    record('failure')
    raise
finally:
    for c in list(contexts):
        try:close(c,'finally-owned-browser')
        except Exception as error:report['closures'].append({'error':str(error)})
    if pw:pw.stop()
    report['finishedAt']=datetime.now(timezone.utc).isoformat()
    dump('report.json',report)
