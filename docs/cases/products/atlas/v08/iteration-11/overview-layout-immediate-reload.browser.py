"""Saving the overview layout survives immediate reload in the same browser tab.
Use a dedicated synthetic developer account; restores the original layout afterwards.
"""
import json, os
from pathlib import Path
from urllib.parse import urlparse
from uuid import uuid4
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
setup = json.loads(Path(os.environ.get('ATLAS_TEST_SETUP', ROOT / '.artifacts/v08/iteration-9/atlas-login.json')).read_text())
base = os.environ.get('ATLAS_TEST_URL', setup['baseUrl']).rstrip('/')
assert urlparse(base).hostname in ('localhost', '127.0.0.1', '::1')
assert 'Atlas V08' in setup['name'], 'Use a dedicated synthetic account'
out = Path(os.environ['ATLAS_TEST_OUTPUT']); out.mkdir(parents=True, exist_ok=True)
result = {'viewport': {'width': 390, 'height': 640}, 'checks': [], 'errors': [], 'cleanup': {}}
def persist():
    (out / 'results.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, channel='chrome')
    context = browser.new_context(storage_state=setup['state'], viewport=result['viewport'], locale='zh-TW', timezone_id='Asia/Taipei', service_workers='block')
    p = context.new_page(); p.clock.set_fixed_time(setup['at']); p.set_default_timeout(20000)
    p.on('pageerror', lambda error: result['errors'].append(str(error)))
    def records():
        response = p.request.get(base + '/v1/records/preferences?limit=500')
        assert response.ok
        return [r for r in response.json() if not r.get('deletedAt') and r['data'].get('key') == 'overview_layout']
    def sync():
        device = p.get_by_role('button', name='裝置與同步', exact=True)
        if device.is_visible():
            device.click(); dialog = p.get_by_role('dialog')
            dialog.get_by_role('button', name='立即同步', exact=True).click()
            expect(dialog.get_by_role('button', name='立即同步', exact=True)).to_be_enabled(timeout=45000)
            dialog.get_by_role('button', name='關閉', exact=True).click()
        else:
            control = p.locator('.sync-indicator:visible')
            control.click(); expect(control).to_contain_text('紀錄已同步', timeout=45000)
    def layout():
        return p.locator('[data-overview-block]').evaluate_all("els => els.map(el => ({id: el.dataset.overviewBlock, width: Number(el.dataset.width)}))")
    def write(row, data, remove=False):
        csrf = p.request.get(base + '/v1/auth/session').json()['csrf']
        response = p.request.post(base + '/v1/records/preferences', headers={'x-csrf-token': csrf}, data={'action': 'delete' if remove else 'put', 'schemaVersion': 1, 'opId': str(uuid4()), 'entityId': row['id'], 'baseRevision': row['revision'], 'data': data})
        body = response.json()
        assert response.ok and body.get('status') == 'applied', str(body)[:500]
    original = []
    try:
        p.goto(base + '/#/overview')
        expect(p.get_by_role('button', name='編輯總覽', exact=True)).to_be_visible(timeout=45000)
        original = records()
        result['originalServerLayouts'] = original
        for i, method in enumerate(['same-task reload', 'actual pointer click + reload', 'confirmed completion + reload']):
            p.get_by_role('button', name='編輯總覽', exact=True).click()
            p.get_by_role('button', name='重設版面', exact=True).click()
            p.get_by_role('button', name='完成', exact=True).click()
            expect(p.get_by_role('button', name='編輯總覽', exact=True)).to_be_visible()
            sync()
            baseline = layout()
            p.get_by_role('button', name='編輯總覽', exact=True).click()
            p.locator('[data-overview-block=workout] .overview-block-options summary').click()
            p.locator('[data-overview-block=workout] select').select_option('12')
            p.locator('[data-overview-block=sleep] .overview-block-options summary').click()
            p.locator('[data-overview-block=sleep]').get_by_role('button', name='往前移動', exact=True).click()
            p.locator('[data-overview-block=quick] .overview-block-options summary').click()
            p.locator('[data-overview-block=quick] button[aria-label^="隱藏"]').click()
            expected = layout()
            full = [{**entry, 'hidden': False} for entry in baseline]
            next(entry for entry in full if entry['id'] == 'workout')['width'] = 12
            sleep_index = next(index for index, entry in enumerate(full) if entry['id'] == 'sleep')
            full[sleep_index-1], full[sleep_index] = full[sleep_index], full[sleep_index-1]
            next(entry for entry in full if entry['id'] == 'quick')['hidden'] = True
            p.evaluate('window.scrollTo(0,0)')
            p.screenshot(path=out / f'intended-{i}.png', animations='disabled')
            done = p.get_by_role('button', name='完成', exact=True)
            if method == 'same-task reload':
                done.evaluate('button => { button.click(); location.reload(); }')
                p.wait_for_load_state('domcontentloaded')
            else:
                done.click()
                if method.startswith('confirmed'):
                    expect(p.get_by_role('button', name='編輯總覽', exact=True)).to_be_visible()
                p.reload()
            expect(p.get_by_role('button', name='編輯總覽', exact=True)).to_be_visible(timeout=45000)
            try:
                p.wait_for_function("expected => JSON.stringify([...document.querySelectorAll('[data-overview-block]')].map(el => ({id:el.dataset.overviewBlock,width:Number(el.dataset.width)}))) === JSON.stringify(expected)", arg=expected, timeout=8000)
            except Exception as error:
                if 'Timeout' not in type(error).__name__: raise
            actual = layout()
            p.evaluate('window.scrollTo(0,0)')
            p.screenshot(path=out / f'after-{i}.png', animations='disabled')
            sync()
            server = records()
            actual_server = [{ 'id': x['id'], 'width': x['width'], 'hidden': x.get('hidden') is True } for x in server[0]['data']['blocks']] if len(server) == 1 else None
            check = {'method': method, 'baseline': baseline, 'expected': expected, 'actual': actual, 'expectedServerBlocks': full, 'serverLayouts': server, 'uiPassed': actual == expected, 'serverPassed': actual_server == full}
            check['passed'] = check['uiPassed'] and check['serverPassed']
            result['checks'].append(check); persist()
    finally:
        try:
            current = records()
            original_by_id = {row['id']: row for row in original}
            for row in current:
                if row['id'] in original_by_id: write(row, original_by_id[row['id']]['data'])
                else: write(row, {}, True)
            sync()
            result['cleanup'] = {'restoredOriginalLayoutCount': len(original), 'serverLayouts': records(), 'pendingIntentKeys': p.evaluate("Object.keys(sessionStorage).filter(key => key.startsWith('atlas-overview-layout:'))")}
        finally:
            persist(); context.close(); browser.close()
print(json.dumps({'checks': [{k:v for k,v in c.items() if k in ['method','uiPassed','serverPassed','passed']} for c in result['checks']], 'errors': result['errors'], 'cleanup': result['cleanup']}, ensure_ascii=False))
assert len(result['checks']) == 3 and all(c['passed'] for c in result['checks']) and not result['errors']
