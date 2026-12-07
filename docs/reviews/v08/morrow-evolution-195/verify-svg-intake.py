#!/usr/bin/env python3
"""Exercise native original SVG intake in separate refinement3, with complete original194 fields."""
def run(pw,attempt='svg-qualified'):
    from pathlib import Path
    from urllib.parse import unquote
    from playwright.sync_api import expect
    import json,copy,socket,threading,http.server,datetime,subprocess,traceback
    R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/morrow-evolution-195';E=R/'evidence/v08/morrow-evolution-195';W=R/'.artifacts/morrow-evolution-195';F=E/'fixtures';N=E/'native3';N.mkdir(exist_ok=True)
    seed=json.loads((R/'docs/studies/morrow-press/refinement-3/seed.json').read_text())
    original=json.loads((F/'native-saved-and-pending.json').read_text())
    mapping=[{'originalId':'LF-2601','newId':'MP-1043','filename':'operator-original-tide.svg'},{'originalId':'LF-2602','newId':'MP-1044','filename':'operator-original-garage.svg'}]
    url='http://127.0.0.1:24395/studies/morrow-press/refinement-3/'
    contexts=[];errors={};server=None;thread=None;log=(E/'svg-server.log').open('a');result=None
    def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
    def save_json(path,obj):
        p=E/path;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
    def event(kind,**data):
        with (E/'svg-events.jsonl').open('a') as f:f.write(json.dumps({'at':now(),'attempt':attempt,'kind':kind,**data},ensure_ascii=False)+'\n')
    def port(p):
        with socket.socket() as s:s.settimeout(.15);return s.connect_ex(('127.0.0.1',p))==0
    def capacity():
        v=subprocess.check_output(['df','-P','/'],text=True);assert int(v.splitlines()[-1].split()[4].strip('%'))<80,v;return v
    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self,*a,**kw):super().__init__(*a,directory=str(R/'docs'),**kw)
        def log_message(self,fmt,*args):log.write(fmt%args+'\n');log.flush()
    def context(name,width=1440,height=1000):
        path=W/'profiles'/(attempt+'-'+name);assert not path.exists(),path
        c=pw.chromium.launch_persistent_context(str(path),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':width,'height':height},accept_downloads=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        contexts.append(c);p=c.pages[0];assert p.url=='about:blank';initial=c.storage_state();assert initial=={'cookies':[],'origins':[]},initial
        save_json('native3/'+attempt+'-'+name+'-blank-profile.json',{'url':p.url,'storageState':initial})
        errors[name]=[];p.on('pageerror',lambda e:errors[name].append(str(e)));p.goto(url,wait_until='networkidle')
        return c,p
    def close(c):c.close();contexts.remove(c)
    def shot(page,name):
        p=E/'screens'/(attempt+'-'+name+'.jpg');page.screenshot(path=str(p),type='jpeg',quality=88,animations='disabled');return str(p.relative_to(R))
    def menu(page):
        if page.locator('#workspace-menu').get_attribute('open') is None:page.locator('#workspace-menu>summary').click()
    def export(page,name):
        menu(page)
        with page.expect_download() as dl:page.locator('#export').click()
        path=N/(attempt+'-'+name+'.json');dl.value.save_as(str(path));return json.loads(path.read_text()),path
    def native_import(page,path):
        menu(page)
        with page.expect_file_chooser() as chooser:page.locator('#import').click()
        chooser.value.set_files(str(path));expect(page.locator('#import-dialog')).to_be_visible();page.locator('#confirm-import').click();expect(page.locator('#import-dialog')).not_to_be_visible()
    def compare(page,name,expected,reference=None):
        obj,path=export(page,name);assert obj==expected,(name,'complete original object')
        checks=[]
        for m in mapping:
            if m['filename'] in obj['artworks']:
                body=obj['artworks'][m['filename']].encode()
                assert body==(F/m['filename']).read_bytes(),(name,m['filename'])
                checks.append({'filename':m['filename'],'nativeArtworkKey':m['filename'],'bytes':len(body),'entireOriginalSvgBytesEqual':True})
        # Every previously supplied seed artwork remains exact.
        for key,body in seed['artworks'].items():
            if key in obj['artworks']:assert obj['artworks'][key]==body,(name,key)
        if reference is not None:assert path.read_bytes()==reference.read_bytes(),name
        save_json('native3/'+attempt+'-'+name+'-comparison.json',{'entireObjectEqual':True,'entireNativeExportBytesEqual':reference is not None,'orderedJobIds':[j['id'] for j in obj['jobs']],'pendingJobIds':list(obj['drafts']),'originalArtworkChecks':checks})
        return obj,path
    def text(page,selector,value,undo=False):
        control=page.locator(selector);before=control.input_value();control.click();control.press('Control+A');page.keyboard.insert_text(value);expect(control).to_have_value(value)
        trace={'selector':selector,'before':before,'typed':value}
        if undo:
            control.press('Control+Z');expect(control).to_have_value(before);trace['undo']=control.input_value()
            control.press('Control+Shift+Z');expect(control).to_have_value(value);trace['redo']=control.input_value()
        page.keyboard.press('Tab');return trace
    def choose_svg(page,filename,keyboard=False):
        with page.expect_file_chooser() as chooser:
            if keyboard:page.locator('#upload-art').focus();page.locator('#upload-art').press('Enter')
            else:page.locator('#upload-art').click()
        chooser.value.set_files(str(F/filename))
        expect(page.locator('#upload-art')).to_be_enabled();expect(page.locator('#detail-art')).to_have_value(filename)
        expect(page.locator('#details-form [type=submit]')).to_be_enabled()
        assert page.locator('#detail-art option:checked').inner_text()==filename
    def details_fields(page,job):
        for key in ['title','client','contact','email']:text(page,'#details-form [name="'+key+'"]',job[key],undo=(key=='contact'))
    def fields(page,job,undo_notes=False):
        page.locator('#quantity').fill(str(job['quantity']))
        for key in ['format','paper','sides','status']:page.locator('#'+key).select_option(str(job[key]))
        page.locator('#ink1').select_option(job['inks'][0]);page.locator('#ink2').select_option(job['inks'][1]);page.locator('#trim').set_checked(job['trim']);page.locator('#due').fill(job['due'])
        return text(page,'#notes',job['notes'],undo=undo_notes)
    def svg_matches(page,filename):
        source=page.locator('#artwork').get_attribute('src')
        assert source and unquote(source.split(',',1)[1]).encode()==(F/filename).read_bytes(),filename
    try:
        assert not port(24394) and not port(24395) and port(19544)
        save_json('svg-initial-environment-'+attempt+'.json',{'at':now(),'df':capacity(),'ports':{str(p):port(p) for p in [24394,24395,19544]}})
        server=http.server.ThreadingHTTPServer(('127.0.0.1',24395),Handler);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
        c,page=context('new-originals')
        _,seed_export=compare(page,'native-seed',seed)
        # Both native cancellation routes leave the original job and artwork map exactly unchanged.
        for m,method in zip(mapping,['close','escape']):
            page.locator('#edit-details').click();choose_svg(page,m['filename'])
            shot(page,'staged-'+method+'-before-cancel')
            if method=='close':page.locator('[data-close="details-dialog"]').click()
            else:page.locator('#detail-art').press('Escape')
            expect(page.locator('#details-dialog')).not_to_be_visible()
            compare(page,'cancel-'+method+'-whole-workspace-unchanged',seed,seed_export)
        expected=copy.deepcopy(seed);undo_records=[]
        for m in mapping:
            job=copy.deepcopy(next(j for j in original['jobs'] if j['id']==m['originalId']))
            job.update({'id':m['newId'],'art':m['filename']})
            page.locator('#new').click();expect(page.locator('#details-dialog')).to_be_visible()
            details_fields(page,job);choose_svg(page,m['filename'],keyboard=(m['originalId']=='LF-2602'))
            shot(page,m['originalId']+'-native-file-selected')
            page.locator('#details-form [type=submit]').click();expect(page.locator('#details-dialog')).not_to_be_visible()
            svg_matches(page,m['filename'])
            undo_records.append(text(page,'#notes',job['notes'],undo=True))
            fields(page,job)
            page.locator('#save').click()
            expected['jobs'].append(job);expected['artworks'][m['filename']]=(F/m['filename']).read_text()
            saved,path=compare(page,m['originalId']+'-first-native-save',expected)
            page.reload(wait_until='networkidle');compare(page,m['originalId']+'-first-native-save-reload',expected,path)
            svg_matches(page,m['filename'])
            event('original-svg-job-first-save',originalId=m['originalId'],newId=m['newId'],filename=m['filename'])
        # Enter each complete pending record using original194 fields; keep every saved job intact.
        for m in mapping:
            pending=copy.deepcopy(original['drafts'][m['originalId']]);pending.update({'id':m['newId'],'art':m['filename']})
            page.locator('[data-job="'+m['newId']+'"]').click()
            fields(page,pending)
            expected['drafts'][m['newId']]=pending
        full,full_path=compare(page,'complete-saved-plus-pending',expected)
        page.reload(wait_until='networkidle');compare(page,'complete-pending-reload',expected,full_path)
        # Existing Details footprint: show actual original filename and file-picker action together.
        page.locator('[data-job="MP-1043"]').click();page.locator('#edit-details').click()
        expect(page.locator('#detail-art')).to_have_value(mapping[0]['filename'])
        footprint=page.locator('.artwork-control').evaluate('(n)=>{const s=n.querySelector("select").getBoundingClientRect(),b=n.querySelector("button").getBoundingClientRect();return{select:{top:s.top,bottom:s.bottom,left:s.left,right:s.right},button:{top:b.top,bottom:b.bottom,left:b.left,right:b.right},rowWidth:n.getBoundingClientRect().width};}')
        assert abs(footprint['select']['top']-footprint['button']['top'])<1 and abs(footprint['select']['bottom']-footprint['button']['bottom'])<1
        shot(page,'original-filename-details-desktop')
        page.set_viewport_size({'width':390,'height':844});page.locator('#upload-art').scroll_into_view_if_needed();shot(page,'original-filename-details-phone390')
        page.set_viewport_size({'width':320,'height':480});page.locator('#upload-art').scroll_into_view_if_needed();shot(page,'original-filename-details-short320')
        page.locator('[data-close="details-dialog"]').click();page.set_viewport_size({'width':1440,'height':1000})
        for m in mapping:
            page.locator('[data-job="'+m['newId']+'"]').click();page.locator('#open-art').click();shot(page,m['originalId']+'-full-original-svg');page.locator('[data-close="art-dialog"]').click()
        save_json('native3/'+attempt+'-native-new-job-identity-mapping.json',{'original194IdsAndNaturalNativeNewIds':mapping,'allOtherSavedAndPendingFieldsExact':True,'allFourSeedJobsAndArtworksUnchanged':True,'notesWholeFieldNativeUndoRedo':undo_records,'artworkControlSameRow':footprint})
        close(c)
        # Independent native round-trip of the entire six-job/six-artwork/two-pending workspace.
        fresh,fp=context('fresh-restore');native_import(fp,full_path)
        compare(fp,'fresh-entire-workspace',expected,full_path);fp.reload(wait_until='networkidle');compare(fp,'fresh-entire-workspace-reload',expected,full_path)
        for m in mapping:fp.locator('[data-job="'+m['newId']+'"]').click();svg_matches(fp,m['filename'])
        shot(fp,'fresh-original-svg-workspace');close(fresh)
        # The final Details handler retains the earlier exact imported-art contact-only repair.
        regression,rp=context('contact-regression');native_import(rp,F/'native-saved-and-pending.json')
        compare(rp,'regression-original-import',original,F/'native-saved-and-pending.json')
        rp.locator('#edit-details').click();expect(rp.locator('#detail-art')).to_have_value('tide-original')
        trace=text(rp,'#details-form [name=contact]','Iris Chen / press coordinator',undo=True)
        rp.locator('#details-form [type=submit]').click()
        reg=copy.deepcopy(original);reg['drafts']['LF-2601']['contact']='Iris Chen / press coordinator'
        compare(rp,'regression-contact-only-pending',reg)
        rp.locator('#save').click();reg['jobs'][0]=reg['drafts'].pop('LF-2601')
        _,reg_path=compare(rp,'regression-contact-save',reg);rp.reload(wait_until='networkidle');compare(rp,'regression-contact-save-reload',reg,reg_path)
        assert reg['artworks']==original['artworks']
        save_json('native3/'+attempt+'-contact-regression.json',{'artReference':'tide-original','wholeNativeObjectExact':True,'wholeContactUndoRedo':trace,'bothOriginalSvgStringsUnchanged':True})
        close(regression)
        assert not any(errors.values()),errors
        result={'attempt':attempt,'at':now(),'source':'docs/studies/morrow-press/refinement-3/','nativeSvgChooser':True,'keyboardSvgChooser':True,'cancelAndEscapeEntireWorkspaceUnchanged':True,'sourceSvgOriginalBytes':[{'name':m['filename'],'bytes':(F/m['filename']).stat().st_size} for m in mapping],'completeOriginal194SavedAndPendingFields':True,'naturalCreationIdentityDifferences':mapping,'savedJobs':len(expected['jobs']),'pendingJobs':len(expected['drafts']),'artworkEntries':len(expected['artworks']),'entireSavedPlusPendingExportBytes':full_path.stat().st_size,'firstSaveReloadAndFreshEntireBytes':True,'allSeedJobsAndArtworkPreserved':True,'notesAndContactNativeWholeUndoRedo':True,'importedArtContactOnlyRegression':True,'sameExistingArtworkControlRow':True,'pageErrors':errors,'df':capacity()}
        save_json('svg-verification-'+attempt+'.json',result);event('qualified-complete',result=result);return result
    except Exception:
        failure=traceback.format_exc();save_json('svg-failure-'+attempt+'.json',{'at':now(),'traceback':failure,'pageErrors':errors})
        for i,c in enumerate(contexts):
            for j,p in enumerate(c.pages):
                try:shot(p,'failure-'+str(i)+'-'+str(j))
                except Exception:pass
        event('failed',traceback=failure);raise
    finally:
        for c in list(contexts):
            try:close(c)
            except Exception:pass
        if server:server.shutdown();server.server_close();thread.join(3)
        log.close();save_json('svg-runtime-closure-'+attempt+'.json',{'at':now(),'allOwnedContextsClosed':not contexts,'ports':{str(p):port(p) for p in [24394,24395,19544]},'resultComplete':result is not None,'df':capacity()})
