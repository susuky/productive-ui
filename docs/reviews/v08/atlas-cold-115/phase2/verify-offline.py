await page.locator('#overview').wait_for(state='visible')
await page.set_viewport_size({'width':390,'height':844})
await page.add_script_tag(content=(BASE/'skills/productive-ui/scripts/text-enlargement.mjs').read_text().replace('export ',''))
before=await page.evaluate('enlargeText({factor:2,includeRoot:false})')
await page.get_by_role('button',name='Ready',exact=True).click()
await page.locator('.repair-row').wait_for(state='visible')
afterRerender=await page.evaluate("observeEnlargedText('native-ready-filter-rerender')")
await page.screenshot(path=str(E/'rerender-original-added-elements.png'))
(E/'rerender-original-observation.json').write_text(json.dumps({'before':before,'afterNativeRerender':afterRerender},indent=2))
await page.evaluate('restoreText()')
resnapshot=await page.evaluate('enlargeText({factor:2,includeRoot:false})')
reobserved=await page.evaluate("observeEnlargedText('ready-filter-resnapshot')")
(E/'rerender-resnapshot-observation.json').write_text(json.dumps({'resnapshot':resnapshot,'after':reobserved},indent=2))
await page.screenshot(path=str(E/'rerender-resnapshot-2x.png'))
await page.evaluate('restoreText()')
await page.get_by_role('button',name='All',exact=True).click()
maya=sourceExport['workspace']['repairs'][1]
await page.locator('[data-open="'+maya['id']+'"]').click()
await page.get_by_role('button',name='Notes',exact=True).click()
await page.get_by_role('button',name='Work',exact=True).wait_for(state='visible')
savedUrl=page.url
cacheState=await page.evaluate('async()=>{const r=await navigator.serviceWorker.ready;return {active:r.active?.state,controlled:!!navigator.serviceWorker.controller,caches:await caches.keys()}}')
await page.wait_for_function('!!navigator.serviceWorker.controller')
watch.terminate();await asyncio.to_thread(watch.wait,timeout=15)
await ctx.close();CONTEXTS.remove(ctx)
server.terminate();await asyncio.to_thread(server.wait,timeout=15)
import socket
def port_closed(port):
 try:
  connection=socket.create_connection(('127.0.0.1',port),timeout=.25);connection.close();return False
 except OSError:return True
try:os.kill(1598673,0);oldBrowserExists=True
except ProcessLookupError:oldBrowserExists=False
shutdown={'oldBrowserPid':1598673,'oldBrowserStillExists':oldBrowserExists,'authorServerPid':server.pid,'authorServerExit':server.returncode,'importServerPid':targetServer.pid,'importServerExit':targetServer.returncode,'watchPid':watch.pid,'watchExit':watch.returncode,'portsClosedBeforeNewBrowser':{str(port):port_closed(port) for port in [24228,24229,24230]},'serviceWorkerBeforeShutdown':cacheState}
(E/'whole-runtime-shutdown-before-offline.json').write_text(json.dumps(shutdown,indent=2))
print('BEFORE_OFFLINE',json.dumps(shutdown))
offlineContext=await p.chromium.launch_persistent_context(str(W/'profile-author'),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':390,'height':844},accept_downloads=True,downloads_path=str(W/'downloads-author'),offline=True,args=['--no-sandbox'])
CONTEXTS.append(offlineContext)
offlinePage=offlineContext.pages[0]
beforeNavigation={'pages':[p.url for p in offlineContext.pages],'navigatorOnline':await offlinePage.evaluate('navigator.onLine'),'requestedOfflineAtContextCreation':True}
await offlinePage.goto(savedUrl,wait_until='domcontentloaded')
await offlinePage.get_by_role('button',name='Work',exact=True).wait_for(state='visible')
initialOfflineNote=await offlinePage.locator('#notes').input_value()
await offlinePage.locator('#notes').focus();await offlinePage.keyboard.press('Control+Home')
await offlinePage.screenshot(path=str(E/'whole-browser-offline-notes-start.png'))
await offlinePage.keyboard.press('Control+End')
await offlinePage.screenshot(path=str(E/'whole-browser-offline-notes-end.png'))
ui=await read_all_native(offlinePage,sourceExport['workspace']['repairs'])
offlineExport=await native_export(offlinePage,E/'offline-native-export.json')
processes=[line for line in subprocess.run(['ps','-eo','pid,ppid,args'],capture_output=True,text=True).stdout.splitlines() if '--user-data-dir='+str(W/'profile-author') in line and '--type=' not in line]
result={'beforeFirstNavigation':beforeNavigation,'url':savedUrl,'navigatorOnlineAfterNavigation':await offlinePage.evaluate('navigator.onLine'),'initialCompleteNotes':initialOfflineNote,'initialNoteExact':initialOfflineNote==maya['notes'],'allNativeUi':ui,'offlineWorkspaceExactlyEqual':sourceExport['workspace']==offlineExport['workspace'],'offlineExportDifferences':differences(sourceExport,offlineExport),'browserProcesses':processes,'originalServersRemainClosed':{str(port):port_closed(port) for port in [24229,24230]}}
(E/'whole-browser-offline-complete-content.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print('OFFLINE_COMPLETE',json.dumps({'beforeFirstNavigation':beforeNavigation,'initialNoteExact':result['initialNoteExact'],'allRecordChecks':[(r['id'],r['fullFieldsExact'],r['taskIdsOrderAndFieldsExact'],r['partIdsOrderAndFieldsExact']) for r in ui['repairs']],'offlineWorkspaceExactlyEqual':result['offlineWorkspaceExactlyEqual'],'offlineExportDifferences':result['offlineExportDifferences'],'browserProcesses':processes},ensure_ascii=False))
await offlineContext.close();CONTEXTS.remove(offlineContext)
print('OFFLINE_BROWSER_CLOSED')
print('RERENDER_OBSERVATIONS',json.dumps({'original':{k:afterRerender[k] for k in ['addedCount','disconnectedCount','complete','fontMismatchCount']},'resnapshot':{k:reobserved[k] for k in ['addedCount','disconnectedCount','complete','fontMismatchCount','numericLineHeightMismatchCount']}}))
