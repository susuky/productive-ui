pages=pages_after
for k,p in pages_after.items():
 reset_view(p,ctx_after);close_overlays(p)
 if k=='stillwork':
  p.locator('button[data-scene="editor"]:visible').click();p.locator('[data-note="1"]').click()
  if p.locator('#preview-note').inner_text().strip()=='Edit':p.locator('#preview-note').click()
  field=p.locator('#note-body')
 elif k=='bookshop':
  p.locator('#navBooks').click();p.locator('[data-action="edit-book"][data-id]').last.click();field=p.locator('#editBookDescription')
 elif k=='photography':
  p.goto(p.url.split('#')[0]+'#studio');p.locator('#studio-filter').select_option('all');p.locator('[data-studio-entry="4c3dff12-ae86-4a85-8361-d87f2f4f0c8d"]').click();field=p.locator('#followup-notes')
 elif k=='morrow':field=p.locator('#notes')
 else:
  summary=p.locator('summary').filter(has_text='客戶備註')
  if not p.locator('#notes').is_visible():summary.click()
  field=p.locator('#notes')
 field.click();p.keyboard.press('Control+End');p.keyboard.insert_text('\nPending214: continue after the whole browser restarts.')
 event('cold-pending-edit',product=k,value=field.input_value())
 if k=='bookshop':p.keyboard.press('Escape')
 if k=='photography':photo_owner_export(p,'cold-before')
 export_native(k,'cold-before')
 p.evaluate('async()=>{await navigator.serviceWorker.ready}')
 event('cold-cache-ready',product=k,cacheNames=p.evaluate('caches.keys()'),url=p.url)
cold_urls={k:p.url for k,p in pages_after.items()}
(EV/'native/cold-urls.json').write_text(json.dumps(cold_urls,indent=2))
import psutil
old_chrome=[]
for child in psutil.Process(os.getpid()).children(recursive=True):
 try:
  if child.cmdline() and child.cmdline()[0]==CHROME:old_chrome.append(child.pid)
 except (psutil.NoSuchProcess,psutil.AccessDenied):pass
event('whole-chrome-before-close',ownedChromePids=old_chrome,profiles=list(contexts))
for name,ctx in list(contexts.items()):
 try:ctx.close();event('browser-close-for-cold',profile=name)
 except Exception as error:event('browser-already-closed',profile=name,error=str(error))
for name in list(servers):stop_server(name)
time.sleep(.25)
remaining=[]
for pid in old_chrome:
 try:
  proc=psutil.Process(pid)
  if proc.status()!=psutil.STATUS_ZOMBIE:remaining.append(pid)
 except psutil.NoSuchProcess:pass
port_results={}
for port in [24570,24571,24572,24573]:
 with socket.socket()as sock:port_results[str(port)]=sock.connect_ex(('127.0.0.1',port))!=0
event('cold-shutdown-observed',allOwnedChromeExited=not remaining,remaining=remaining,portsRefused=port_results)
assert not remaining and all(port_results.values())
ctx_cold=browser('after',extension=ART/'zoom-tool');ctx_cold.set_offline(True)
pages_cold={}
for k,url in cold_urls.items():
 p=ctx_cold.new_page();p.on('pageerror',lambda e,key=k:event('cold-page-error',product=key,error=str(e)));p.on('dialog',lambda d:d.accept())
 p.goto(url,wait_until='networkidle');p.evaluate('document.fonts.ready');pages_cold[k]=p
 event('cold-offline-open',product=k,url=p.url,online=p.evaluate('navigator.onLine'))
 shot(p,'cold-offline-'+k)
pages=pages_cold
cold_diffs={}
for k in paths:
 export_native(k,'cold-after');d=compare_files(k,'cold-before','cold-after','cold-whole-browser');cold_diffs[k]=d
 assert all(x['path']=='$.exportedAt'for x in d),(k,d)
owner_after=photo_owner_export(pages_cold['photography'],'cold-after')
owner_diffs=differences(json.loads((EV/'native/photography-owner-cold-before.json').read_text()),json.loads(owner_after.read_text()))
(EV/'native/photography-owner-cold-full-differences.json').write_text(json.dumps(owner_diffs,ensure_ascii=False,indent=2))
assert not owner_diffs
event('whole-cold-native-complete',products=list(paths),ownerExact=True,offline=True,serversStopped=True)
ctx_after=ctx_cold;pages_after=pages_cold
print('WHOLE_COLD_ALL_FIVE_AND_OWNER_PASS')
