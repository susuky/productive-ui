#!/usr/bin/env python3
"""Canonical-only native replay. Call run(existing_playwright) from root's existing managed driver."""
def run(pw, attempt='qualified'):
    import json, os, sys, socket, threading, http.server, traceback, subprocess, shutil, datetime, copy, base64
    from pathlib import Path
    from playwright.sync_api import expect
    R=Path('/home/nvidia/ping/productive-ui')
    D=R/'docs/reviews/v08/release-checks/integration-193'
    E=R/'evidence/v08/release-checks/integration-193'
    W=R/'.artifacts/release-integration-193'
    S=R/'evidence/v08/ordinary-evolution-187'
    N=E/'native';N.mkdir(exist_ok=True)
    F=E/'fixtures';F.mkdir(exist_ok=True)
    for name in ['original-media-manifest.json','original182-full-corpus.json']:
        incoming=(S/'fixtures'/name).read_bytes()
        target=F/name
        if target.exists(): assert target.read_bytes()==incoming
        else:target.write_bytes(incoming)
    fixture=json.loads((F/'original182-full-corpus.json').read_text())
    saved_expected={**fixture['original'],**fixture['savedInput']}
    pending_expected={**fixture['original'],**fixture['pendingInput']}
    MEDIA=json.loads((F/'original-media-manifest.json').read_text())
    prefix='canonical19-182-'+attempt
    URL='http://127.0.0.1:24395/studies/plain-brief-photography/'
    contexts=[];server=None;server_thread=None
    log=(E/'server.log').open('a')
    def stamp():return datetime.datetime.now(datetime.timezone.utc).isoformat()
    def save_json(path,value):
        out=E/path;out.parent.mkdir(parents=True,exist_ok=True)
        out.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
    def event(kind,**data):
        with (E/'native-events.jsonl').open('a') as f:f.write(json.dumps({'at':stamp(),'attempt':attempt,'kind':kind,**data},ensure_ascii=False)+'\n')
    def capacity():
        s=subprocess.check_output(['df','-P','/'],text=True)
        assert int(s.splitlines()[-1].split()[4].strip('%'))<80,s
        return s
    def port_open(port):
        with socket.socket() as s:s.settimeout(.15);return s.connect_ex(('127.0.0.1',port))==0
    def owned_chrome():
        rows={}
        for p in Path('/proc').iterdir():
            if not p.name.isdigit():continue
            try:
                exe=os.readlink(p/'exe');cmd=(p/'cmdline').read_bytes().replace(b'\0',b' ').decode(errors='replace')
                ppid=int(next(l.split()[1] for l in (p/'status').read_text().splitlines() if l.startswith('PPid:')))
                rows[int(p.name)]={'pid':int(p.name),'ppid':ppid,'exe':exe,'cmd':cmd}
            except (FileNotFoundError,ProcessLookupError,PermissionError,StopIteration):continue
        ours={pid for pid,row in rows.items() if str(W/'profiles') in row['cmd'] and Path(row['exe']).name=='chrome'}
        while True:
            more={pid for pid,row in rows.items() if row['ppid'] in ours}
            if more<=ours:break
            ours|=more
        return [row for pid,row in rows.items() if pid in ours]
    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self,*a,**kw):super().__init__(*a,directory=str(R/'docs'),**kw)
        def log_message(self,fmt,*args):log.write(stamp()+' '+fmt%args+'\n');log.flush()
    def start_server():
        nonlocal server,server_thread
        assert server is None and not port_open(24395)
        server=http.server.ThreadingHTTPServer(('127.0.0.1',24395),Handler)
        server_thread=threading.Thread(target=server.serve_forever,daemon=True);server_thread.start()
    def stop_server():
        nonlocal server,server_thread
        if server:
            server.shutdown();server.server_close();server_thread.join(3);server=None;server_thread=None
    def new_context(name):
        path=W/'profiles'/name
        c=pw.chromium.launch_persistent_context(str(path),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':1440,'height':1000},accept_downloads=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        contexts.append(c);return c
    def close(c):
        c.close();contexts.remove(c)
    def screenshot(page,name):
        target=E/'screens'/name;target.parent.mkdir(exist_ok=True)
        page.screenshot(path=str(target),type='jpeg',quality=88,animations='disabled')
        return str(target.relative_to(R))
    def download(page,selector,path):
        with page.expect_download() as dl:page.locator(selector).click()
        target=N/path;dl.value.save_as(str(target));return target
    def export_json(page,name):
        if page.locator('#draft-menu').get_attribute('open') is None:page.locator('#draft-menu>summary').click()
        return json.loads(download(page,'#download-draft',name).read_text())
    def export_delivery(page,name):
        download(page,'#download-text',name+'.txt')
        page.locator('#open-handoff').click()
        download(page,'#download-email',name+'.eml')
        page.locator('#close-handoff').click()
    def native_text(page,field,value,undo_redo=False):
        control=page.locator('#'+field)
        original=control.input_value()
        control.click();control.press('Control+A');page.keyboard.insert_text(value)
        expect(control).to_have_value(value)
        if undo_redo:
            control.press('Control+Z');expect(control).to_have_value(original)
            control.press('Control+Shift+Z');expect(control).to_have_value(value)
        page.keyboard.press('Tab')
    env={'R':R,'E':E,'W':W,'json':json,'datetime':datetime,'expect':expect,'save_json':save_json,'screenshot':screenshot}
    helper=R/'docs/reviews/v08/ordinary-evolution-187/native-media-proof.py'
    exec(compile(helper.read_text(),str(helper),'exec'),env)
    check_client_media=env['check_client_media'];check_delivery=env['check_delivery']
    download_all_clients=env['download_all_clients'];collect_portfolio=env['collect_portfolio']
    native_import=env['native_import'];upload_images=env['upload_images']
    def whole_expected(record,fields):
        expected=copy.deepcopy(fixture['original'])
        expected.update({key:fields[key] for key in ['purpose','notes','contact']})
        expected['schema']='manri-inquiry/v2'
        for key in ['updatedAt','savedAt','clientReferences']:expected[key]=copy.deepcopy(record[key])
        assert record==expected,'Complete native object differs from the original workload'
        check_client_media(record,MEDIA,prefix+'-'+('saved' if fields is saved_expected else 'pending'))
        return True
    def exact_native(name,reference):
        target=N/name
        assert target.read_bytes()==reference.read_bytes(),name
        assert json.loads(target.read_text())==json.loads(reference.read_text()),name
    page_errors=[];request_failures=[]
    def observe(page):
        page.on('pageerror',lambda e:page_errors.append(str(e)))
        page.on('requestfailed',lambda req:request_failures.append({'url':req.url,'failure':req.failure}))
    result=None
    try:
        assert not port_open(24394) and not port_open(24395)
        assert port_open(19544) and not owned_chrome()
        assert not (W/'profiles'/prefix).exists(),'Profile already exists; preserve it and use a new attempt name.'
        save_json('initial-native-environment-'+attempt+'.json',{'at':stamp(),'df':capacity(),'ports':{str(p):port_open(p) for p in [24394,24395,19544]}})
        start_server()
        c=new_context(prefix);page=c.pages[0];observe(page)
        assert page.url=='about:blank'
        page.goto(URL,wait_until='networkidle')
        # Set the two original portfolio directions in their original order through their native buttons.
        for photo in fixture['original']['references']:page.locator('[data-save-photo="'+photo+'"]').click()
        page.locator('.inquiry-link').click()
        blank={k:page.locator('#'+k).input_value() for k in ['purpose','notes','contact','name']}
        assert not any(blank.values()) and page.locator('[data-client-reference]').count()==0
        save_json('native/'+prefix+'-blank.json',{'fields':blank,'clientReferences':0})
        for field in ['service','timing','location']:page.locator('#'+field).select_option(saved_expected[field])
        page.locator('#people').fill(saved_expected['people'])
        page.locator('#month').fill(saved_expected['month'])
        native_text(page,'name',saved_expected['name'])
        for field in ['purpose','notes','contact']:native_text(page,field,saved_expected[field],undo_redo=(field=='notes'))
        upload_images(page,[R/m['source'] for m in MEDIA])
        page.locator('#save-draft').click()
        expect(page.locator('#save-status')).to_contain_text('已保存')
        saved=export_json(page,prefix+'-first-save.json');whole_expected(saved,saved_expected)
        page.reload(wait_until='networkidle')
        reloaded=export_json(page,prefix+'-first-reload.json')
        assert reloaded==saved
        exact_native(prefix+'-first-reload.json',N/(prefix+'-first-save.json'))
        event('complete-first-save-and-reload',originalFieldsExact=True,mediaCount=11)
        for field in ['purpose','notes','contact']:native_text(page,field,pending_expected[field])
        pending=export_json(page,prefix+'-saved-plus-pending.json');whole_expected(pending,pending_expected)
        assert pending['savedAt']==saved['savedAt'] and pending['updatedAt']!=saved['updatedAt']
        assert pending['clientReferences']==saved['clientReferences']
        export_delivery(page,prefix+'-saved-plus-pending')
        baseline_text=(S/'native/before18-182-saved-plus-pending.txt').read_text()
        check_delivery(prefix+'-saved-plus-pending',pending,pending_expected,baseline_text)
        page.reload(wait_until='networkidle')
        assert export_json(page,prefix+'-pending-reload.json')==pending
        reference=N/(prefix+'-saved-plus-pending.json')
        exact_native(prefix+'-pending-reload.json',reference)
        download_all_clients(page,pending,prefix)
        collect_portfolio(page,prefix)
        # This is the actual canonical page with the complete native fixture retained.
        page.goto(URL+'#home',wait_until='networkidle');page.evaluate('document.fonts.ready')
        page.locator('.hero-photo img').evaluate('(img)=>img.decode()')
        page.evaluate('window.scrollTo(0,0)')
        screenshot(page,prefix+'-hero-desktop.jpg')
        page.set_viewport_size({'width':390,'height':844});page.evaluate('window.scrollTo(0,0)')
        screenshot(page,prefix+'-hero-phone.jpg')
        page.locator('.inquiry-link').click()
        page.locator('#notes').click()
        screenshot(page,prefix+'-inquiry-phone.jpg')
        page.set_viewport_size({'width':1440,'height':1000})
        page.locator('#add-reference-images').scroll_into_view_if_needed()
        screenshot(page,prefix+'-inquiry-desktop.jpg')
        preflight=page.evaluate("async()=>{const r=await navigator.serviceWorker.ready;return {scope:r.scope,active:r.active?.state,controller:navigator.serviceWorker.controller?.scriptURL,caches:await caches.keys()};}")
        assert preflight['scope']==URL and preflight['controller']==URL+'sw.js'
        assert 'manri-canonical-19-v1' in preflight['caches']
        save_json('native/'+prefix+'-service-worker-online.json',preflight)
        # New native creation differs from frozen187 only in freshly generated identities and timestamps.
        source=json.loads((S/'native/after19-final-182-saved-plus-pending.json').read_text())
        normalized=copy.deepcopy(pending)
        differences=[]
        for key in ['updatedAt','savedAt']:
            differences.append({'path':key,'source':source[key],'canonical':pending[key],'reason':'new native edit/save time'})
            normalized[key]=source[key]
        for i,ref in enumerate(normalized['clientReferences']):
            differences.append({'path':'clientReferences['+str(i)+'].id','source':source['clientReferences'][i]['id'],'canonical':ref['id'],'reason':'new native file selection UUID'})
            ref['id']=source['clientReferences'][i]['id']
        assert normalized==source,'Unexpected whole source187/canonical object difference'
        save_json('native/'+prefix+'-source187-whole-object-comparison.json',{'entireObjectEqualAfterExplicitNaturalMetadata':True,'originOrPathPayloadDifferences':[],'naturalMetadataDifferences':differences})
        close(c)
        # Independent blank profile: source187 original export then canonical new export, both via native file chooser.
        fresh=new_context(prefix+'-fresh');fp=fresh.pages[0];observe(fp)
        assert fp.url=='about:blank';fp.goto(URL+'#inquiry',wait_until='networkidle')
        assert all(fp.locator('#'+k).input_value()=='' for k in ['purpose','notes','contact','name'])
        assert fp.locator('[data-client-reference]').count()==0
        native_import(fp,S/'native/after19-final-182-saved-plus-pending.json')
        export_json(fp,prefix+'-source187-cross-path-import.json')
        exact_native(prefix+'-source187-cross-path-import.json',S/'native/after19-final-182-saved-plus-pending.json')
        # Restore the independently created canonical export, preserving every original metadata field.
        native_import(fp,reference)
        assert export_json(fp,prefix+'-fresh.json')==pending
        exact_native(prefix+'-fresh.json',reference)
        export_delivery(fp,prefix+'-fresh')
        check_delivery(prefix+'-fresh',pending,pending_expected,baseline_text)
        fp.reload(wait_until='networkidle')
        export_json(fp,prefix+'-fresh-reload.json');exact_native(prefix+'-fresh-reload.json',reference)
        check_client_media(pending,MEDIA,prefix+'-fresh')
        screenshot(fp,prefix+'-fresh-inquiry.jpg')
        close(fresh)
        assert not owned_chrome()
        stop_server()
        closed={'at':stamp(),'ownedChromeProcesses':owned_chrome(),'ports':{str(p):port_open(p) for p in [24394,24395,19544]}}
        assert not closed['ports']['24394'] and not closed['ports']['24395'] and closed['ports']['19544']
        save_json('native/'+prefix+'-whole-chrome-and-server-closed.json',closed)
        event('whole-owned-chrome-and-server-closed',ports=closed['ports'])
        # One cold replay resolves the changed canonical directory/SW paths.
        cold=new_context(prefix);cp=cold.pages[0];observe(cp);cold.set_offline(True)
        assert all(p.url=='about:blank' for p in cold.pages)
        assert cp.evaluate('navigator.onLine') is False
        screenshot(cp,prefix+'-cold-aboutblank-offline.jpg')
        response=cp.goto(URL+'#inquiry',wait_until='networkidle')
        assert response.status==200 and response.from_service_worker
        assert cp.evaluate('navigator.onLine') is False
        screenshot(cp,prefix+'-cold-first-navigation.jpg')
        assert export_json(cp,prefix+'-cold.json')==pending
        exact_native(prefix+'-cold.json',reference)
        export_delivery(cp,prefix+'-cold')
        check_delivery(prefix+'-cold',pending,pending_expected,baseline_text)
        check_client_media(pending,MEDIA,prefix+'-cold')
        download_all_clients(cp,pending,prefix+'-cold')
        collect_portfolio(cp,prefix+'-cold')
        cp.goto(URL+'#inquiry',wait_until='networkidle')
        export_json(cp,prefix+'-cold-reload.json');exact_native(prefix+'-cold-reload.json',reference)
        assert cp.evaluate('navigator.onLine') is False
        save_json('native/'+prefix+'-cold-proof.json',{'firstNavigationFromAboutBlankOffline':True,'wholeChromeAndServerClosed':True,'responseFromServiceWorker':True,'status':response.status,'allNativeBytesEqual':True,'allOriginalDownloadsAndPortfolioBytesEqual':True,'offlineThroughout':True})
        close(cold)
        assert not owned_chrome()
        result={'attempt':attempt,'observedAt':stamp(),'source':'docs/studies/plain-brief-photography/refinement-19/','canonical':URL,'savedLengths':{k:len(saved_expected[k]) for k in ['purpose','notes','contact']},'pendingLengths':{k:len(pending_expected[k]) for k in ['purpose','notes','contact']},'completeOriginalWorkloadExact':True,'wholeNativeNotesUndoRedo':True,'nativeFirstSaveReloadEntireBytes':True,'completeSavedPlusPending':True,'referenceOriginals':11,'referenceBytes':sum(x['size'] for x in MEDIA),'jsonTxtEmlAndAllOriginalDownloads':True,'source187CrossPathImportEntireBytes':True,'independentFreshRestoreEntireBytes':True,'wholeChromeServerOffCanonicalColdReplay':True,'all14PortfolioMetadataAnd8OriginalJpegs':True,'originPathPayloadDifferences':[],'pageErrors':page_errors,'requestFailures':request_failures,'df':capacity(),'profilesRetainedUntilEvidenceFreeze':[str(W/'profiles'/prefix),str(W/'profiles'/(prefix+'-fresh'))]}
        assert not page_errors and not request_failures
        save_json('native/verification-'+attempt+'.json',result)
        event('native-qualified-complete',result=result)
        return result
    except Exception:
        error=traceback.format_exc()
        save_json('native/failure-'+attempt+'.json',{'at':stamp(),'traceback':error,'pageErrors':page_errors,'requestFailures':request_failures})
        for i,c in enumerate(contexts):
            for j,p in enumerate(c.pages):
                try:screenshot(p,prefix+'-failure-'+str(i)+'-'+str(j)+'.jpg')
                except Exception:pass
        event('native-failure',traceback=error)
        raise
    finally:
        for c in list(contexts):
            try:close(c)
            except Exception:pass
        stop_server();log.close()
        save_json('native/runtime-closure-'+attempt+'.json',{'at':stamp(),'ownedChromeProcesses':owned_chrome(),'ports':{str(p):port_open(p) for p in [24394,24395,19544]},'df':capacity(),'resultComplete':result is not None})
