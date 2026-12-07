#!/usr/bin/env python3
"""Run the exact sealed194 workload through frozen1 and new2; call run(existing_playwright)."""
def run(pw, attempt='qualified'):
    from pathlib import Path
    from urllib.parse import unquote
    import json,copy,datetime,traceback,socket,subprocess,threading,http.server,os
    from playwright.sync_api import expect
    R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/morrow-evolution-195';E=R/'evidence/v08/morrow-evolution-195';W=R/'.artifacts/morrow-evolution-195';F=E/'fixtures';N=E/'native';N.mkdir(exist_ok=True);(E/'screens').mkdir(exist_ok=True)
    URL='http://127.0.0.1:24395/studies/morrow-press/'
    good=json.loads((F/'native-saved-and-pending.json').read_text());original=json.loads((F/'operator-native-input.json').read_text())
    bad_pending=json.loads((F/'native-after-blocked-details.json').read_text());bad_reload=json.loads((F/'native-failure-workspace-after-reload.json').read_text())
    first='LF-2601';second='LF-2602';contact='Iris Chen / press coordinator'
    contexts=[];all_errors={};all_failures={};server=None;thread=None;log=(E/'server.log').open('a')
    def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
    def save_json(path,value):
        p=E/path;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
    def event(kind,**values):
        with (E/'events.jsonl').open('a') as f:f.write(json.dumps({'at':now(),'attempt':attempt,'kind':kind,**values},ensure_ascii=False)+'\n')
    def port(p):
        with socket.socket() as s:s.settimeout(.15);return s.connect_ex(('127.0.0.1',p))==0
    def capacity():
        v=subprocess.check_output(['df','-P','/'],text=True);assert int(v.splitlines()[-1].split()[4].strip('%'))<80,v;return v
    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self,*a,**kw):super().__init__(*a,directory=str(R/'docs'),**kw)
        def log_message(self,fmt,*args):log.write(fmt%args+'\n');log.flush()
    def context(name,version,width=1440,height=1000):
        profile=W/'profiles'/(attempt+'-'+name);assert not profile.exists(),profile
        c=pw.chromium.launch_persistent_context(str(profile),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':width,'height':height},accept_downloads=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        contexts.append(c);p=c.pages[0];assert p.url=='about:blank';all_errors[name]=[];all_failures[name]=[]
        p.on('pageerror',lambda error:all_errors[name].append(str(error)));p.on('requestfailed',lambda request:all_failures[name].append({'url':request.url,'failure':request.failure}))
        p.goto(URL+'refinement-'+str(version)+'/',wait_until='networkidle')
        return c,p
    def close(c):c.close();contexts.remove(c)
    def shot(page,name):
        path=E/'screens'/(attempt+'-'+name+'.jpg');page.screenshot(path=str(path),type='jpeg',quality=88,animations='disabled');return str(path.relative_to(R))
    def menu(page):
        if page.locator('#workspace-menu').get_attribute('open') is None:page.locator('#workspace-menu>summary').click()
    def native_import(page,path):
        menu(page)
        with page.expect_file_chooser() as chooser:page.locator('#import').click()
        chooser.value.set_files(str(path));expect(page.locator('#import-dialog')).to_be_visible()
        expect(page.locator('#confirm-import')).to_be_visible();page.locator('#confirm-import').click()
        expect(page.locator('#import-dialog')).not_to_be_visible()
    def export(page,name):
        menu(page)
        with page.expect_download() as dl:page.locator('#export').click()
        target=N/(attempt+'-'+name+'.json');dl.value.save_as(str(target));return json.loads(target.read_text()),target
    def compare(page,name,expected,reference=None):
        obj,path=export(page,name);assert obj==expected,(name,'entire native object')
        art=[]
        for key,file in [('tide-original','operator-original-tide.svg'),('garage-original','operator-original-garage.svg')]:
            assert obj['artworks'][key].encode()==(F/file).read_bytes(),(name,key,'entire SVG bytes')
            art.append({'key':key,'source':str((F/file).relative_to(R)),'bytes':len(obj['artworks'][key].encode()),'entireOriginalSvgBytesEqual':True})
        if reference is not None:assert path.read_bytes()==reference.read_bytes(),(name,'entire native export bytes')
        save_json('native/'+attempt+'-'+name+'-comparison.json',{'entireObjectEqual':True,'entireExportBytesEqual':reference is not None,'allJobIdsAndOrder':list(j['id'] for j in obj['jobs']),'allDraftIds':list(obj['drafts']),'originalArtwork':art})
        return obj,path
    def input_text(page,selector,text,undo=False):
        control=page.locator(selector);old=control.input_value()
        control.click();control.press('Control+A');page.keyboard.insert_text(text);expect(control).to_have_value(text)
        trace={'before':old,'typed':text}
        if undo:
            control.press('Control+Z');expect(control).to_have_value(old);trace['undo']=control.input_value()
            control.press('Control+Shift+Z');expect(control).to_have_value(text);trace['redo']=control.input_value()
        page.keyboard.press('Tab');return trace
    def current_svg(page,expected):
        src=page.locator('#artwork').get_attribute('src')
        assert src and unquote(src.split(',',1)[1])==expected
        return {'entireDisplayedOriginalSvgEqual':True,'svgBytes':len(expected.encode())}
    def commit_expected(data):
        expected=copy.deepcopy(data);value=expected['drafts'].pop(first);idx=next(i for i,j in enumerate(expected['jobs']) if j['id']==first);expected['jobs'][idx]=value;return expected
    result=None
    try:
        assert not port(24394) and not port(24395) and port(19544)
        save_json('initial-environment-'+attempt+'.json',{'at':now(),'ports':{str(p):port(p) for p in [24394,24395,19544]},'df':capacity()})
        server=http.server.ThreadingHTTPServer(('127.0.0.1',24395),Handler);thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
        main_results=[]
        after_saved_path=None;after_saved=None
        for version in [1,2]:
            name='before1' if version==1 else 'after2'
            c,page=context(name,version)
            native_import(page,F/'operator-native-input.json');compare(page,name+'-complete-original-import',original)
            native_import(page,F/'native-saved-and-pending.json');compare(page,name+'-complete-saved-pending-import',good,F/'native-saved-and-pending.json')
            page.locator('#edit-details').click()
            options=page.locator('#details-form [name=art]').evaluate('(s)=>({value:s.value,options:[...s.options].map(o=>({value:o.value,label:o.label})),valid:s.checkValidity()})')
            if version==1:assert options['value']=='' and [x['value'] for x in options['options']]==['seed','repair','table','river']
            else:assert options['value']=='tide-original' and [x['value'] for x in options['options']]==list(good['artworks'])
            shot(page,name+'-original-details')
            undo=input_text(page,'#details-form [name=contact]',contact,undo=True)
            page.locator('#details-form button[type=submit]').click()
            if version==1:
                expect(page.locator('#details-dialog')).to_be_visible()
                shot(page,name+'-contact-apply-failure')
                page.locator('[data-close="details-dialog"]').click()
            else:expect(page.locator('#details-dialog')).not_to_be_visible()
            expected=copy.deepcopy(good);expected['drafts'][first]['contact']=contact
            if version==1:expected['drafts'][first]['art']=''
            pending,pending_path=compare(page,name+'-contact-only-pending',expected)
            page.locator('#save').click()
            saved_expected=commit_expected(expected)
            saved,saved_path=compare(page,name+'-contact-save',saved_expected)
            page.reload(wait_until='networkidle')
            reloaded,reloaded_path=compare(page,name+'-contact-save-reload',saved_expected,saved_path)
            if version==1:
                expect(page.locator('#job-title')).to_have_text('Workspace could not open')
                assert page.locator('#jobs [data-job]').count()==0
                assert any('replaceAll' in error for error in all_errors[name]),all_errors[name]
                shot(page,name+'-reload-failure')
            else:
                expect(page.locator('#job-title')).to_have_text(saved_expected['jobs'][0]['title'])
                assert page.locator('#jobs [data-job]').count()==2
                current_svg(page,good['artworks']['tide-original'])
                page.locator('#open-art').click();shot(page,name+'-full-original-art');page.locator('[data-close="art-dialog"]').click()
                page.set_viewport_size({'width':390,'height':844});page.locator('#edit-details').click();shot(page,name+'-phone-original-details');page.locator('[data-close="details-dialog"]').click()
                after_saved_path=saved_path;after_saved=saved
                assert not all_errors[name] and not all_failures[name]
            save_json('native/'+attempt+'-'+name+'-contact-proof.json',{'version':version,'originalOptions':options,'contactWholeFieldUndoRedo':undo,'onlyContactAndObservedBeforeArtMutation':True,'completeSaveReloadObjectAndBytes':True,'originalSvgBytesPreserved':True,'pageErrors':all_errors[name]})
            main_results.append({'version':version,'contactArt':pending['drafts'][first]['art'],'reloadWorks':version==2,'completeObjectsCompared':True})
            close(c)
        event('matched-contact-complete',results=main_results)
        # Fresh native restoration of the complete after2 result.
        c,page=context('fresh2',2)
        blank_storage=page.evaluate('({cookies:document.cookie,keys:Object.keys(localStorage)})')
        native_import(page,after_saved_path)
        compare(page,'fresh2-complete-restore',after_saved,after_saved_path)
        page.reload(wait_until='networkidle');compare(page,'fresh2-complete-reload',after_saved,after_saved_path)
        current_svg(page,original['artworks']['tide-original']);assert not all_errors['fresh2']
        save_json('native/'+attempt+'-fresh-proof.json',{'newPersistentProfile':True,'nativeImportAndReexportWholeBytes':True,'initialAppStorage':blank_storage})
        close(c)
        # Repair the actual first broken native export without assigning an artwork during import.
        for scenario,fixture_name,broken in [('broken-pending','native-after-blocked-details.json',bad_pending),('broken-reload','native-failure-workspace-after-reload.json',bad_reload)]:
            c,page=context(scenario,2)
            native_import(page,F/fixture_name);compare(page,scenario+'-unchanged-import',broken,F/fixture_name)
            assert page.locator('#jobs [data-job]').count()==2
            expect(page.locator('#missing-art')).to_be_visible();expect(page.locator('#save-message')).to_contain_text('Artwork missing')
            assert page.locator('#artwork').get_attribute('src') is None
            shot(page,scenario+'-recoverable-missing-art')
            page.locator('#open-art').click();expect(page.locator('#details-dialog')).to_be_visible()
            selection=page.locator('#details-form [name=art]')
            assert selection.input_value()=='' and selection.evaluate('(s)=>s.checkValidity()') is False
            original_contact=broken['drafts'][first]['contact']
            input_text(page,'#details-form [name=contact]',original_contact+' / unsaved repair check')
            page.locator('#details-form button[type=submit]').click()
            expect(page.locator('#details-dialog')).to_be_visible()
            page.locator('[data-close="details-dialog"]').click()
            compare(page,scenario+'-invalid-apply-atomic',broken)
            page.locator('#edit-details').click();selection.select_option('tide-original')
            assert selection.evaluate('(s)=>s.checkValidity()') is True
            page.locator('#details-form button[type=submit]').click()
            expect(page.locator('#details-dialog')).not_to_be_visible()
            repaired=copy.deepcopy(broken);repaired['drafts'][first]['art']='tide-original'
            _,repair_path=compare(page,scenario+'-explicit-art-only-repair',repaired)
            current_svg(page,original['artworks']['tide-original'])
            page.locator('#save-message').click();expect(page.locator('#changes-dialog')).to_be_visible()
            if scenario=='broken-reload':expect(page.locator('#changed-values')).to_contain_text('Missing artwork')
            shot(page,scenario+'-pending-repair-review');page.locator('[data-close="changes-dialog"]').click()
            page.reload(wait_until='networkidle');compare(page,scenario+'-repair-reload',repaired,repair_path)
            trace=input_text(page,'#notes',repaired['drafts'][first]['notes']+'\nRepair operator: original artwork selected explicitly.',undo=True)
            page.locator('#notes').press('Control+Z');expect(page.locator('#notes')).to_have_value(repaired['drafts'][first]['notes']);page.keyboard.press('Tab')
            compare(page,scenario+'-native-undo-restores-exact',repaired,repair_path)
            explicit_followups=[]
            if scenario=='broken-reload':
                page.locator('#save').click()
                validity=page.locator('#job-form').evaluate('(f)=>[...f.elements].filter(e=>e.willValidate&&!e.validity.valid).map(e=>({id:e.id,value:e.value,message:e.validationMessage}))')
                assert any(v['id']=='due' for v in validity),validity
                compare(page,scenario+'-existing-validation-preserves-object',repaired,repair_path)
                page.locator('#ink2').select_option('Coral');repaired['drafts'][first]['inks'][1]='Coral'
                page.locator('#due').fill('2026-12-12');repaired['drafts'][first]['due']='2026-12-12'
                explicit_followups=[{'field':'inks[1]','before':'Cobalt','after':'Coral','action':'existing Second ink select'},{'field':'due','before':'','after':'2026-12-12','action':'existing Due date input'}]
                page.set_viewport_size({'width':320,'height':480});page.locator('#notes').click();shot(page,scenario+'-short-phone-native-notes')
                page.set_viewport_size({'width':1440,'height':1000})
            page.locator('#save').click();saved_expected=commit_expected(repaired)
            _,saved_path=compare(page,scenario+'-explicit-repair-save',saved_expected)
            page.reload(wait_until='networkidle');compare(page,scenario+'-explicit-repair-save-reload',saved_expected,saved_path)
            assert not all_errors[scenario] and not all_failures[scenario]
            save_json('native/'+attempt+'-'+scenario+'-repair-proof.json',{'importPreservesEntireObservedBadFile':True,'noAutomaticArtworkSubstitution':True,'existingPreviewAndStatusOpenDetails':True,'invalidApplyLeavesWholeObjectUnchanged':True,'onlyExplicitArtworkChange':True,'completeNativeUndoRedoTrace':trace,'explicitFollowupsRequiredByExistingInvalidFields':explicit_followups,'entireSaveReloadEqual':True,'originalSvgBytesEqual':True})
            close(c)
        event('both-original-broken-files-repaired')
        # Exact same complete fixture and viewport for the original clipping and intrinsic-height fix.
        metrics=[]
        enlarge=r"""() => {
          const nodes=[...document.querySelectorAll('*')].filter(n=>n instanceof HTMLElement&&n!==document.documentElement);
          const base=nodes.map((n,i)=>{const c=getComputedStyle(n);return {n,i,font:parseFloat(c.fontSize),line:c.lineHeight,linePx:parseFloat(c.lineHeight)};});
          const style=document.createElement('style');style.id='text195-proof';
          style.textContent=base.map(o=>{o.n.setAttribute('data-text195',String(o.i));return '[data-text195="'+o.i+'"]{font-size:'+o.font*2+'px!important;'+(Number.isFinite(o.linePx)?'line-height:'+o.linePx*2+'px!important;':'')+'}';}).join('\n');
          document.head.append(style);
          return base.map(o=>{const c=getComputedStyle(o.n),r=o.n.getBoundingClientRect();return {tag:o.n.tagName,id:o.n.id,visible:r.width>0&&r.height>0,fontBefore:o.font,fontAfter:parseFloat(c.fontSize),lineBefore:o.line,lineAfter:c.lineHeight,fontDoubled:Math.abs(parseFloat(c.fontSize)-o.font*2)<.02,lineDoubled:!Number.isFinite(o.linePx)||Math.abs(parseFloat(c.lineHeight)-o.linePx*2)<.02};});
        }"""
        measure=r"""() => ({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,root:getComputedStyle(document.documentElement).fontSize,zoom:getComputedStyle(document.documentElement).zoom,docWidth:document.documentElement.scrollWidth,sidebar:document.querySelector('.sidebar').getBoundingClientRect().width,controls:['search','filter'].map(id=>{const n=document.getElementById(id),c=getComputedStyle(n),r=n.getBoundingClientRect();return {id,value:n.value,top:r.top,height:r.height,font:parseFloat(c.fontSize),lineHeight:c.lineHeight,paddingTop:parseFloat(c.paddingTop),paddingBottom:parseFloat(c.paddingBottom),borderTop:parseFloat(c.borderTopWidth),borderBottom:parseFloat(c.borderBottomWidth),availableTextHeight:r.height-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom)-parseFloat(c.borderTopWidth)-parseFloat(c.borderBottomWidth)};})})"""
        for version in [1,2]:
            name='text'+str(version);c,page=context(name,version)
            native_import(page,F/'native-saved-and-pending.json')
            compare(page,name+'-same-complete-fixture',good,F/'native-saved-and-pending.json')
            page.locator('#quantity').click();page.keyboard.press('Tab')
            before=page.evaluate(measure);shot(page,name+'-normal-desktop')
            audit=page.evaluate(enlarge);after=page.evaluate(measure)
            assert after['root']=='16px' and after['zoom']=='1' and after['width']==1440 and after['height']==1000 and after['dpr']==1 and after['sidebar']==240
            assert all(x['fontDoubled'] and x['lineDoubled'] for x in audit if x['visible'])
            shot(page,name+'-true2x-desktop')
            if version==2:
                for control in after['controls']:assert control['availableTextHeight']+1>=float(control['lineHeight'].removesuffix('px')),control
            metrics.append({'version':version,'normal':before,'true2x':after})
            save_json('visual/'+attempt+'-'+name+'-all-font-lineheight.json',audit)
            close(c)
        save_json('visual/'+attempt+'-matched-controls.json',metrics)
        assert not all_errors['text1'] and not all_errors['text2']
        result={'attempt':attempt,'at':now(),'exactFrozen1FailureReproduced':True,'mainMatchedContactJourney':main_results,'original194WholeObjectsAndBothSvgFiles':True,'contactNativeWholeUndoRedo':True,'after2SaveReloadWholeNativeBytes':True,'independentFreshNativeRestore':True,'bothOriginalBrokenFilesExplicitlyRepaired':True,'invalidApplyAtomic':True,'noSilentArtworkSubstitution':True,'nativeUndoRestoresWholePendingObject':True,'strict2xRoot16Zoom1':True,'matchedControlMeasurements':metrics,'before1ExpectedErrors':all_errors['before1'],'allOtherPageErrors':{k:v for k,v in all_errors.items() if k!='before1'},'requestFailures':all_failures,'df':capacity()}
        assert not any(result['allOtherPageErrors'].values()) and not any(all_failures.values())
        save_json('verification-'+attempt+'.json',result);event('qualified-complete',result=result);return result
    except Exception:
        error=traceback.format_exc();save_json('failure-'+attempt+'.json',{'at':now(),'traceback':error,'pageErrors':all_errors,'requestFailures':all_failures})
        for i,c in enumerate(contexts):
            for j,p in enumerate(c.pages):
                try:shot(p,'failure-'+str(i)+'-'+str(j))
                except Exception:pass
        event('failed',traceback=error);raise
    finally:
        for c in list(contexts):
            try:close(c)
            except Exception:pass
        if server:server.shutdown();server.server_close();thread.join(3)
        log.close();save_json('runtime-closure-'+attempt+'.json',{'at':now(),'allOwnedContextsClosed':not contexts,'ports':{str(p):port(p) for p in [24394,24395,19544]},'df':capacity(),'resultComplete':result is not None})
