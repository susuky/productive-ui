def browser_processes():
 out=subprocess.check_output(['ps','-eo','pid,ppid,args'],text=True)
 return [line.strip() for line in out.splitlines() if str(W) in line and '--user-data-dir=' in line and '/chrome' in line]
def port_open(port):
 with socket.socket() as sock:return sock.connect_ex(('127.0.0.1',port))==0
fresh_start_url=pageFresh.url
offline_gate={'browser_processes_before_close':browser_processes(),'runtime_pids_before_close':[runtimeAfter.pid,runtimeFresh.pid],'fresh_start_url':fresh_start_url}
await ctxAfter.close();await ctxFresh.close()
for child in [runtimeAfter,runtimeFresh]:
 child.terminate()
 await asyncio.to_thread(child.wait,10)
offline_gate['old_browser_processes_after_close']=browser_processes()
offline_gate['runtime_exit_codes']=[runtimeAfter.returncode,runtimeFresh.returncode]
offline_gate['ports_after_close']={str(p):port_open(p) for p in [24232,24233]}
assert not offline_gate['old_browser_processes_after_close']
assert not any(offline_gate['ports_after_close'].values())
offlineCtx=await pw.chromium.launch_persistent_context(str(W/'profile-fresh'),executable_path=CHROME,headless=True,offline=True,viewport={'width':1440,'height':960},args=['--no-sandbox','--disable-dev-shm-usage'])
offlinePage=offlineCtx.pages[0]
offlinePage.set_default_timeout(10000)
offline_gate['new_browser_processes']=browser_processes()
offline_gate['before_first_navigation']={'url':offlinePage.url,'navigator_online':await offlinePage.evaluate('navigator.onLine'),'runtime_ports':{str(p):port_open(p) for p in [24232,24233]}}
assert offline_gate['before_first_navigation']['url']=='about:blank'
assert offline_gate['before_first_navigation']['navigator_online'] is False
await offlinePage.goto(fresh_start_url,wait_until='domcontentloaded',timeout=30000)
await offlinePage.locator('.routine-block').first.wait_for()
offline_gate['after_first_navigation']={'url':offlinePage.url,'navigator_online':await offlinePage.evaluate('navigator.onLine'),'runtime_ports':{str(p):port_open(p) for p in [24232,24233]},'service_worker_controlled':await offlinePage.evaluate('!!navigator.serviceWorker.controller')}
await offlinePage.screenshot(path=str(E/'whole-restart-offline-first-navigation.png'))
offline_gate['full_ui']=await read_full_ui(offlinePage,'whole-restart-offline-full-content',{'width':390,'height':844})
assert offline_gate['after_first_navigation']['navigator_online'] is False
(E/'whole-browser-runtime-offline-restart.json').write_text(json.dumps(offline_gate,ensure_ascii=False,indent=2))
await offlineCtx.close()
await pw.stop()
offline_gate['final_browser_processes']=browser_processes()
assert not offline_gate['final_browser_processes']
(E/'whole-browser-runtime-offline-restart.json').write_text(json.dumps(offline_gate,ensure_ascii=False,indent=2))
for name in ['runtime-main','runtime-fresh','profile-main','profile-fresh']:
 path=W/name
 if path.exists():shutil.rmtree(path)
print('WHOLE OFFLINE RESTART PASS',offline_gate['before_first_navigation'],offline_gate['after_first_navigation'])
print(dfcheck())
