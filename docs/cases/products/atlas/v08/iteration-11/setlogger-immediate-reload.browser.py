"""An explicit set recording survives reloading the same tab before its async write returns.
Use a synthetic developer account on the local test service; never the normal user's account.
"""
import json, os
from pathlib import Path
from urllib.parse import urlparse
from uuid import uuid4
from playwright.sync_api import sync_playwright, expect
ROOT = Path(__file__).resolve().parents[1]
setup = json.loads(Path(os.environ.get('ATLAS_TEST_SETUP', ROOT / '.artifacts/v08/acceptance-probe/atlas-login.json')).read_text())
base = os.environ.get('ATLAS_TEST_URL', setup['baseUrl']).rstrip('/')
assert urlparse(base).hostname in ('localhost','127.0.0.1','::1')
assert 'Atlas V08' in setup['name'], 'Use a dedicated synthetic account'
out = Path(os.environ['ATLAS_TEST_OUTPUT']); out.mkdir(parents=True, exist_ok=True)
result = {'checks': [], 'errors': [], 'cleanup': []}
def persist(): (out/'results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,channel='chrome')
    context=browser.new_context(storage_state=setup['state'],viewport={'width':390,'height':640},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
    p=context.new_page(); p.clock.set_fixed_time(setup['at']); p.set_default_timeout(20000)
    p.on('pageerror', lambda error: result['errors'].append(str(error)))
    created=[]
    def write(kind,data,previous=None,remove=False):
        csrf=p.request.get(base+'/v1/auth/session').json()['csrf']
        entity=previous['id'] if previous else str(uuid4())
        response=p.request.post(base+'/v1/records/'+kind,headers={'x-csrf-token':csrf},data={'action':'delete' if remove else 'put','schemaVersion':1,'opId':str(uuid4()),'entityId':entity,'baseRevision':previous['revision'] if previous else 0,'data':data})
        body=response.json()
        assert response.ok and body.get('status')=='applied', str(body)[:800]
        if not previous: created.append((kind,entity))
        return body['row']
    def records(kind):
        response=p.request.get(base+'/v1/records/'+kind+'?limit=500'); assert response.ok
        return response.json()
    def sync():
        p.goto(base+'/#/overview')
        expect(p.locator('.today-workout')).to_be_visible(timeout=45000)
        device=p.get_by_role('button',name='裝置與同步',exact=True)
        if device.is_visible():
            device.click()
            dialog=p.get_by_role('dialog')
            dialog.get_by_role('button',name='立即同步',exact=True).click()
            expect(dialog.get_by_role('button',name='立即同步',exact=True)).to_be_enabled(timeout=45000)
            dialog.get_by_role('button',name='關閉',exact=True).click()
        else:
            control=p.locator('.sync-indicator:visible')
            control.click(); expect(control).to_contain_text('紀錄已同步',timeout=45000)
    try:
        p.goto(base+'/#/overview'); expect(p.locator('.today-workout')).to_be_visible(timeout=45000)
        exercise=write('exercises',{'name':'立即重載測試臥推','trackingMode':'weight_reps','weightMode':'total'})
        session=write('sessions',{'name':'立即重載測試','date':setup['date'],'status':'active','entryMode':'during_training'})
        block=write('blocks',{'sessionId':session['id'],'exerciseId':exercise['id'],'nameSnapshot':'立即重載測試臥推','position':0})
        sets=[write('sets',{'sessionId':session['id'],'blockId':block['id'],'exerciseId':exercise['id'],'position':i,'weight':65,'reps':8,'effortScale':'RPE','setKind':'work','status':'planned'}) for i in range(3)]
        sync()
        route=base+'/#/train?session='+session['id']
        p.goto(route); expect(p.locator('.routine-block')).to_be_visible(timeout=45000)
        for i,method in enumerate(['same-task reload','actual pointer click + reload','confirmed completion + reload']):
            entity=sets[i]['id']; row=p.locator('[data-draft-id="'+entity+'"]')
            expect(row).to_be_visible(timeout=45000)
            row.locator('[name=weight]').fill(str(67.5+i*2.5)); row.locator('[name=reps]').fill(str(7-i)); row.locator('[name=effort]').select_option(str(8+i*0.5).removesuffix('.0'))
            button=row.get_by_role('button',name=f'記錄第 {i+1} 組',exact=True)
            expect(button).to_be_enabled()
            if method=='same-task reload':
                button.evaluate('button => { button.click(); location.reload(); }')
                p.wait_for_load_state('domcontentloaded')
            else:
                button.click()
                if method.startswith('confirmed'): expect(row).to_have_attribute('data-record-status','completed')
                p.reload()
            expect(p.locator('.routine-block')).to_be_visible(timeout=45000)
            try: expect(row).to_have_attribute('data-record-status','completed',timeout=8000)
            except AssertionError: pass
            status=row.get_attribute('data-record-status')
            if status=='completed' and not row.is_visible():
                p.locator('.set-completed-toggle').click()
            data={name:row.locator('[name='+name+']').input_value() for name in ['weight','reps','effort']}
            expected={'weight':str(67.5+i*2.5).removesuffix('.0'),'reps':str(7-i),'effort':str(8+i*0.5).removesuffix('.0')}
            passed=status=='completed' and data==expected
            result['checks'].append({'method':method,'status':status,'actual':data,'expected':expected,'passed':passed}); persist()
            p.screenshot(path=out/f'after-{i}.png',animations='disabled')
            if not passed:
                # Continue the next independent probe with the first set in its intended state.
                retry=row.get_by_role('button',name=f'記錄第 {i+1} 組',exact=True)
                if retry.is_visible(): retry.click(); expect(row).to_have_attribute('data-record-status','completed')
            if p.locator('.set-completed-toggle[aria-expanded=true]').count(): p.locator('.set-completed-toggle[aria-expanded=true]').click()
        sync()
        persisted={r['id']:r['data'] for r in records('sets')}
        result['serverValues']=[{k:persisted[s['id']][k] for k in ['status','weight','reps','effort']} for s in sets]
    finally:
        try:
            for kind,entity in reversed(created):
                row=next((r for r in records(kind) if r['id']==entity and not r.get('deletedAt')),None)
                if row:
                    write(kind,{},row,True); result['cleanup'].append(kind)
        finally:
            persist(); context.close(); browser.close()
print(json.dumps(result,ensure_ascii=False))
assert all(c['passed'] for c in result['checks']) and len(result['checks'])==3 and not result['errors']
