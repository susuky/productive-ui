"""Replay the daily workout and layout edits at matched viewport sizes."""
import json, os
from pathlib import Path
from urllib.parse import urlparse
from uuid import uuid4
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
setup = json.loads(Path(os.environ['ATLAS_TEST_SETUP']).read_text())
base = setup['baseUrl'].rstrip('/')
assert urlparse(base).hostname in ('localhost','127.0.0.1','::1')
assert 'Atlas V08' in setup['name']
out = Path(os.environ['ATLAS_TEST_OUTPUT']); out.mkdir(parents=True,exist_ok=True)
result = {'checks': [], 'errors': [], 'measurements': {}, 'cleanup': {}}
def persist():
    (out/'results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True,channel='chrome')
    context = browser.new_context(storage_state=setup['state'],viewport={'width':390,'height':640},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
    p=context.new_page();p.clock.set_fixed_time(setup['at']);p.set_default_timeout(20000)
    p.on('pageerror',lambda e:result['errors'].append(str(e)))
    def rows(kind):
        r=p.request.get(base+'/v1/records/'+kind+'?limit=500');assert r.ok
        return [x for x in r.json() if not x.get('deletedAt')]
    def sync():
        device=p.get_by_role('button',name='裝置與同步',exact=True)
        if '#/overview' in p.url:
            expect(device).to_be_visible(timeout=45000)
            device.click(); dialog=p.get_by_role('dialog')
            dialog.get_by_role('button',name='立即同步',exact=True).click()
            expect(dialog.get_by_role('button',name='立即同步',exact=True)).to_be_enabled(timeout=45000)
            dialog.get_by_role('button',name='關閉',exact=True).click()
        else:
            c=p.locator('.sync-indicator:visible'); c.click();expect(c).to_contain_text('紀錄已同步',timeout=45000)
    def write(kind,row,data,remove=False):
        csrf=p.request.get(base+'/v1/auth/session').json()['csrf']
        r=p.request.post(base+'/v1/records/'+kind,headers={'x-csrf-token':csrf},data={'action':'delete' if remove else 'put','schemaVersion':1,'opId':str(uuid4()),'entityId':row['id'],'baseRevision':row['revision'],'data':data})
        assert r.ok and r.json().get('status')=='applied'
    def snap(name):
        p.wait_for_timeout(350);p.screenshot(path=out/(name+'.png'),animations='disabled')
    def check(name,passed,**details):
        result['checks'].append({'name':name,'passed':bool(passed),**details});persist()
    def bounds():
        return p.evaluate("""() => {
          const rect = el => {if(!el || !el.getClientRects().length)return null;const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right}};
          const row=document.activeElement?.closest('.training-pending-row') || document.querySelector('.routine-block:not(.is-recorded-block) tbody[data-next-set=true] .training-pending-row');
          const viewport=window.visualViewport;
          return {viewport:{width:innerWidth,height:innerHeight,visualHeight:viewport?.height,offsetTop:viewport?.offsetTop},scrollY,active:document.activeElement?.outerHTML.slice(0,350),row:rect(row),header:rect(document.querySelector('.topbar')),nav:rect(document.querySelector('.mobile-nav')),body:rect(document.body),shell:rect(document.querySelector('.main-shell')),horizontalOverflow:document.documentElement.scrollWidth>innerWidth};
        }""")
    def open_options(block):
        toggle=block.locator('.overview-block-options summary')
        if toggle.count() and not block.locator('.overview-block-options').evaluate("el=>el.open"):toggle.click()
    def close_options(block):
        toggle=block.locator('.overview-block-options summary')
        if toggle.count() and block.locator('.overview-block-options').evaluate("el=>el.open"):toggle.click()
    originals=[];original_layouts=[]
    try:
        p.goto(base+'/#/overview');expect(p.locator('.today-workout-progress')).to_contain_text('2 / 12',timeout=45000)
        originals=[r for r in rows('sets') if r['data'].get('sessionId')==setup['activeId']]
        original_layouts=[r for r in rows('preferences') if r['data'].get('key')=='overview_layout']
        snap('overview-initial-390x640')
        p.get_by_role('button',name='繼續訓練',exact=True).click()
        expect(p.locator('.workout-editor')).to_be_visible()
        bench=p.locator('.routine-block').filter(has=p.locator('h3').filter(has_text='槓鈴臥推'))
        third=bench.locator('tbody[data-next-set=true] .training-pending-row')
        third.locator('input[name=weight]').fill('67.5');third.locator('input[name=reps]').fill('8');third.locator('select[name=effort]').select_option('8.5')
        bench.get_by_role('button',name='記錄第 3 組',exact=True).click()
        expect(p.locator('.session-set-progress')).to_contain_text('3 / 12')
        snap('third-recorded-390x640')
        p.locator('.mobile-nav a[href="#/overview"]').click();expect(p.locator('.today-workout-progress')).to_contain_text('3 / 12')
        p.reload();expect(p.locator('.today-workout-progress')).to_contain_text('3 / 12',timeout=45000)
        p.get_by_role('button',name='繼續訓練',exact=True).click()
        p.set_viewport_size({'width':320,'height':568});snap('workout-320x568')
        fourth=bench.locator('tbody[data-next-set=true] .training-pending-row')
        fourth.locator('input[name=weight]').fill('65')
        p.set_viewport_size({'width':390,'height':360})
        fourth.locator('input[name=reps]').fill('7');fourth.locator('select[name=effort]').select_option('9')
        p.screenshot(path=out/'constrained-edit-390x360.png')
        result['measurements']['shortEdit']=bounds()
        b=result['measurements']['shortEdit'];check('Edited row fully visible at 390x360',b['row']['y']>=max(0,(b['header'] or {}).get('bottom',0))-1 and b['row']['bottom']<=min(360,(b['nav'] or {}).get('y',360))+1,observed=b)
        p.wait_for_timeout(350);result['measurements']['shortEditSettled']=bounds()
        p.screenshot(path=out/'constrained-edit-settled-390x360.png')
        bench.get_by_role('button',name='記錄第 4 組',exact=True).click()
        expect(p.locator('.session-set-progress')).to_contain_text('4 / 12')
        p.wait_for_timeout(350);result['measurements']['shortCompleted']=bounds();snap('constrained-completed-390x360')
        row=p.locator('.routine-block').filter(has=p.locator('h3').filter(has_text='坐姿划船'))
        next_row=row.locator('tbody[data-next-set=true] .training-pending-row')
        b=next_row.bounding_box();header=p.locator('.topbar').bounding_box()
        check('Next exercise row visible after completion',b and b['y']>=((header or {}).get('y',0)+(header or {}).get('height',0))-1 and b['y']+b['height']<=361,observed=b)
        p.set_viewport_size({'width':390,'height':640})
        p.locator('.mobile-nav a[href="#/overview"]').click();expect(p.locator('.today-workout-progress')).to_contain_text('4 / 12')
        snap('overview-after-bench-390x640')
        summary=p.locator('.today-workout-preview li:visible').all_inner_texts()
        check('Today summary follows next pending exercise',len(summary)>0 and '坐姿划船' in summary[0],observed=summary)
        p.get_by_role('button',name='繼續訓練',exact=True).click()
        expect(next_row).to_be_visible()
        check('Continue retains active session',('session='+setup['activeId']) in p.url and next_row.is_visible(),url=p.url.split('/#')[-1])
        p.locator('.mobile-nav a[href="#/overview"]').click();sync()
        actual=[r for r in rows('sets') if r['data'].get('sessionId')==setup['activeId']]
        bench_sets=sorted([r for r in actual if r['data'].get('blockId')==next(x['data']['blockId'] for x in originals if x['data'].get('position')==2 and x['data'].get('weight')==65)],key=lambda r:r['data']['position'])
        check('Both completed sets preserve exact entered values',all(bench_sets[i]['data'].get('status')=='completed' and all(bench_sets[i]['data'].get(k)==v for k,v in expected.items()) for i,expected in [(2,{'weight':67.5,'reps':8,'effort':8.5}),(3,{'weight':65,'reps':7,'effort':9})]),observed=[{'id':r['id'],'data':r['data']} for r in bench_sets[2:4]])
        p.get_by_role('button',name='編輯總覽',exact=True).click();p.evaluate('scrollTo(0,0)');snap('layout-controls-390x640')
        tools=p.locator('[data-overview-block=recovery] .overview-block-options summary').bounding_box();result['measurements']['mobileControls']=tools
        check('Narrow metric adjustment remains compact',tools['height']<=60,observed=tools)
        sleep=p.locator('[data-overview-block=sleep]');open_options(sleep);sleep.get_by_role('button',name='往前移動',exact=True).click()
        open_options(sleep);sleep.locator('select').select_option('6');close_options(sleep)
        weight=p.locator('[data-overview-block="metric:vo2max"]');open_options(weight);weight.get_by_role('button',name='隱藏 VO₂max（估計）',exact=True).click()
        intended=p.locator('[data-overview-block]').evaluate_all("els=>els.map(el=>({id:el.dataset.overviewBlock,width:Number(el.dataset.width)}))")
        p.evaluate('scrollTo(0,0)');snap('layout-edited-390x640')
        p.get_by_role('button',name='完成',exact=True).click();p.reload()
        expect(p.get_by_role('button',name='編輯總覽',exact=True)).to_be_visible(timeout=45000)
        layout=p.locator('[data-overview-block]').evaluate_all("els=>els.map(el=>({id:el.dataset.overviewBlock,width:Number(el.dataset.width)}))")
        check('Custom order width and hide survive immediate reload',layout==intended,intended=intended,actual=layout)
        snap('layout-saved-390x640')
        p.set_viewport_size({'width':1440,'height':900});p.evaluate('scrollTo(0,0)');p.wait_for_timeout(700);snap('layout-saved-1440x900')
        rects=p.locator('[data-overview-block]').evaluate_all("""els=>els.map(el=>{const r=el.getBoundingClientRect();return {id:el.dataset.overviewBlock,width:Number(el.dataset.width),x:r.x,y:r.y,right:r.right,bottom:r.bottom,height:r.height}})""")
        recovery=next(r for r in rects if r['id']=='recovery')
        below=[r for r in rects if r['id']!='recovery' and r['y']>=recovery['bottom']-1 and r['x']<recovery['right']-1 and r['right']>recovery['x']+1]
        gap=min(r['y'] for r in below)-recovery['bottom']
        result['measurements']['desktopLayout']={'rects':rects,'gapBelowRecovery':gap}
        check('Saved layout fills space beneath Recovery',gap<=20,observedGap=gap)
        check('Saved layout preserves visual top-left sequence',all((a['y']<b['y']+1 and (abs(a['y']-b['y'])>=1 or a['x']<=b['x'])) for a,b in zip(rects,rects[1:])),observed=rects)
        p.set_viewport_size({'width':320,'height':568});p.evaluate('scrollTo(0,0)');snap('layout-saved-320x568')
        check('Custom overview fits 320px',not p.evaluate('document.documentElement.scrollWidth>innerWidth'))
        p.get_by_role('button',name='編輯總覽',exact=True).click()
        recovery_block=p.locator('[data-overview-block=recovery]')
        if recovery_block.locator('.overview-block-options summary').count():
            open_options(recovery_block)
            snap('layout-options-320x568')
            box=recovery_block.locator('.overview-block-menu').bounding_box()
            nav=p.locator('.mobile-nav').bounding_box()
            check('Metric options fit the 320px viewport',box and box['x']>=0 and box['x']+box['width']<=320 and box['y']>=0 and box['y']+box['height']<=nav['y'],observed=box)
        p.get_by_role('button',name='取消',exact=True).click()

        sync();server=[r for r in rows('preferences') if r['data'].get('key')=='overview_layout']
        result['serverLayout']=server
        check('Server retains chosen layout',len(server)==1 and [{'id':r['id'],'width':r['width']} for r in server[0]['data']['blocks'] if not r.get('hidden')]==intended)
    finally:
        try:
            original_by_id={r['id']:r for r in originals}
            for r in rows('sets'):
                if r['id'] in original_by_id and r['data']!=original_by_id[r['id']]['data']:write('sets',r,original_by_id[r['id']]['data'])
            by_id={r['id']:r for r in original_layouts}
            for r in rows('preferences'):
                if r['data'].get('key')=='overview_layout':
                    if r['id'] in by_id:write('preferences',r,by_id[r['id']]['data'])
                    else:write('preferences',r,{},True)
            sync()
            result['cleanup']={'restoredSets':len(originals),'remainingLayouts':len([r for r in rows('preferences') if r['data'].get('key')=='overview_layout'])}
        finally:
            persist();context.close();browser.close()
print(json.dumps({'checks':[{'name':c['name'],'passed':c['passed']} for c in result['checks']],'errors':result['errors'],'cleanup':result['cleanup']},ensure_ascii=False))
if os.environ.get('ATLAS_EXPECT_FIXED')=='1':assert all(c['passed'] for c in result['checks']) and not result['errors']
