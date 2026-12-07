cold_url=page.url
context.close()
runtime.terminate()
cold_exit=runtime.wait(timeout=20)
runtimeLog.close()
time.sleep(.4)
live_pids={r['pid'] for r in processes()}
absent=all(p not in live_pids for p in cold_lifecycle['before']['browserPids']+[cold_lifecycle['before']['runtimePid']])
assert absent
closed_ports=port_state()
assert not any(closed_ports[str(p)] for p in range(24284,24288)) and closed_ports['19544']
cold_lifecycle['fullyClosed']={'at':time.time(),'browserAndRuntimePidsAbsent':absent,'runtimeExit':cold_exit,'ports':closed_ports,'ownedBrowserPids':owned_pids('profile-candidate')}
(EV/'cold-lifecycle.json').write_text(json.dumps(cold_lifecycle,ensure_ascii=False,indent=2))
browser('profile-candidate',offline=True)
assert page.url=='about:blank'
cold_lifecycle['newOfflineBrowserBeforeFirstNavigation']={'at':time.time(),'initialUrl':page.url,'navigatorOnline':page.evaluate('navigator.onLine'),'browserPids':owned_pids('profile-candidate'),'ports':port_state()}
assert cold_lifecycle['newOfflineBrowserBeforeFirstNavigation']['navigatorOnline'] is False
(EV/'cold-lifecycle.json').write_text(json.dumps(cold_lifecycle,ensure_ascii=False,indent=2))
page.goto(cold_url,wait_until='domcontentloaded',timeout=30000)
page.get_by_role('textbox',name='筆記內容',exact=True).wait_for(timeout=30000)
page.wait_for_timeout(500)
assert note_text()==expected_main
cold_parent_ids=page.locator('.notes-pane .note-open[data-note-id]').evaluate_all('(es)=>es.map(e=>e.dataset.noteId)')
assert cold_parent_ids==online_parent_ids,(cold_parent_ids,online_parent_ids)
cold_lifecycle['coldLoaded']={'at':time.time(),'url':page.url,'navigatorOnline':page.evaluate('navigator.onLine'),'parentIds':cold_parent_ids,'fullMainTextEqual':note_text()==expected_main,'serviceWorker':page.evaluate('navigator.serviceWorker.controller?.scriptURL'),'ports':port_state()}
(EV/'cold-lifecycle.json').write_text(json.dumps(cold_lifecycle,ensure_ascii=False,indent=2))
page.locator('.note-primary .note-workspace').evaluate('(e)=>e.scrollTo(0,0)')
page.evaluate('document.activeElement?.blur()')
snap('26-true-cold-parent-four')
emit(cold_lifecycle)
