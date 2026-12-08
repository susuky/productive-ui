"""Private runtime, normal UI actions and complete native observations for Kanso226."""
from pathlib import Path
from datetime import datetime, timezone
import copy, json, os, re, socket, subprocess, time, traceback, zipfile
from playwright.sync_api import sync_playwright

ROOT=Path('/home/nvidia/ping/productive-ui')
DOC=ROOT/'docs/reviews/v08/kanso-offline-226'
ART=ROOT/'.artifacts/kanso-offline-226'
EVIDENCE=ROOT/'evidence/v08/kanso-offline-226'
FROZEN=ROOT/'.artifacts/release-integration-222/kanso-source'
FIXTURE=ROOT/'evidence/v08/kanso-evolution-212/019-input-unsaved-native.zip'
SERVER=ROOT/'.artifacts/kanso-evolution-212/server.mjs'
NODE=Path('/home/nvidia/.nvm/versions/node/v24.15.0/bin/node')
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
RIVER='248070a7-c870-4b91-ae22-f84eb4868485'
COURSE='1833b959-9edf-4354-8726-0075c5179b47'

def native(path):
    with zipfile.ZipFile(path) as archive:
        return json.loads(archive.read('workspace.json'))

def differences(before,after,path='$'):
    result=[]
    if type(before)!=type(after):
        return [{'path':path,'before':before,'after':after,'kind':'type'}]
    if isinstance(before,dict):
        for key in sorted(set(before)|set(after)):
            if key not in before:result.append({'path':path+'.'+key,'before':'[missing]','after':after[key],'kind':'added'})
            elif key not in after:result.append({'path':path+'.'+key,'before':before[key],'after':'[missing]','kind':'removed'})
            else:result.extend(differences(before[key],after[key],path+'.'+key))
    elif isinstance(before,list):
        if len(before)!=len(after):result.append({'path':path+'.length','before':len(before),'after':len(after),'kind':'length'})
        for i in range(max(len(before),len(after))):
            if i>=len(before):result.append({'path':path+'['+str(i)+']','before':'[missing]','after':after[i],'kind':'added'})
            elif i>=len(after):result.append({'path':path+'['+str(i)+']','before':before[i],'after':'[missing]','kind':'removed'})
            else:result.extend(differences(before[i],after[i],path+'['+str(i)+']'))
    elif before!=after:result.append({'path':path,'before':before,'after':after,'kind':'value'})
    return result

def port_open(port):
    with socket.socket() as sock:
        sock.settimeout(.2)
        return sock.connect_ex(('127.0.0.1',port))==0

def editor(page):
    return page.locator('[contenteditable=true]').first

class Run:
    def __init__(self,version,attempt,port):
        assert version in ('before','candidate') and attempt.replace('-','').replace('_','').isalnum()
        assert port in (24630,24632)
        self.version=version
        self.label=version+'-'+attempt
        self.art=ART/self.label
        self.ev=EVIDENCE/self.label
        assert not self.art.exists() and not self.ev.exists()
        self.art.mkdir(parents=True)
        self.ev.mkdir(parents=True)
        for name in ['screens','native','originals']:(self.ev/name).mkdir()
        self.dist=ART/(version+'-dist')
        assert (self.dist/'index.html').is_file()
        self.entry=re.search(r'/assets/index-[^"]+[.]js',(self.dist/'index.html').read_text()).group()
        self.report={'case':self.label,'entry':self.entry,'mode':'normal-ui','fixture':str(FIXTURE),'complete':False,'checks':[],'events':[],'pageErrors':[]}
        self.port=port
        self.servers={}
        self.contexts={}
        self.pw=sync_playwright().start()
        self.event('start',dist=str(self.dist))
    def dump(self,name,value):
        path=self.ev/(name+'.json')
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
        return path
    def flush(self):
        self.dump('report',self.report)
    def event(self,event,**data):
        row={'at':datetime.now(timezone.utc).isoformat(),'event':event,**data}
        self.report['events'].append(row)
        self.flush()
        print(json.dumps({'case':self.label,**row},ensure_ascii=False),flush=True)
    def check(self,name,passed,**data):
        self.report['checks'].append({'name':name,'passed':bool(passed),**data})
        self.event('check',name=name,passed=bool(passed))
        return bool(passed)
    def start(self,name,port=None):
        port=port or self.port
        assert name not in self.servers and not port_open(port) and not port_open(port+1)
        state=self.art/('state-'+name)
        logfile=(self.ev/('runtime-'+name+'.log')).open('a')
        environment={**os.environ,'PATH':str(NODE.parent)+':'+os.environ['PATH'],'DATA_DIR':str(state),'PORT':str(port),'PREVIEW_PORT':str(port+1),'KANSO_DIST_DIR':str(self.dist)}
        process=subprocess.Popen([str(NODE),str(SERVER)],cwd=FROZEN,env=environment,stdin=subprocess.PIPE,stdout=logfile,stderr=subprocess.STDOUT,text=True)
        self.servers[name]={'process':process,'log':logfile,'port':port}
        for _ in range(200):
            if port_open(port):break
            assert process.poll() is None,'Owned runtime exited'
            time.sleep(.1)
        assert port_open(port)
        self.event('server-start',name=name,pid=process.pid,port=port,previewPort=port+1,state=str(state))
        return 'http://127.0.0.1:'+str(port)+'/'
    def stop(self,name):
        owned=self.servers.pop(name)
        process=owned['process']
        if process.poll() is None:
            process.stdin.write('close\n')
            process.stdin.flush()
        result=process.wait(timeout=20)
        owned['log'].close()
        assert result==0 and not port_open(owned['port']) and not port_open(owned['port']+1)
        self.event('server-stop',name=name,pid=process.pid,exitCode=result,bothPortsClosed=True)
    def browser(self,name,profile=None,offline=False):
        assert name not in self.contexts
        profile=profile or self.art/('profile-'+name)
        context=self.pw.chromium.launch_persistent_context(str(profile),executable_path=CHROME,headless=True,args=['--no-sandbox'],accept_downloads=True,viewport={'width':1440,'height':1000})
        context.set_default_timeout(15000)
        # Offline is set before any application URL in this new Chrome process.
        if offline:context.set_offline(True)
        assert all(page.url=='about:blank' for page in context.pages)
        page=context.pages[0] if context.pages else context.new_page()
        assert page.url=='about:blank'
        page.on('pageerror',lambda error:self.report['pageErrors'].append({'browser':name,'message':str(error)}))
        self.contexts[name]=context
        self.event('browser-start',name=name,profile=str(profile),offlineBeforeNavigation=offline)
        return context,page,profile
    def close_browser(self,name):
        context=self.contexts.pop(name)
        for page in context.pages:
            if not page.is_closed():page.goto('about:blank')
        context.close()
        self.event('whole-browser-closed',name=name)
    def shot(self,name,page):
        page.screenshot(path=str(self.ev/'screens'/(name+'.png')),full_page=True)
        self.dump('screens/'+name,page.evaluate("""() => ({url:location.href,online:navigator.onLine,text:document.body.innerText,title:document.querySelector('textarea.document-title')?.value,editors:[...document.querySelectorAll('[contenteditable=true]')].map(e=>e.innerText)})"""))
    def close(self):
        for name in list(self.contexts):
            try:self.close_browser(name)
            except Exception as error:self.report.setdefault('cleanupErrors',[]).append(str(error))
        for name in list(self.servers):
            try:self.stop(name)
            except Exception as error:self.report.setdefault('cleanupErrors',[]).append(str(error))
        self.pw.stop()
        self.flush()

def import_workspace(run,page,base,path,label):
    page.goto(base,wait_until='domcontentloaded')
    page.get_by_role('button',name='開始書寫',exact=True).wait_for()
    run.shot(label+'-empty',page)
    page.locator('#workspace-import-files').set_input_files(str(path))
    page.locator('textarea.document-title').wait_for(timeout=45000)
    page.get_by_role('button',name='已同步',exact=True).wait_for(timeout=45000)
    run.event('normal-native-import',file=str(path),label=label)

def export_workspace(run,page,label):
    page.get_by_role('button',name='設定',exact=True).click()
    with page.expect_download(timeout=45000) as download:
        page.get_by_role('button',name='匯出工作空間',exact=True).click()
    path=run.ev/'native'/(label+'.zip')
    download.value.save_as(str(path))
    page.keyboard.press('Escape')
    contents=native(path)
    run.dump('native/'+label+'-workspace',contents)
    with zipfile.ZipFile(path) as archive:
        run.dump('native/'+label+'-members',[{'path':item.filename,'bytes':item.file_size} for item in archive.infolist()])
    run.event('native-export',label=label,path=str(path),notes=len(contents['notes']),attachments=len(contents['attachments']))
    return path

def home(page):
    page.locator('.brand-home').click()
    page.locator('[data-desk-note]').first.wait_for()

def open_note(page,identifier):
    home(page)
    page.locator('[data-desk-note="'+identifier+'"]').click()
    editor(page).wait_for()

def search_note(run,page):
    page.keyboard.press('Control+k')
    field=page.get_by_role('combobox',name='搜尋與指令',exact=True)
    field.fill('河岸修繕工作坊')
    page.locator('.command-results[aria-busy=false]').wait_for()
    page.locator('.command-row[data-result-kind=note]').first.click()
    page.wait_for_function("(id) => new URLSearchParams(location.search).get('note') === id && !!new URLSearchParams(location.search).get('block')",arg=RIVER,timeout=20000)
    editor(page).wait_for()
    route=page.evaluate("({url:location.href,note:new URLSearchParams(location.search).get('note'),block:new URLSearchParams(location.search).get('block')})")
    assert route['note']==RIVER and route['block']
    locator=page.locator('.bn-editor [data-id="'+route['block']+'"]').first
    assert locator.count(), 'Search target must begin as a real visible document block'
    route['blockText']=locator.inner_text()
    route['fullEditorText']=editor(page).inner_text()
    run.dump('native/original-search-route',route)
    run.shot('online-valid-search-link',page)
    return route

def prepare_offline(run,page,label):
    page.get_by_role('button',name='設定',exact=True).click()
    page.get_by_role('button',name='離線下載',exact=True).click()
    existing=page.get_by_role('button',name='更新下載 完整工作區',exact=True)
    if existing.count():existing.click()
    else:
        page.get_by_label('離線下載範圍',exact=True).select_option('workspace')
        page.get_by_role('button',name='下載',exact=True).click()
    page.wait_for_function("() => { const pack = document.querySelector('.offline-pack'); const button = [...document.querySelectorAll('.offline-pack button')].find(e => e.getAttribute('aria-label') === '更新下載 完整工作區'); return pack?.innerText.includes('12 篇') && pack.innerText.includes('已下載') && button && !button.disabled; }",timeout=60000)
    run.shot(label+'-full-download',page)
    pack=page.locator('.offline-pack').inner_text()
    assert '12' in pack and '已下載' in pack
    run.event('normal-complete-workspace-download',label=label,visibleText=pack)
    page.keyboard.press('Escape')
    page.wait_for_function('!!navigator.serviceWorker.controller')

def original_bytes(run,left,right,label):
    before=native(left)
    after=native(right)
    right_by_id={item['id']:item for item in after['attachments']}
    rows=[]
    with zipfile.ZipFile(left) as old,zipfile.ZipFile(right) as new:
        for item in before['attachments']:
            target=right_by_id.get(item['id'])
            first=old.read('attachments/'+item['path'])
            last=new.read('attachments/'+target['path']) if target else None
            rows.append({'id':item['id'],'name':item['name'],'beforeBytes':len(first),'afterBytes':len(last) if last is not None else None,'directBytesEqual':first==last})
        draft_rows=[]
        for draft in before.get('captureDrafts',[]):
            target=next((item for item in after.get('captureDrafts',[]) if item['key']==draft['key']),None)
            for index,item in enumerate(draft.get('files',[])):
                target_file=target['files'][index] if target and index<len(target.get('files',[])) else None
                first=old.read(item['path'])
                last=new.read(target_file['path']) if target_file else None
                draft_rows.append({'key':draft['key'],'index':index,'beforeBytes':len(first),'afterBytes':len(last) if last is not None else None,'directBytesEqual':first==last})
    run.dump('native/'+label+'-all-original-bytes',{'attachments':rows,'pendingCaptureFiles':draft_rows})
    return run.check(label+'-all-original-bytes',len(rows)==10 and all(row['directBytesEqual'] for row in rows+draft_rows),attachments=len(rows),captureFiles=len(draft_rows))

def compare_workspace(run,left,right,label,edited_note=None):
    a=native(left)
    b=native(right)
    run.dump('native/'+label+'-complete-differences',differences(a,b))
    # Keep the full observed differences. Transport timestamp/origin and physical
    # restored attachment paths are the only normalizations for an unchanged import.
    normalized=copy.deepcopy(b)
    normalized['exported_at']=a['exported_at']
    normalized['sourceOrigins']=a['sourceOrigins']
    physical={item['id']:item['path'] for item in a['attachments']}
    for item in normalized['attachments']:
        if item['id'] in physical:item['path']=physical[item['id']]
    if edited_note:
        old_notes={item['id']:item for item in a['notes']}
        current={item['id']:item for item in normalized['notes']}
        checks={'noteOrderAndIDs':[item['id'] for item in a['notes']]==[item['id'] for item in normalized['notes']]}
        for identifier,item in old_notes.items():
            if identifier==edited_note:continue
            checks['untouched:'+identifier]=item==current.get(identifier)
        for key in a:
            if key in ('notes','exported_at','sourceOrigins'):continue
            old_value=a[key]
            new_value=normalized.get(key)
            if isinstance(old_value,list) and old_value and all(isinstance(row,dict) and ('note_id' in row or 'noteId' in row) for row in old_value):
                checks['retained:'+key]=isinstance(new_value,list) and all(row in new_value for row in old_value) and all(row in old_value or row.get('note_id',row.get('noteId'))==edited_note for row in new_value)
            else:checks['top:'+key]=old_value==new_value
        checks['noNewTopLevelMetadata']=set(a)==set(normalized)
        run.dump('native/'+label+'-unrelated-checks',checks)
        return run.check(label+'-unrelated-workspace-exact',all(checks.values()),checks=checks)
    diff=differences(a,normalized)
    run.dump('native/'+label+'-qualified-differences',diff)
    return run.check(label+'-complete-workspace-exact',not diff,differenceCount=len(diff))

def capture_draft(run,page,expected,label):
    home(page)
    page.set_viewport_size({'width':390,'height':844})
    page.locator('.mobile-dock-capture').click()
    field=page.get_by_role('textbox',name='快速記錄內容',exact=True)
    value=field.input_value()
    run.dump('native/'+label+'-full-capture',{'expected':expected['captureDrafts'][0]['data']['text'],'actual':value})
    run.check(label+'-capture-text-exact',value==expected['captureDrafts'][0]['data']['text'])
    run.check(label+'-capture-original-present',page.get_by_text('original-unsaved-draft-attachment.txt',exact=True).is_visible())
    run.shot(label+'-capture',page)
    page.keyboard.press('Escape')
    page.set_viewport_size({'width':1440,'height':1000})

def visible_originals(run,page,label):
    open_note(page,COURSE)
    image=page.locator('img[alt="workshop-layout.png"]')
    image.scroll_into_view_if_needed()
    page.wait_for_function("(selector) => document.querySelector(selector)?.naturalWidth > 0",arg='img[alt="workshop-layout.png"]')
    geometry=image.evaluate('(e)=>({width:e.naturalWidth,height:e.naturalHeight,url:e.currentSrc})')
    run.check(label+'-full-image',geometry['width']==1000 and geometry['height']==700,geometry=geometry)
    image.click()
    run.shot(label+'-original-image',page)
    page.keyboard.press('Escape')
    with page.expect_download() as download:
        page.get_by_role('link',name='下載附件 material-budget.csv',exact=True).click()
    path=run.ev/'originals'/(label+'-material-budget.csv')
    download.value.save_as(str(path))
    file=next(item for item in native(FIXTURE)['attachments'] if item['name']=='material-budget.csv' and item['note_id']==COURSE)
    with zipfile.ZipFile(FIXTURE) as archive:
        same=path.read_bytes()==archive.read('attachments/'+file['path'])
    run.check(label+'-download-complete-csv',same,bytes=path.stat().st_size)

def compare_initial_import(run,path):
    original=native(FIXTURE)
    imported=native(path)
    observed=differences(original,imported)
    run.dump('native/initial-import-complete-differences',observed)
    final_note='35dd1d83-46ec-46e4-8bee-3aabd8a34e83'
    index=next(index for index,note in enumerate(original['notes']) if note['id']==final_note)
    old=original['notes'][index]
    current=imported['notes'][index]
    expected={'icon':'','list_created_at':old['created_at'],'parentPageId':None,'parent_page_id':None,'trashed_by_parent':None}
    hydration={'$.notes['+str(index)+'].'+key:value for key,value in expected.items()}
    position=current.get('position')
    start=datetime.fromisoformat(run.report['events'][0]['at']).timestamp()*1000
    end=datetime.fromisoformat(imported['exported_at'].replace('Z','+00:00')).timestamp()*1000
    position_valid=isinstance(position,int) and start<=position<=end
    hydration['$.notes['+str(index)+'].position']=position
    allowed=lambda row:row['path']=='$.exported_at' or row['path'].startswith('$.sourceOrigins') or bool(re.fullmatch(r'\$\.attachments\[\d+\]\.path',row['path'])) or (row['kind']=='added' and row['path'] in hydration and row['after']==hydration[row['path']])
    checks={'allOriginalNativeValuesRetained':all(allowed(row) for row in observed),'onlyExpectedOfflineNoteHydration':current['id']==final_note and all(key not in old and current.get(key)==value for key,value in expected.items()) and 'position' not in old and position_valid,'noteOrderAndIDs':[note['id'] for note in original['notes']]==[note['id'] for note in imported['notes']],'notes':len(imported['notes'])==12,'notebooks':len(imported['notebooks'])==6,'attachments':len(imported['attachments'])==10}
    run.dump('native/initial-import-qualified-checks',{'checks':checks,'explicitHydration':hydration})
    return run.check('initial-complete-native-import',all(checks.values()),checks=checks)

def unchanged_archive_members(run,left,right,label):
    original=native(left)
    restored=native(right)
    destination={item['id']:item for item in restored['attachments']}
    paths={item['path']:destination[item['id']]['path'] for item in original['attachments'] if item['id'] in destination}
    mapping={'attachments/'+old:'attachments/'+new for old,new in paths.items()}
    rows=[]
    with zipfile.ZipFile(left) as before,zipfile.ZipFile(right) as after:
        old_names=before.namelist()
        new_names=set(after.namelist())
        expected_names={mapping.get(name,name) for name in old_names}
        for name in old_names:
            target=mapping.get(name,name)
            first=before.read(name)
            last=after.read(target) if target in new_names else None
            exact=first==last
            expected=first
            if name.startswith('notes/') and name.endswith('.md'):
                for old,new in paths.items():expected=expected.replace(old.encode(),new.encode())
            qualified=last==expected
            rows.append({'before':name,'after':target,'beforeBytes':len(first),'afterBytes':len(last) if last is not None else None,'directBytesEqual':exact,'qualifiedPhysicalPathsEqual':qualified,'manifestComparedAsCompleteJSON':name=='workspace.json'})
        extra=sorted(new_names-expected_names)
        missing=sorted(expected_names-new_names)
    run.dump('native/'+label+'-every-native-member',{'members':rows,'missing':missing,'additional':extra})
    return run.check(label+'-every-native-member',not missing and not extra and all(row['directBytesEqual'] or row['qualifiedPhysicalPathsEqual'] or row['manifestComparedAsCompleteJSON'] for row in rows),members=len(rows),missing=missing,additional=extra)
