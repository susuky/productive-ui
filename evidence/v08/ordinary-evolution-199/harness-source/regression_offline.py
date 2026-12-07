# Use actual native import into the owned persistent profile.
ps=ctx.new_page();ps.set_default_timeout(7000);ps.goto('http://127.0.0.1:24421/demo/')
native_import(ps,'stillwork',E/'stillwork-restored-next-edit-reloaded.json')
pm=ctx.new_page();pm.set_default_timeout(7000);pm.goto('http://127.0.0.1:24421/studies/plain-brief-photography/#inquiry')
native_import(pm,'manri',E/'manri-restored-next-edit-reloaded.json')
for p,product in [(ps,'stillwork'),(pm,'manri')]:
 p.wait_for_function('navigator.serviceWorker.controller!==null',timeout=10000)
 record(product+'-offline-ready',p.evaluate("async()=>({controller:navigator.serviceWorker.controller.scriptURL,caches:await caches.keys(),online:navigator.onLine})"))
 native_export(p,product,product+'-before-whole-restart.json')
profile=W/'profiles/headless'
old_browser=ctx.browser
browser_pid=int(os.readlink(profile/'SingletonLock').rsplit('-',1)[1])
record('whole-browser-before-close',{'pid':browser_pid,'profile':str(profile),'contexts':len(old_browser.contexts),'pages':sum(len(c.pages) for c in old_browser.contexts)})
for c in list(old_browser.contexts):
 for p in list(c.pages):p.close()
ctx.close()
for server in servers:server.shutdown();server.server_close()
servers=[]
def pid_exists(pid):
 try:os.kill(pid,0);return True
 except ProcessLookupError:return False
record('whole-browser-and-services-closed',{'browserConnected':old_browser.is_connected(),'pidAlive':pid_exists(browser_pid),'ownedServicesStopped':[24420,24421]})
assert not old_browser.is_connected() and not pid_exists(browser_pid)
cold=pw.chromium.launch_persistent_context(str(profile),executable_path=CHROME,headless=True,viewport={'width':1440,'height':900},args=['--no-sandbox'])
cold.set_offline(True)
record('cold-launch-before-first-navigation',{'online':False,'initialUrls':[p.url for p in cold.pages]})
cs=cold.new_page();cs.set_default_timeout(7000);cs.goto('http://127.0.0.1:24421/demo/')
cm=cold.new_page();cm.set_default_timeout(7000);cm.goto('http://127.0.0.1:24421/studies/plain-brief-photography/#inquiry')
for p,product in [(cs,'stillwork'),(cm,'manri')]:
 assert p.evaluate('navigator.onLine') is False
 out=native_export(p,product,product+'-after-whole-restart.json')
 compare_files(E/(product+'-before-whole-restart.json'),out,product+'-whole-offline-restart')
 media_compare(out,product,product+'-whole-offline-restart-media')
 p.screenshot(path=str(E/(product+'-cold-offline-first-navigation.png')))
# Resume ordinary editing, while the owned origin servers are still stopped.
cs.get_by_role('button',name='Open document: Harbor café — opening checklist',exact=True).click()
field=cs.locator('#note-body');field.click();field.press('Control+End');field.press_sequentially('\nOffline receiving check: spare key with Mei.',delay=15)
offline_s_value=field.input_value();cs.locator('#save-note').click();cs.reload();assert cs.locator('#note-body').input_value()==offline_s_value
soff=native_export(cs,'stillwork','stillwork-offline-next-edit.json')
compare_files(E/'stillwork-after-whole-restart.json',soff,'stillwork-offline-next-edit')
media_compare(soff,'stillwork','stillwork-offline-next-edit-media')
if cm.locator('#draft-menu').get_attribute('open') is not None:cm.locator('#draft-menu>summary').click()
result=undo_probe(cm,'manri-cold-offline-native-undo')
assert result['oneUndoRestoresBase'] and result['oneRedoRestoresTyped']
cm.locator('#notes').press('Control+z');cm.locator('#notes').press('Control+End')
cm.locator('#notes').press_sequentially(' Offline checklist: meet beside the bicycle rack.',delay=15)
offline_m_value=cm.locator('#notes').input_value();cm.locator('#save-draft').click();cm.reload();assert cm.locator('#notes').input_value()==offline_m_value
moff=native_export(cm,'manri','manri-offline-next-edit.json')
compare_files(E/'manri-after-whole-restart.json',moff,'manri-offline-next-edit')
media_compare(moff,'manri','manri-offline-next-edit-media')
cold_pid=int(os.readlink(profile/'SingletonLock').rsplit('-',1)[1])
cold.close()
assert not pid_exists(cold_pid)
shutil.rmtree(profile)
record('headless-runtime-cleaned',{'browserPid':cold_pid,'pidAlive':pid_exists(cold_pid),'profileRemoved':not profile.exists(),'diskUsedPercent':shutil.disk_usage('/').used/shutil.disk_usage('/').total*100})
# Reopen only our own thin-source servers for the native Chrome zoom check.
for variant,port in [('baseline',24420),('candidate',24421)]:
 server=ThreadingHTTPServer(('127.0.0.1',port),partial(QuietHandler,directory=str(W/variant/'docs')))
 Thread(target=server.serve_forever,daemon=True).start();servers.append(server)
