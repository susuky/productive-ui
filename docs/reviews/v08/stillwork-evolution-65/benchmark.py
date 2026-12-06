"""Repeatable native UI benchmark for Stillwork 37 -> 38. Run from repository root."""
from pathlib import Path
import json, time, traceback, copy
from playwright.sync_api import sync_playwright
ROOT=Path.cwd()
ART=ROOT/'.artifacts/stillwork-evolution-65'
EVID=ROOT/'evidence/v08/stillwork-evolution-65'
REVIEW=ROOT/'docs/reviews/v08/stillwork-evolution-65'
for directory in [ART,EVID,REVIEW]:directory.mkdir(parents=True,exist_ok=True)
BEFORE='http://127.0.0.1:19544/studies/stillwork/refinement-37/demo/'
AFTER='http://127.0.0.1:19544/studies/stillwork/refinement-38/demo/'
CHROME='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome'
ORIGINAL=json.loads((ROOT/'evidence/v08/ordinary-cold-62/external-original.json').read_text())['stillwork']
SOURCE_PATH=ROOT/'evidence/v08/ordinary-cold-62/stillwork-native-source.json'
SOURCE=json.loads(SOURCE_PATH.read_text())
RUN=str(int(time.time()))
RESULT={'run':RUN,'events':[],'screenshots':[],'pageErrors':[],'comparisons':{},'enlargement':[]}
ENLARGE=(ROOT/'skills/productive-ui/scripts/text-enlargement.mjs').read_text()
(ART/'text-enlargement-used.mjs').write_text(ENLARGE)
enlarge_fn=ENLARGE[ENLARGE.index('export async function enlargeText'):ENLARGE.index('export async function observeEnlargedText')].replace('export ','',1)
observe_fn=ENLARGE[ENLARGE.index('export async function observeEnlargedText'):ENLARGE.index('export function restoreText')].replace('export ','',1)
MID_OLD='現場印製 120 份導覽卡，分三個時段發放。'
MID_NEW='現場印製 144 份導覽卡，分四個時段發放。'
AUTHORED={'source':ORIGINAL,'middleNoteBefore':MID_OLD,'middleNoteAfter':MID_NEW,'newLinkedTitle':'彩排現場交接｜Sofia・以安 — 冬季城市閱讀展','newLinkedBody':ORIGINAL['reply']}
(EVID/'authored-values.json').write_text(json.dumps(AUTHORED,ensure_ascii=False,indent=2))
def log(name,**values):
    RESULT['events'].append({'name':name,**values})
    print(name,json.dumps(values,ensure_ascii=False),flush=True)
def dump(name,value):
    (EVID/name).write_text(json.dumps(value,ensure_ascii=False,indent=2))
def compare(a,b,path='$'):
    rows=[]
    if isinstance(a,dict) and isinstance(b,dict):
        for key in sorted(set(a)|set(b)):
            if key not in a: rows.append({'path':path+'.'+key,'sourceMissing':True,'actual':b[key],'equal':False})
            elif key not in b: rows.append({'path':path+'.'+key,'source':a[key],'actualMissing':True,'equal':False})
            else: rows+=compare(a[key],b[key],path+'.'+key)
    elif isinstance(a,list) and isinstance(b,list):
        for i in range(max(len(a),len(b))):
            if i>=len(a):rows.append({'path':path+'['+str(i)+']','sourceMissing':True,'actual':b[i],'equal':False})
            elif i>=len(b):rows.append({'path':path+'['+str(i)+']','source':a[i],'actualMissing':True,'equal':False})
            else:rows+=compare(a[i],b[i],path+'['+str(i)+']')
    else: rows.append({'path':path,'source':a,'actual':b,'equal':a==b})
    return rows
def expect_equal(name,a,b,ignore=()):
    rows=compare(a,b);bad=[r for r in rows if not r['equal'] and r['path'] not in ignore]
    dump(name+'.json',{'rows':rows,'ignoredPaths':list(ignore),'unexpectedDifferences':bad})
    RESULT['comparisons'][name]={'rows':len(rows),'unexpectedDifferences':len(bad)}
    assert not bad,(name,bad)
def settle(p):
    p.evaluate('document.fonts.ready')
    p.wait_for_timeout(70)
def screenshot(p,name):
    settle(p)
    path=REVIEW/(name+'.png');p.screenshot(path=str(path))
    observation=p.evaluate("""() => ({viewport:{width:innerWidth,height:innerHeight},fonts:{status:document.fonts.status,manrope:document.fonts.check('14px Manrope')},rootFont:getComputedStyle(document.documentElement).fontSize,bodyFont:getComputedStyle(document.body).fontSize,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,focused:document.activeElement?.id||document.activeElement?.tagName,visibleControls:[...document.querySelectorAll('button,summary,input,textarea,select')].filter(el=>el.checkVisibility()).map(el=>{const r=el.getBoundingClientRect();return {id:el.id,label:el.getAttribute('aria-label')||el.textContent?.trim()||el.getAttribute('name'),x:r.x,y:r.y,width:r.width,height:r.height}})})""")
    dump(name+'.json',observation);RESULT['screenshots'].append(name)
    assert observation['fonts']['status']=='loaded' and observation['fonts']['manrope'],name
def scale(p,label):
    data=p.evaluate(enlarge_fn,{'factor':2,'includeRoot':False})
    dump(label+'-text2x.json',data);RESULT['enlargement'].append({'name':label,**{k:data[k] for k in ['complete','includesHTML','rootFontSize','fontMismatchCount','numericLineHeightMismatchCount','appearanceMismatchCount']}})
    assert data['complete'] and not data['includesHTML'] and data['rootFontSize']['original']==data['rootFontSize']['actual'],label
    return data
def observe(p,label):
    data=p.evaluate(observe_fn,label);dump(label+'-postinteraction-text2x.json',data)
    return data
def restore(p):
    p.evaluate('() => window.__puiTextEnlargement?.restore()')
def import_native(p,path):
    if p.locator('.demo-options').get_attribute('open') is None:p.get_by_label('Workspace options',exact=True).click()
    with p.expect_file_chooser() as chooser:
        p.get_by_role('button',name='Import backup',exact=True).click()
    chooser.value.set_files(str(path))
    p.locator('#confirm-notes-import').click()
    settle(p)
def export_workspace(p,name):
    if p.locator('#back-notes').is_visible():p.locator('#back-notes').click()
    if p.locator('#back-inbox').is_visible():p.locator('#back-inbox').click()
    if p.locator('.demo-options').get_attribute('open') is None:p.get_by_label('Workspace options',exact=True).click()
    with p.expect_download() as result:p.locator('#export-workspace').click()
    path=EVID/(name+'.json');result.value.save_as(str(path));return json.loads(path.read_text())
def export_notes(p,name):
    p.get_by_label('Document actions',exact=True).click()
    with p.expect_download() as result:p.locator('#export-notes').click()
    path=EVID/(name+'.json');result.value.save_as(str(path));return json.loads(path.read_text())
def scene(p,name):
    picker=p.locator('.scene-picker')
    if picker.is_visible():
        if picker.get_attribute('open') is None:picker.locator('summary').click()
        picker.locator('[data-scene="'+name+'"]').click()
    else:p.locator('.scenes [data-scene="'+name+'"]').click()
def open_ticket(p,id=1):
    if p.locator('#back-inbox').is_visible():p.locator('#back-inbox').click()
    if p.locator('#back-notes').is_visible():p.locator('#back-notes').click()
    if not p.locator('[data-ticket="'+str(id)+'"]').is_visible():scene(p,'inbox')
    p.locator('[data-ticket="'+str(id)+'"]').click()
def open_note(p,id=1):
    if p.locator('#back-inbox').is_visible():p.locator('#back-inbox').click()
    if p.locator('#back-notes').is_visible():p.locator('#back-notes').click()
    if not p.locator('[data-note="'+str(id)+'"]').is_visible():scene(p,'editor')
    p.locator('[data-note="'+str(id)+'"]').click()
def related_to_conversation(p):
    p.get_by_label('Document actions',exact=True).click()
    p.locator('#open-linked-conversation').click()
def related_to_note(p,id=1):
    p.get_by_label('Conversation actions',exact=True).click()
    p.locator('[data-open-linked-note="'+str(id)+'"]').click()
def native_text(p):
    return {'title':p.locator('#note-title').input_value(),'body':p.locator('#note-body').input_value()}
def keyboard_replace(p,field,old,new,body):
    start=body.index(old)
    field.click()
    field.press('Control+Home')
    for _ in range(start):p.keyboard.press('ArrowRight')
    for _ in range(len(old)):p.keyboard.press('Shift+ArrowRight')
    selected=field.evaluate('(el)=>({start:el.selectionStart,end:el.selectionEnd,text:el.value.slice(el.selectionStart,el.selectionEnd)})')
    assert selected['text']==old,selected
    p.keyboard.insert_text(new)
    assert field.input_value()==body.replace(old,new,1)
    return selected
def wire_errors(p):
    p.on('pageerror',lambda e: RESULT['pageErrors'].append(str(e)))
def persistent(pw,label,viewport={'width':1440,'height':1000},offline=False):
    context=pw.chromium.launch_persistent_context(str(ART/('profile-'+RUN+'-'+label)),executable_path=CHROME,headless=True,viewport=viewport,offline=offline,accept_downloads=True,args=['--no-sandbox'])
    page=context.pages[0];wire_errors(page);return context,page
contexts=[]
try:
  with sync_playwright() as pw:
    baseline,b=persistent(pw,'baseline');contexts.append(baseline)
    b.goto(BEFORE,wait_until='networkidle')
    screenshot(b,'before-empty-desktop')
    for width,height,label in [(320,800,'320'),(390,480,'390-short')]:
        b.set_viewport_size({'width':width,'height':height});screenshot(b,'before-empty-'+label)
    b.set_viewport_size({'width':1440,'height':1000})
    import_native(b,SOURCE_PATH)
    b.wait_for_timeout(4300)
    screenshot(b,'before-populated-desktop')
    open_note(b);screenshot(b,'before-document-desktop')
    b.set_viewport_size({'width':320,'height':800});open_ticket(b)
    screenshot(b,'before-contact-320')
    scale(b,'before-contact-320');screenshot(b,'before-contact-320-text2x')
    b.get_by_label('Conversation actions',exact=True).click()
    observe(b,'before-contact-menu-320')
    scale(b,'before-contact-menu-320');screenshot(b,'before-contact-menu-320-text2x')
    menu_full=b.locator('.thread-contact-name').inner_text()
    menu_visible=b.locator('.thread-contact-name').is_visible()
    log('baseline_identity_menu',fullText=menu_full,visible=menu_visible,activations=1)
    b.locator('#edit-conversation').click()
    observe(b,'before-contact-edit-320')
    scale(b,'before-contact-edit-320')
    assert b.locator('#conversation-form input[name="name"]').input_value()==ORIGINAL['client_name']
    screenshot(b,'before-contact-edit-320-text2x')
    b.locator('#cancel-conversation').click();restore(b)
    b.set_viewport_size({'width':390,'height':480});open_note(b)
    screenshot(b,'before-document-390-short')
    scale(b,'before-document-390-short');screenshot(b,'before-document-390-short-text2x')
    restore(b)
    source_export=export_workspace(b,'before-native-reexport')
    expect_equal('source-to-before-native',SOURCE,source_export,('$.exportedAt',))
    baseline.close();contexts.remove(baseline)

    entry,e=persistent(pw,'first-entry');contexts.append(entry)
    e.goto(AFTER,wait_until='networkidle')
    screenshot(e,'after-empty-desktop')
    for width,height,label in [(320,800,'320'),(390,480,'390-short')]:
        e.set_viewport_size({'width':width,'height':height});screenshot(e,'after-empty-'+label)
        scale(e,'after-empty-'+label);screenshot(e,'after-empty-'+label+'-text2x');restore(e)
    e.set_viewport_size({'width':1440,'height':1000})
    for name,key in [('name','client_name'),('email','email'),('subject','subject'),('body','brief')]:
        e.locator('#inbox-start-form [name="'+name+'"]').fill(ORIGINAL[key])
    e.locator('#inbox-start-form button[type="submit"]').click()
    assert e.locator('.original-message').inner_text()==ORIGINAL['brief']
    first_export=export_workspace(e,'after-first-created-native')
    expected_ticket=first_export['workspace']['tickets'][0]
    assert {k:expected_ticket[k] for k in ['name','email','subject','body']}=={'name':ORIGINAL['client_name'],'email':ORIGINAL['email'],'subject':ORIGINAL['subject'],'body':ORIGINAL['brief']}
    e.reload(wait_until='networkidle');assert e.locator('.original-message').inner_text()==ORIGINAL['brief']
    log('first_empty_creation',completeOriginal=True,saveReopen=True)
    entry.close();contexts.remove(entry)

    app,a=persistent(pw,'main');contexts.append(app)
    a.goto(AFTER,wait_until='networkidle');import_native(a,SOURCE_PATH)
    a.wait_for_timeout(4300)
    screenshot(a,'after-populated-desktop')
    original_import=export_workspace(a,'after-import-unmodified')
    expect_equal('source-to-after-before-work',SOURCE,original_import,('$.exportedAt',))
    for width,height,label in [(320,800,'320'),(390,480,'390-short')]:
        a.set_viewport_size({'width':width,'height':height});open_ticket(a)
        screenshot(a,'after-contact-'+label)
        scale(a,'after-contact-'+label);screenshot(a,'after-contact-'+label+'-text2x')
        a.locator('#view-contact').focus();a.keyboard.press('Enter')
        observed=observe(a,'after-contact-'+label+'-opened')
        scale(a,'after-identity-'+label);screenshot(a,'after-identity-'+label+'-text2x')
        assert a.locator('#contact-name').inner_text()==ORIGINAL['client_name']
        assert a.locator('#contact-email').inner_text()==ORIGINAL['email']
        a.keyboard.press('Escape')
        assert a.evaluate('document.activeElement.id')=='view-contact'
        restore(a)
        log('identity_direct_'+label,activations=1,completeName=True,completeEmail=True,focusReturned=True)
    a.set_viewport_size({'width':1440,'height':1000})
    a.get_by_label('Conversation actions',exact=True).click();a.locator('#link-existing-note').click()
    a.locator('#link-note').select_option('1');a.locator('#document-link-form button[type="submit"]').click()
    assert native_text(a)=={'title':SOURCE['workspace']['notes'][0]['title'],'body':SOURCE['workspace']['notes'][0]['body']}
    linked=export_workspace(a,'after-linked-native')
    expected=copy.deepcopy(SOURCE);expected['workspace']['notes'][0]['conversationId']=1
    expect_equal('source-plus-link-only',expected,linked,('$.exportedAt',))
    open_note(a)
    screenshot(a,'after-document-desktop')
    old_body=a.locator('#note-body').input_value()
    selected=keyboard_replace(a,a.locator('#note-body'),MID_OLD,MID_NEW,old_body)
    replaced=a.locator('#note-body').input_value();a.keyboard.press('Control+z');undone=a.locator('#note-body').input_value()
    assert undone==old_body
    dump('middle-edit-complete.json',{'original':old_body,'selection':selected,'replacement':MID_NEW,'edited':replaced,'undo':undone,'completeMatch':undone==old_body})
    keyboard_replace(a,a.locator('#note-body'),MID_OLD,MID_NEW,old_body);a.locator('#save-note').click()
    related_to_conversation(a);assert a.locator('.original-message').inner_text()==SOURCE['workspace']['tickets'][0]['body']
    related_to_note(a);assert a.locator('#note-body').input_value()==replaced
    a.locator('#undo-edit').click();assert a.locator('#note-body').input_value()==old_body
    a.locator('#save-note').click();a.reload(wait_until='networkidle')
    assert a.locator('#note-body').input_value()==old_body
    log('middle_edit_undo_save_return',selection=selected,fullOriginalRestored=True)
    original_title=a.locator('#note-title').input_value()
    renamed=original_title+' — 交付校對'
    a.locator('#note-title').fill(renamed);a.locator('#save-note').click()
    related_to_conversation(a);related_to_note(a)
    assert a.locator('#note-title').input_value()==renamed
    a.locator('#note-title').fill(original_title);a.locator('#save-note').click()
    log('relation_survives_rename',noteId=1,conversationId=1)

    a.get_by_label('Document actions',exact=True).click();a.locator('#unlink-conversation').click()
    unlinked=export_workspace(a,'after-unlinked-native')
    assert 'conversationId' not in unlinked['workspace']['notes'][0]
    assert a.locator('#toast button').inner_text()=='Undo'
    a.locator('#toast button').click()
    linked_again=export_workspace(a,'after-link-undo-native')
    assert linked_again['workspace']['notes'][0]['conversationId']==1
    log('unlink_undo',relationshipRestored=True,exportRetainedUndo=True)

    open_note(a);related_to_conversation(a)
    a.get_by_label('Conversation actions',exact=True).click();a.locator('#new-linked-note').click()
    a.locator('#note-title').fill(AUTHORED['newLinkedTitle']);a.locator('#note-body').fill(AUTHORED['newLinkedBody']);a.locator('#save-note').click()
    created=export_workspace(a,'after-new-linked-native')
    new_note=next(n for n in created['workspace']['notes'] if n['id']!=1)
    assert new_note['conversationId']==1 and new_note['body']==AUTHORED['newLinkedBody']
    log('new_linked_document',noteId=new_note['id'],conversationId=new_note['conversationId'],fullAuthoredBody=True)
    open_note(a,new_note['id']);a.get_by_label('Document actions',exact=True).click();a.locator('#delete-note').click()
    deleted=export_workspace(a,'after-delete-native')
    assert not any(n['id']==new_note['id'] for n in deleted['workspace']['notes'])
    a.locator('#toast button').click()
    restored=export_workspace(a,'after-delete-undo-native')
    expect_equal('delete-undo-all-fields',created,restored,('$.exportedAt',))
    log('delete_undo',originalIdAndBodyAndRelationRestored=True)
    open_note(a,1);related_to_conversation(a)
    a.get_by_label('Conversation actions',exact=True).click();a.locator('#archive-ticket').click()
    archived=export_workspace(a,'after-archive-native')
    assert archived['workspace']['tickets'][0]['status']=='archived'
    assert all(n['conversationId']==1 for n in archived['workspace']['notes'])
    a.locator('#toast button').click()
    log('archive_undo',relationsRetained=True)

    open_note(a,1)
    # Exercise the actual failed write while unlinking, then inspect native export.
    before_failure=export_workspace(a,'before-failed-link-write')
    open_note(a,1)
    a.evaluate("() => {window.originalStorageSetItem65=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Test quota','QuotaExceededError')}}")
    a.get_by_label('Document actions',exact=True).click();a.locator('#unlink-conversation').click()
    failed=export_workspace(a,'failed-link-write-native')
    expect_equal('failed-link-write-all-fields',before_failure,failed,('$.exportedAt',))
    a.evaluate('() => {Storage.prototype.setItem=window.originalStorageSetItem65;delete window.originalStorageSetItem65}')
    log('failed_link_write',committedRelationRetained=True)

    open_note(a,1);a.set_viewport_size({'width':390,'height':480})
    screenshot(a,'after-document-390-short')
    scale(a,'after-document-390-short');screenshot(a,'after-document-390-short-text2x')
    a.get_by_label('Document actions',exact=True).click()
    observe(a,'after-document-menu-390-short')
    scale(a,'after-document-menu-390-short');screenshot(a,'after-document-menu-390-short-text2x')
    a.locator('#open-linked-conversation').click()
    observe(a,'after-linked-return-390-short')
    scale(a,'after-linked-return-390-short');screenshot(a,'after-linked-return-390-short-text2x')
    assert a.locator('.original-message').inner_text()==SOURCE['workspace']['tickets'][0]['body']
    a.locator('#view-contact').click();scale(a,'after-return-identity-390-short');screenshot(a,'after-return-identity-390-short-text2x');a.keyboard.press('Escape');restore(a)
    log('short_phone_native_return',activations=2,conversationId=1,completeBody=True)
    a.set_viewport_size({'width':1440,'height':1000});open_note(a,1)
    notes_export=export_notes(a,'notes-with-linked-conversations')
    final=export_workspace(a,'after-native-final')
    dump('source-to-final-all-fields.json',{'rows':compare(SOURCE,final)})
    for original_ticket in SOURCE['workspace']['tickets']:
        actual=next(t for t in final['workspace']['tickets'] if t['id']==original_ticket['id'])
        assert actual==original_ticket
    for original_note in SOURCE['workspace']['notes']:
        actual=next(n for n in final['workspace']['notes'] if n['id']==original_note['id'])
        assert {k:actual[k] for k in original_note}==original_note
        assert actual['conversationId']==1
    assert final['workspace']['activity'][:len(SOURCE['workspace']['activity'])]==SOURCE['workspace']['activity']
    assert final['workspace']['noteOrder']==[new_note['id'],1] and final['workspace']['selectedNote']==1
    log('source_fields_preserved',originalTicketCount=1,originalNoteCount=1,originalActivityCount=7,newNoteId=new_note['id'])
    app.close();contexts.remove(app)

    notes_context,np=persistent(pw,'notes-import');contexts.append(notes_context)
    np.goto(AFTER,wait_until='networkidle');assert np.locator('#inbox-start-form').count()==1
    import_native(np,EVID/'notes-with-linked-conversations.json')
    notes_roundtrip=export_notes(np,'notes-import-roundtrip')
    expect_equal('notes-roundtrip-all-fields',notes_export,notes_roundtrip,('$.exportedAt',))
    open_note(np,1);related_to_conversation(np)
    assert np.locator('.original-message').inner_text()==SOURCE['workspace']['tickets'][0]['body']
    log('notes_only_native_roundtrip',emptyProfile=True,fullConversation=True,relationDestinationId=1)
    notes_context.close();contexts.remove(notes_context)

    imported,ip=persistent(pw,'workspace-import');contexts.append(imported)
    ip.goto(AFTER,wait_until='networkidle');assert ip.locator('#inbox-start-form').count()==1
    import_native(ip,EVID/'after-native-final.json')
    open_note(ip,1)
    assert ip.locator('#note-body').input_value()==SOURCE['workspace']['notes'][0]['body']
    ip.evaluate("() => navigator.serviceWorker.ready.then(() => navigator.serviceWorker.controller ? true : new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(true),{once:true})))")
    imported.new_cdp_session(ip).send('Network.clearBrowserCache')
    reopen_url=ip.url
    imported.close();contexts.remove(imported)
    cold,cp=persistent(pw,'workspace-import',{'width':390,'height':480},offline=True);contexts.append(cold)
    cp.goto(reopen_url,wait_until='networkidle')
    assert cp.locator('#note-body').input_value()==SOURCE['workspace']['notes'][0]['body']
    scale(cp,'offline-first-navigation-390-short');screenshot(cp,'offline-first-navigation-390-short-text2x')
    cp.get_by_label('Document actions',exact=True).click();scale(cp,'offline-document-menu-390-short')
    cp.locator('#open-linked-conversation').click();scale(cp,'offline-linked-conversation-390-short')
    assert cp.locator('.original-message').inner_text()==SOURCE['workspace']['tickets'][0]['body']
    cp.locator('#view-contact').click();scale(cp,'offline-full-identity-390-short');screenshot(cp,'offline-full-identity-390-short-text2x')
    assert cp.locator('#contact-name').inner_text()==ORIGINAL['client_name']
    cp.keyboard.press('Escape');restore(cp)
    roundtrip=export_workspace(cp,'offline-import-reopened-native')
    expect_equal('workspace-cold-offline-all-fields',final,roundtrip,('$.exportedAt',))
    log('workspace_cold_roundtrip',emptyProfileImport=True,fullBrowserClose=True,firstNavigationOffline=True,httpCacheCleared=True,allFieldsPreserved=True)
    cold.close();contexts.remove(cold)
    assert not RESULT['pageErrors'],RESULT['pageErrors']
    RESULT['status']='passed'
except Exception:
    RESULT['status']='failed'
    RESULT['error']=traceback.format_exc()
    print(RESULT['error'],flush=True)
    for c in contexts:
        try:
            for p in c.pages:p.screenshot(path=str(REVIEW/('failed-attempt-'+RUN+'.png')))
        except Exception:pass
    raise
finally:
    for context in contexts:
        try:context.close()
        except Exception:pass
    dump('benchmark-'+RUN+'.json',RESULT)
    dump('benchmark-latest.json',RESULT)
    print('STILLWORK65_BENCHMARK_'+RESULT.get('status','unknown').upper(),flush=True)
