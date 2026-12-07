def owned_chrome_processes():
    process_rows={}
    for folder in Path('/proc').iterdir():
        if not folder.name.isdigit():continue
        try:
            executable=os.readlink(folder/'exe')
            raw=(folder/'cmdline').read_bytes()
            args=raw.replace(b'\0',b' ').decode(errors='replace')
            status=(folder/'status').read_text()
            ppid=int(next(line.split()[1] for line in status.splitlines() if line.startswith('PPid:')))
            process_rows[int(folder.name)]={'pid':int(folder.name),'parent':ppid,'command':args,'executable':executable}
        except (FileNotFoundError,ProcessLookupError,PermissionError,StopIteration):continue
    descendants={os.getpid()}
    while True:
        more={pid for pid,row in process_rows.items() if row['parent'] in descendants}
        if more<=descendants:break
        descendants|=more
    return [row for pid,row in process_rows.items() if Path(row['executable']).name in ['chrome','chrome_crashpad_handler'] and (pid in descendants or str(W/'profiles') in row['command'])]
def cold_restore(profile,version,fixture,prefix,expected,edit180=False):
    assert not port_open(24394) and not port_open(24395)
    assert not owned_chrome_processes()
    c=new_context(profile)
    assert all(p.url=='about:blank' for p in c.pages)
    page=c.pages[0];c.set_offline(True)
    errors=[];requests_failed=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('requestfailed',lambda request:requests_failed.append({'url':request.url,'failure':request.failure}))
    first_state={'pages':[p.url for p in c.pages],'navigatorOnline':page.evaluate('navigator.onLine'),'ports':{str(p):port_open(p) for p in [24394,24395,19544]},'ownedChromeProcesses':owned_chrome_processes()}
    assert first_state['navigatorOnline'] is False
    screenshot(page,prefix+'-aboutblank-offline.jpg')
    response=page.goto(URL+version+'/#inquiry',wait_until='networkidle')
    assert response.status==200 and response.from_service_worker
    expect(page.locator('#inquiry-title')).to_be_visible()
    screenshot(page,prefix+'-first-offline-navigation.jpg')
    restored=export_json(page,prefix+'.json')
    assert restored==json.loads((E/'native'/fixture).read_text())
    assert (E/'native'/(prefix+'.json')).read_bytes()==(E/'native'/fixture).read_bytes()
    confirm_fields(restored,expected)
    if restored.get('clientReferences'):
        check_client_media(restored,MEDIA,prefix)
        download_all_clients(page,restored,prefix)
    export_delivery(page,prefix)
    baseline='before18-180-saved-plus-pending.txt' if '180' in prefix else 'before18-182-saved-plus-pending.txt'
    check_delivery(prefix,restored,expected,(E/'native'/baseline).read_text())
    page.reload(wait_until='networkidle')
    reloaded=export_json(page,prefix+'-reload.json')
    assert reloaded==restored
    assert (E/'native'/(prefix+'-reload.json')).read_bytes()==(E/'native'/fixture).read_bytes()
    collect_portfolio(page,prefix)
    saved_prefix=prefix
    if edit180:
        page.locator('.inquiry-link').click()
        offline_expected={**expected,'notes':expected['notes']+fixtures180['manri']['offlineSuffix']}
        edit_undo_redo(page,'notes',offline_expected['notes'],prefix+'-offline-edit')
        page.locator('#save-draft').click()
        expect(page.locator('#save-status')).to_contain_text('已保存')
        saved_prefix=prefix+'-offline-edit-saved'
        edited=export_json(page,saved_prefix+'.json')
        confirm_fields(edited,offline_expected)
        assert edited.get('clientReferences',[])==restored.get('clientReferences',[])
        assert edited['savedAt']!=restored['savedAt']
        export_delivery(page,saved_prefix)
        old_text=(E/'native/before18-180-saved-plus-pending.txt').read_text()
        old_text=old_text.replace(expected['notes'],offline_expected['notes'])
        check_delivery(saved_prefix,edited,offline_expected,old_text)
        page.reload(wait_until='networkidle')
        edited_reload=export_json(page,saved_prefix+'-reload.json')
        assert edited_reload==edited
        assert (E/'native'/(saved_prefix+'-reload.json')).read_bytes()==(E/'native'/(saved_prefix+'.json')).read_bytes()
    proof={'at':stamp(),'version':version,'profile':profile,'beforeFirstAppNavigation':first_state,'firstResponseStatus':response.status,'firstResponseFromServiceWorker':response.from_service_worker,'offlineThroughout':page.evaluate('navigator.onLine') is False,'completeInitialObjectAndBytesEqual':True,'completeOfflineReloadBytesEqual':True,'allOriginalFieldsExact':True,'clientMediaCount':len(restored.get('clientReferences',[])),'allClientMetadataAndOriginalBytes':True,'all14OriginalPortfolioMetadataAnd8OriginalJpegBytes':True,'offlineEditOriginalParagraph':edit180,'finalNativeJson':saved_prefix+'.json','pageErrors':errors,'failedRequests':requests_failed}
    save_json('native/'+prefix+'-cold-proof.json',proof)
    assert not errors and not requests_failed
    close_context(c)
    assert not owned_chrome_processes()
    return proof
online_preflight=json.loads((E/'native/cold-online-preflight.json').read_text()) if (E/'native/cold-online-preflight.json').exists() else []
for c in list(contexts):
    for page in c.pages:
        if page.url.startswith(URL):
            sw=page.evaluate("async()=>{const reg=await navigator.serviceWorker.ready;return {scope:reg.scope,active:reg.active?.state,controller:navigator.serviceWorker.controller?.scriptURL,caches:await caches.keys()};}")
            online_preflight.append({'url':page.url,'serviceWorker':sw})
save_json('native/cold-online-preflight.json',online_preflight)
for c in list(contexts):close_context(c)
assert not owned_chrome_processes()
stop_server()
save_json('native/cold-all-chrome-server-closed.json',{'at':stamp(),'ownedChromeProcesses':owned_chrome_processes(),'ports':{str(p):port_open(p) for p in [24394,24395,19544]},'df':capacity()})
assert port_open(19544)
cold_results=[]
for profile,version,fixture,prefix,expected,edit180 in [
('before18-180-qualified','refinement-18','before18-180-saved-plus-pending.json','before18-180-cold',expected180pending,True),
('after19-final-180','refinement-19','after19-final-180-saved-plus-pending.json','after19-final-180-cold',expected180pending,True),
('before18-182-qualified','refinement-18','before18-182-saved-plus-pending.json','before18-182-cold',expected182pending,False),
('after19-final-182','refinement-19','after19-final-182-saved-plus-pending.json','after19-final-182-cold',expected182pending,False)]:
    cold_results.append(cold_restore(profile,version,fixture,prefix,expected,edit180))
save_json('native/whole-cold-offline-four-fixtures.json',cold_results)
start_server()
online_returns=[]
for cold in cold_results:
    c=new_context(cold['profile']);page=c.pages[0]
    page.goto(URL+cold['version']+'/#inquiry',wait_until='networkidle')
    prefix=cold['version']+'-'+('180' if '180' in cold['profile'] else '182')+'-online-return'
    record=export_json(page,prefix+'.json')
    reference=E/'native'/cold['finalNativeJson']
    assert record==json.loads(reference.read_text())
    assert (E/'native'/(prefix+'.json')).read_bytes()==reference.read_bytes()
    online_returns.append({'version':cold['version'],'profile':cold['profile'],'native':prefix+'.json','entireOfflineNativeBytesRetained':True})
    close_context(c)
save_json('native/offline-to-online-return.json',online_returns)
result={'coldServerOffFirstNavigations':len(cold_results),'original180OfflineParagraphNativeUndoRedoSavedReload':True,'allClientAndPortfolioOriginalBytes':True,'entireNativeBytesRetainedOnOnlineReturn':True,'pageErrors':[]}
