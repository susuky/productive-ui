"""Native Chrome extension zoom helper; uses only the caller-owned extension directory."""
import json
from pathlib import Path

def extension_args(owned_extension_dir):
    ext = Path(owned_extension_dir).resolve()
    ext.mkdir(parents=True, exist_ok=True)
    (ext / 'manifest.json').write_text(json.dumps({'manifest_version': 3, 'name': 'Atlas visual zoom', 'version': '1.0', 'permissions': ['tabs'], 'host_permissions': ['<all_urls>'], 'background': {'service_worker': 'background.js'}}))
    (ext / 'background.js').write_text('chrome.runtime.onInstalled.addListener(() => {}); chrome.runtime.onStartup.addListener(() => {});')
    return ['--disable-extensions-except=' + str(ext), '--load-extension=' + str(ext)]

def set_zoom(ctx, page, value):
    worker = next((w for w in ctx.service_workers if w.url.startswith('chrome-extension:')), None)
    if not worker:
        worker = ctx.wait_for_event('serviceworker', predicate=lambda w: w.url.startswith('chrome-extension:'), timeout=10000)
    result = worker.evaluate('''async ({url,value}) => {
        const tabs=await chrome.tabs.query({});
        const tab=tabs.find(t=>t.url===url);
        if(!tab) throw new Error('No matching tab');
        await chrome.tabs.setZoom(tab.id,value);
        return {tabId:tab.id,value:await chrome.tabs.getZoom(tab.id),url:tab.url};
    }''', {'url': page.url, 'value': value})
    page.wait_for_timeout(150)
    result['viewport'] = page.evaluate('({w:innerWidth,h:innerHeight,dpr:devicePixelRatio,outerW:outerWidth,outerH:outerHeight})')
    return result
