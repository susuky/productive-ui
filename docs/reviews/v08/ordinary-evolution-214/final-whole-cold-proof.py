pages=pages_restore;pages_after=pages_restore;ctx_after=ctx_restore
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
 elif k=='morrow':
  p.locator('[data-job="MP-1043"]').click();field=p.locator('#notes')
 else:
  p.get_by_role('button',name=re.compile('新店外婆的肖像')).click()
  if not p.locator('#notes').is_visible():p.locator('summary').filter(has_text='客戶備註').click()
  field=p.locator('#notes')
 field.click();p.keyboard.press('Control+End');p.keyboard.insert_text('\nFinalPending214: resume the final source after full shutdown.')
 event('final-cold-pending-edit',product=k,value=field.input_value())
 if k=='bookshop':p.keyboard.press('Escape')
 if k=='photography':photo_owner_export(p,'final-cold-before')
 export_native(k,'final-cold-before')
 p.evaluate('async()=>{await navigator.serviceWorker.ready}')
 event('final-cold-cache-ready',product=k,cacheNames=p.evaluate('caches.keys()'),url=p.url)
final_cold_urls={k:p.url for k,p in pages_after.items()}
(EV/'native/final-cold-urls.json').write_text(json.dumps(final_cold_urls,indent=2))
old_chrome=[pid for pid in owned_descendants(os.getpid())if process_args(pid)and process_args(pid)[0].decode()==CHROME]
event('final-whole-chrome-before-close',ownedChromePids=old_chrome,profiles=list(contexts))
for name,ctx in list(contexts.items()):
 try:ctx.close();event('final-browser-close-for-cold',profile=name)
 except Exception as error:event('final-browser-already-closed',profile=name,error=str(error))
for name in list(servers):stop_server(name)
time.sleep(.25)
remaining=[]
for pid in old_chrome:
 try:
  state=Path('/proc/'+str(pid)+'/stat').read_text().rsplit(') ',1)[1].split()[0]
  if state!='Z':remaining.append(pid)
 except FileNotFoundError:pass
port_results={}
for port in [24570,24571,24572,24573]:
 with socket.socket()as sock:port_results[str(port)]=sock.connect_ex(('127.0.0.1',port))!=0
event('final-cold-shutdown-observed',allOwnedChromeExited=not remaining,remaining=remaining,portsRefused=port_results)
assert not remaining and all(port_results.values())
ctx_final_cold=browser('restore-empty',extension=ART/'zoom-tool');ctx_final_cold.set_offline(True)
pages_final_cold={}
for k,url in final_cold_urls.items():
 p=ctx_final_cold.new_page();p.on('pageerror',lambda e,key=k:event('final-cold-page-error',product=key,error=str(e)));p.on('dialog',lambda d:d.accept())
 p.goto(url,wait_until='networkidle');p.evaluate('document.fonts.ready');pages_final_cold[k]=p
 assert not p.evaluate('navigator.onLine')
 event('final-cold-offline-open',product=k,url=p.url,online=False)
 shot(p,'final-cold-offline-'+k)
pages=pages_final_cold
final_cold_diffs={}
for k in paths:
 export_native(k,'final-cold-after');d=compare_files(k,'final-cold-before','final-cold-after','final-cold-whole-browser');final_cold_diffs[k]=d
 assert all(x['path']=='$.exportedAt'for x in d),(k,d)
owner_after=photo_owner_export(pages_final_cold['photography'],'final-cold-after')
owner_diffs=differences(json.loads((EV/'native/photography-owner-final-cold-before.json').read_text()),json.loads(owner_after.read_text()))
(EV/'native/photography-owner-final-cold-full-differences.json').write_text(json.dumps(owner_diffs,ensure_ascii=False,indent=2))
assert not owner_diffs
event('final-whole-cold-native-complete',products=list(paths),ownerExact=True,offline=True,serversStopped=True)
ctx_after=ctx_final_cold;pages_after=pages_final_cold
print('FINAL_WHOLE_COLD_ALL_FIVE_AND_OWNER_PASS')
# Continue each pending final-source edit through the native Save and reload controls.
ctx_restore=ctx_final_cold;pages_restore=pages_final_cold
next_save=(DOC/'restore-next-save.py').read_text()
next_save=next_save.replace("' / resumed214'","' / final cold saved214'")
next_save=next_save.replace("save.click();p.wait_for_timeout(350)","save.click();p.wait_for_timeout(350)\n if k=='bookshop':p.wait_for_function('id=>!document.querySelector(\"#modal\").open&&document.activeElement.dataset.action===\"edit-book\"&&document.activeElement.dataset.id===id',arg=bid)")
next_save=next_save.replace('post-restore-saved','final-cold-resumed-saved').replace('restore-input','final-cold-before').replace('native-next-save-changes','final-cold-next-save-changes').replace('restored-next-save-','final-cold-next-save-').replace('independent-next-save-values.json','final-cold-next-save-values.json').replace('bookshop-validation-fixed','bookshop-final-cold-validation').replace('INDEPENDENT_NEXT_SAVE_ALL_PASS','FINAL_COLD_NEXT_SAVE_ALL_PASS')
exec(next_save)
prior_download=download;prior_shot=shot
def download(p,locator,name):return prior_download(p,locator,'final-cold-'+name)
def shot(p,name):return prior_shot(p,'final-cold-'+name)
try:
 for k in paths:run_originals(k)
finally:download=prior_download;shot=prior_shot
(EV/'native/original-download-results-final.json').write_text(json.dumps(original_results,ensure_ascii=False,indent=2))
event('final-cold-originals-complete',downloadCount=len(original_results))
print('FINAL_CURRENT_SOURCE_NATIVE_COMPLETE',len(original_results))
