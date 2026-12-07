#!/usr/bin/env python3
"""One final3 whole-Chrome restart, offline before first navigation, server stays off."""
def run(pw,attempt='svg-qualified'):
    from pathlib import Path
    from urllib.parse import unquote
    from playwright.sync_api import expect
    import json,copy,socket,datetime,traceback,subprocess
    R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/morrow-evolution-195';W=R/'.artifacts/morrow-evolution-195';N=E/'native3';F=E/'fixtures'
    profile=W/'profiles'/(attempt+'-new-originals')
    original_path=N/(attempt+'-complete-saved-plus-pending.json')
    expected=json.loads(original_path.read_text())
    proof=json.loads((E/('svg-verification-'+attempt+'.json')).read_text())
    assert proof['firstSaveReloadAndFreshEntireBytes'] and profile.exists()
    assert len(expected['jobs'])==6 and len(expected['drafts'])==2 and len(expected['artworks'])==6
    assert not (E/'svg-cold-verification.json').exists()
    ctx=None;result=None;errors=[];responses=[];events=[]
    url='http://127.0.0.1:24395/studies/morrow-press/refinement-3/'
    def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
    def write(name,value):(E/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
    def port(p):
        with socket.socket() as s:s.settimeout(.15);return s.connect_ex(('127.0.0.1',p))==0
    def owned_processes():
        found=[]
        for proc in Path('/proc').iterdir():
            if not proc.name.isdigit():continue
            try:args=(proc/'cmdline').read_bytes().replace(b'\0',b' ').decode(errors='replace')
            except (FileNotFoundError,PermissionError,ProcessLookupError):continue
            if str(profile) in args:found.append({'pid':int(proc.name),'command':args})
        return found
    def environment():
        disk=subprocess.check_output(['df','-P','/'],text=True)
        assert int(disk.splitlines()[-1].split()[4].strip('%'))<80,disk
        return {'ports':{str(p):port(p) for p in [24394,24395,19544]},'ownedProfileProcesses':owned_processes(),'df':disk}
    def export(page,name,object_expected,reference=None):
        if page.locator('#workspace-menu').get_attribute('open') is None:page.locator('#workspace-menu>summary').click()
        with page.expect_download() as dl:page.locator('#export').click()
        path=N/name;dl.value.save_as(str(path));obj=json.loads(path.read_text())
        assert obj==object_expected,(name,'whole object')
        art=[]
        for key,body in object_expected['artworks'].items():
            assert obj['artworks'][key].encode()==body.encode(),(name,key)
            art.append({'key':key,'utf8Bytes':len(body.encode()),'entireSvgBytesEqual':True})
        for filename in ['operator-original-tide.svg','operator-original-garage.svg']:
            assert obj['artworks'][filename].encode()==(F/filename).read_bytes()
        if reference:assert path.read_bytes()==reference.read_bytes(),name
        write('native3/'+name.replace('.json','-comparison.json'),{'wholeObjectEqual':True,'wholeExportBytesEqual':reference is not None,'bytes':path.stat().st_size,'savedIds':[j['id'] for j in obj['jobs']],'pendingIds':list(obj['drafts']),'allArtworkChecks':art})
        return path
    def shot(page,name):page.screenshot(path=str(E/'screens'/name),type='jpeg',quality=88,animations='disabled')
    try:
        initial=environment()
        assert not initial['ports']['24394'] and not initial['ports']['24395'] and initial['ports']['19544']
        assert initial['ownedProfileProcesses']==[],initial
        write('svg-cold-initial-environment.json',initial);events.append({'at':now(),'event':'priorChromeAbsentAndServerOff','environment':initial})
        ctx=pw.chromium.launch_persistent_context(str(profile),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':1440,'height':1000},accept_downloads=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        page=ctx.pages[0];assert all(p.url=='about:blank' for p in ctx.pages)
        ctx.set_offline(True)
        assert page.evaluate('navigator.onLine') is False
        events.append({'at':now(),'event':'newChromeAboutBlankAlreadyOffline','pageUrls':[p.url for p in ctx.pages],'navigatorOnLine':page.evaluate('navigator.onLine'),'serverListening':port(24395)})
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.on('response',lambda response:responses.append({'url':response.url,'status':response.status,'fromServiceWorker':response.from_service_worker}))
        nav=page.goto(url,wait_until='networkidle')
        expect(page.locator('#job-title')).not_to_have_text('Workspace could not open')
        expect(page.locator('[data-job="MP-1043"]')).to_be_visible()
        assert nav.status==200 and nav.from_service_worker
        assert not port(24395) and page.evaluate('navigator.onLine') is False
        controller=page.evaluate('navigator.serviceWorker.controller?.scriptURL')
        assert controller==url+'sw.js',controller
        cache=page.evaluate("""async()=>{const name='morrow-press-refinement-3',c=await caches.open(name);return{name,entries:await Promise.all((await c.keys()).map(async request=>({url:request.url,status:(await c.match(request)).status,body:await (await c.match(request)).text()})))};}""")
        checked=[]
        for name in ['index.html','styles.css','app.js','seed.json']:
            item=next(e for e in cache['entries'] if e['url']==url+name)
            assert item['body']==(R/'docs/studies/morrow-press/refinement-3'/name).read_text()
            checked.append({'path':name,'status':item['status'],'entireSourceTextEqual':True,'utf8Bytes':len(item['body'].encode())})
        directory=next(e for e in cache['entries'] if e['url']==url)
        assert directory['body']==(R/'docs/studies/morrow-press/refinement-3/index.html').read_text()
        before=export(page,'svg-cold-complete-saved-plus-pending.json',expected,original_path)
        page.locator('[data-job="MP-1043"]').click()
        shot(page,'svg-cold-original-workspace.jpg')
        viewed=[]
        for job,filename in [('MP-1043','operator-original-tide.svg'),('MP-1044','operator-original-garage.svg')]:
            page.locator('[data-job="'+job+'"]').click();page.locator('#open-art').click()
            source=page.locator('#full-art').get_attribute('src')
            assert source and unquote(source.split(',',1)[1]).encode()==(F/filename).read_bytes()
            assert page.locator('#full-art').evaluate('(n)=>n.complete&&n.naturalWidth>0')
            shot(page,'svg-cold-'+job+'-original.jpg')
            page.locator('[data-close="art-dialog"]').click();page.locator('#edit-details').click()
            expect(page.locator('#detail-art')).to_have_value(filename)
            page.locator('[data-close="details-dialog"]').click()
            viewed.append({'job':job,'filename':filename,'fullImageOriginalBytesEqual':True,'nativeDetailsFilenameExact':True})
        # Commit the already-preserved first pending job using native Save while offline.
        page.locator('[data-job="MP-1043"]').click();page.locator('#save').click()
        committed=copy.deepcopy(expected)
        index=next(i for i,j in enumerate(committed['jobs']) if j['id']=='MP-1043')
        committed['jobs'][index]=committed['drafts'].pop('MP-1043')
        after=export(page,'svg-cold-offline-save.json',committed)
        page.reload(wait_until='networkidle')
        export(page,'svg-cold-offline-save-reload.json',committed,after)
        assert not errors,errors
        assert page.evaluate('navigator.onLine') is False and not port(24395)
        result={'at':now(),'source':'docs/studies/morrow-press/refinement-3/','wholeChromeWasClosed':True,'newChromeAboutBlankOfflineBeforeFirstNavigation':True,'serverOffForEntireRun':True,'navigatorOnLine':False,'controller':controller,'exactCachedSourceChecks':checked,'initialSavedJobs':6,'initialPendingJobs':2,'artworkEntries':6,'initialWholeNativeBytes':before.stat().st_size,'initialWholeObjectAndBytesEqual':True,'originalSvgViews':viewed,'offlineNativeSave':'MP-1043','remainingPendingIds':list(committed['drafts']),'offlineSaveReloadWholeObjectAndBytesEqual':True,'pageErrors':errors,'responses':responses,'events':events}
        write('svg-cold-verification.json',result);return result
    except Exception:
        write('svg-cold-failure.json',{'at':now(),'traceback':traceback.format_exc(),'pageErrors':errors,'events':events,'responses':responses})
        if ctx:
            try:shot(ctx.pages[0],'svg-cold-failure.jpg')
            except Exception:pass
        raise
    finally:
        if ctx:ctx.close()
        write('svg-cold-runtime-closure.json',{'at':now(),'contextClosed':True,'resultComplete':result is not None,'environment':environment()})
