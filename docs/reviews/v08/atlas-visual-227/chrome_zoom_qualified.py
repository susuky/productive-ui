"""Native Chrome zoom with observed worker/tab targeting in the caller-owned browser."""
import json
import time
from pathlib import Path

def extension_args(owned_extension_dir):
    ext = Path(owned_extension_dir).resolve()
    ext.mkdir(parents=True, exist_ok=True)
    (ext / 'manifest.json').write_text(json.dumps({'manifest_version':3, 'name':'Atlas visual zoom', 'version':'1.0', 'permissions':['tabs'], 'host_permissions':['<all_urls>'], 'background':{'service_worker':'background.js'}}))
    (ext / 'background.js').write_text('chrome.runtime.onInstalled.addListener(() => {}); chrome.runtime.onStartup.addListener(() => {});')
    return ['--disable-extensions-except='+str(ext), '--load-extension='+str(ext)]

def set_zoom(ctx, page, value, diagnostic=None):
    worker = None
    workers_seen = []
    for _ in range(100):
        workers = [w for w in ctx.service_workers if w.url.startswith('chrome-extension:')]
        for candidate in workers:
            name = candidate.evaluate('chrome.runtime.getManifest().name')
            workers_seen.append({'url':candidate.url, 'name':name})
            if name == 'Atlas visual zoom':
                worker = candidate
                break
        if worker:
            break
        page.wait_for_timeout(100)
    if worker is None:
        raise RuntimeError('Owned zoom extension worker unavailable: '+json.dumps(workers_seen))
    wanted = page.url
    snapshot = None
    for attempt in range(30):
        snapshot = worker.evaluate('''async ({wanted}) => {
            const tabs=await chrome.tabs.query({});
            const target=new URL(wanted);
            const matches=tabs.filter(t=>{
                if(!t.url)return false;
                try{const u=new URL(t.url);return u.origin===target.origin && u.pathname===target.pathname;}
                catch{return false;}
            });
            return {wanted,worker:location.href,manifest:chrome.runtime.getManifest().name,
                tabs:tabs.map(t=>({id:t.id,url:t.url,pendingUrl:t.pendingUrl,status:t.status,active:t.active,windowId:t.windowId})),
                matches:matches.map(t=>({id:t.id,url:t.url})),
                matchRule:'unique URL origin and pathname; fragment is rendered application state'};
        }''', {'wanted':wanted})
        if diagnostic and (attempt == 0 or len(snapshot['matches']) == 1 or attempt == 29):
            diagnostic({'attempt':attempt, 'pageUrl':page.url, **snapshot})
        if len(snapshot['matches']) == 1:
            break
        page.wait_for_timeout(100)
    if len(snapshot['matches']) != 1:
        raise RuntimeError('No unique owned app tab: '+json.dumps(snapshot,ensure_ascii=False))
    chosen = snapshot['matches'][0]
    result = worker.evaluate('''async ({tabId,value})=>{
        await chrome.tabs.setZoom(tabId,value);
        return {tabId,value:await chrome.tabs.getZoom(tabId)};
    }''', {'tabId':chosen['id'], 'value':value})
    page.wait_for_timeout(150)
    result.update(pageUrl=page.url, browserTabUrl=chosen['url'], targetDiagnostic=snapshot)
    result['viewport'] = page.evaluate('({w:innerWidth,h:innerHeight,dpr:devicePixelRatio,outerW:outerWidth,outerH:outerHeight})')
    return result
