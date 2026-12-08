"""Normal UI actions and complete native value/byte observations for Atlas225."""
import copy, json, struct, time
from replay_support import *

ADVANCED_LABELS={
    'tempo':'Tempo','pauseSeconds':'Pause seconds','rom':'Range of motion (ROM)',
    'romNote':'Range of motion notes','variation':'Variation','equipment':'Equipment',
    'gear':'Gear (comma separated)','restSeconds':'Rest seconds for this set',
    'velocityValue':'Velocity m/s','velocityKind':'Velocity type','techniqueNote':'Technique notes',
}
def open_details(locator):
    if locator.get_attribute('open') is None:
        locator.locator(':scope > summary').click()
def backup_page(page):
    page.locator('.sidebar a[href="#/settings/data"]').click()
    button=page.get_by_role('button',name='Import and backup',exact=True)
    button.wait_for()
    button.click()
    page.locator('.backup-bundles').wait_for()
def restore_and_leave(run,page,path,label):
    bundle=unpack_native(path)
    count=bundle['manifest']['recordCount']
    media=sum(entry['type']=='media' for entry in bundle['manifest']['entries'])
    message='Restored '+str(count)+(' record' if count==1 else ' records')
    if media:message+=' and '+str(media)+(' attachment' if media==1 else ' attachments')
    message+='.'
    backup_page(page)
    page.get_by_text('Restore from complete backup',exact=True).click()
    page.locator('.backup-bundles input[type=file]').set_input_files(str(path))
    page.get_by_role('button',name='Confirm or resume restore',exact=True).wait_for()
    # Observe first completion paint without clicking or changing application state.
    page.evaluate("""message => {
      window.__atlas225Restore = {message,completedAt:null,leftAt:null};
      const observer = new MutationObserver(() => {
        const result = [...document.querySelectorAll('.backup-restore-result [role=status]')].find(e=>e.textContent.trim()===message);
        if(result && window.__atlas225Restore.completedAt===null) {
          window.__atlas225Restore.completedAt=performance.timeOrigin+performance.now();observer.disconnect();
        }
      });
      observer.observe(document.body,{subtree:true,childList:true,characterData:true});
      window.addEventListener('hashchange',()=>{if(location.hash==='#/train'&&window.__atlas225Restore.leftAt===null)window.__atlas225Restore.leftAt=performance.timeOrigin+performance.now();});
    }""",message)
    page.get_by_role('button',name='Confirm or resume restore',exact=True).click()
    page.get_by_text(message,exact=True).wait_for(state='visible',timeout=45000)
    # No screenshot, export, sync wait, or added delay between completion and this click.
    page.locator('.sidebar a[href="#/train"]').click()
    page.wait_for_url('**/#/train')
    page.wait_for_function('window.__atlas225Restore.leftAt !== null')
    observation=page.evaluate('window.__atlas225Restore')
    observation['navigationDelayMs']=(observation['leftAt']-observation['completedAt']) if observation['leftAt'] and observation['completedAt'] else None
    observation.update(nativeFile=str(path),recordCount=count,mediaCount=media,exit='normal-sidebar-link',route=page.url)
    run.dump('native/'+label+'-first-completion',observation)
    run.check(label+'-first-completion-normal-navigation',observation['completedAt'] is not None and observation['leftAt'] is not None,details=observation)
    return bundle
def open_program(page):
    anchor=page.locator('.sidebar a[href="#/plans"]')
    if not anchor.is_visible():
        open_details(page.locator('.sidebar .sidebar-secondary'))
    anchor.click()
    page.get_by_role('link',name=PROGRAM_NAME,exact=True).click()
    page.locator('.training-program').wait_for()
    page.get_by_role('button',name='Week 1',exact=True).click()
def open_draft(page):
    open_program(page)
    page.get_by_role('button',name='Add session',exact=True).click()
    page.locator('.plan-form input[name=name]').wait_for()
def close_form(page):
    form=page.locator('.plan-form')
    if form.count():
        form.get_by_role('button',name='Close',exact=True).click()
        form.wait_for(state='hidden')
def inspect_form(run,page,expected,label,strict_entry_keys=True):
    form=page.locator('.plan-form')
    form.locator('input[name=name]').wait_for()
    open_details(form.locator('details.plan-metadata'))
    cards=form.locator('.plan-target-card')
    advanced=[]
    for i in range(cards.count()):
        card=cards.nth(i)
        open_details(card.locator('details.plan-target-options'))
        open_details(card.locator('details.advanced-set-fields'))
        advanced.append({
            key:(card.locator('.advanced-set-fields textarea').input_value()
                 if key=='techniqueNote' else card.get_by_label(name,exact=True).input_value())
            for key,name in ADVANCED_LABELS.items()
        })
    observed=form.evaluate("""form => ({
      controls:[...form.querySelectorAll('input,select,textarea')].map(e=>({tag:e.tagName,type:e.type,name:e.name,value:e.value,disabled:e.disabled,aria:e.getAttribute('aria-label')})),
      entries:[...form.querySelectorAll('.plan-target-card')].map(e=>({key:e.dataset.entryKey,exerciseId:e.querySelector('input[name^=exercise]').value,heading:e.querySelector('h3').textContent})),
      statuses:[...form.querySelectorAll('[role=status]')].map(e=>e.textContent)
    })""")
    observed['advanced']=advanced
    observed['online']=page.evaluate('navigator.onLine')
    named={item['name']:item['value'] for item in observed['controls'] if item['name']}
    checks={'exerciseCount':len(observed['entries'])==len(expected['entries'])}
    for key,value in expected['fields'].items():
        control=key
        for i,entry in enumerate(expected['entries']):
            control=control.replace(entry['key'],str(i))
        checks['field:'+control]=named.get(control)==str(value)
    for i,entry in enumerate(expected['entries']):
        got=observed['entries'][i] if i<len(observed['entries']) else {}
        checks['exerciseId:'+str(i)]=got.get('exerciseId')==entry['exerciseId']
        if strict_entry_keys:checks['entryKey:'+str(i)]=got.get('key')==entry['key']
        for key,value in entry.get('advanced',{}).items():
            if key in ADVANCED_LABELS:
                checks['advanced:'+str(i)+':'+key]=i<len(advanced) and advanced[i].get(key)==value
    observed['expected']=expected
    observed['checks']=checks
    run.dump('native/'+label+'-full-form',observed)
    passed=run.check(label+'-complete-form',all(checks.values()),checks=checks)
    run.shot(label,page)
    return passed
def inspect_week_two(run,page,label):
    open_program(page)
    page.get_by_role('button',name='Week 2',exact=True).click()
    page.get_by_text('No sessions this week',exact=True).wait_for()
    run.check(label+'-week2-unchanged',page.locator('.program-session').count()==0)
    page.get_by_role('button',name='Week 1',exact=True).click()
def original(run,page,origin,bundle,item,label):
    page.goto(origin+'/#/train?session='+item['session'],wait_until='domcontentloaded')
    if item['scope']=='workout':
        page.get_by_role('button',name='More actions',exact=True).first.click()
        page.get_by_role('button',name='Workout images and videos',exact=True).click()
    elif item['scope']=='set':
        more=page.get_by_role('button',name='More actions',exact=True).first
        if more.get_attribute('aria-expanded')=='true':more.click()
        block=page.locator('.routine-block').filter(has=page.get_by_role('button',name='Analyze Farmers Walk',exact=True))
        block.get_by_role('button',name='Edit set 1',exact=True).focus()
        page.keyboard.press('Enter')
        block.get_by_role('button',name='Images and videos for set 1',exact=True).click()
    else:
        page.locator('summary[aria-label="More actions for Bench Press"]').click()
        page.get_by_role('button',name='Images and videos for Bench Press',exact=True).click()
    page.get_by_role('button',name='Preview attachment '+item['name'],exact=True).click()
    image=page.locator('.media-preview > img')
    failure=page.get_by_text('This attachment is not saved on this device. Reconnect to open it.',exact=True)
    page.wait_for_function("""() => !!document.querySelector('.media-preview > img')?.complete || document.body.innerText.includes('This attachment is not saved on this device. Reconnect to open it.')""",timeout=15000)
    expected=bundle['entries'][item['id']]['bytes']
    dimensions=struct.unpack('>II',expected[16:24])
    if failure.is_visible():
        run.dump('originals/'+label+'-'+item['name']+'.failure',{'message':failure.inner_text(),'online':page.evaluate('navigator.onLine'),'expectedBytes':len(expected),'expectedDimensions':dimensions})
        run.shot(label+'-'+item['scope']+'-missing',page)
        run.check(label+'-'+item['scope']+'-original',False,reason='Original unavailable',expectedBytes=len(expected))
        page.keyboard.press('Escape')
        return False
    image.wait_for()
    page.wait_for_function("document.querySelector('.media-preview > img')?.naturalWidth>0")
    actual=image.evaluate('(image)=>({complete:image.complete,width:image.naturalWidth,height:image.naturalHeight,src:image.src})')
    dest=run.ev/'originals'/(label+'-'+item['name'])
    with page.expect_download(timeout=20000) as download:
        page.get_by_role('link',name='Download original '+item['name'],exact=True).click()
    download.value.save_as(str(dest))
    actual.update(downloadedBytes=dest.stat().st_size,expectedBytes=len(expected),directBytesEqual=dest.read_bytes()==expected,online=page.evaluate('navigator.onLine'),expectedDimensions=dimensions)
    run.dump('originals/'+label+'-'+item['name']+'.observation',actual)
    passed=run.check(label+'-'+item['scope']+'-original',actual['directBytesEqual'] and (actual['width'],actual['height'])==dimensions,observation=actual)
    run.shot(label+'-'+item['scope']+'-original',page)
    page.keyboard.press('Escape')
    return passed
def all_originals(run,page,origin,bundle,label):
    values=[]
    for item in MEDIA:
        value=run.attempt(label+'-'+item['scope'],lambda item=item:original(run,page,origin,bundle,item,label),page)
        values.append(value is True)
        if page.get_by_role('dialog').count():
            page.keyboard.press('Escape')
    return all(values)
def export_native(run,page,name):
    backup_page(page)
    path=run.ev/'native'/(name+'.atlas')
    with page.expect_download(timeout=45000) as download:
        page.get_by_role('button',name='Create backup',exact=True).click()
    download.value.save_as(str(path))
    bundle=unpack_native(path)
    run.dump('native/'+name+'-frames',bundle['records'])
    run.dump('native/'+name+'-manifest',bundle['manifest'])
    run.event('native-export',name=name,path=str(path),records=bundle['manifest']['recordCount'],media=sum(e['type']=='media' for e in bundle['manifest']['entries']))
    return path,bundle
def compare_native(run,expected,actual,label):
    values=owner_mapped(expected['records'],actual['manifest']['ownerId'])
    difference=all_differences(values,actual['records'])
    media={}
    expected_ids={k for k,v in expected['entries'].items() if v['meta']['type']=='media'}
    actual_ids={k for k,v in actual['entries'].items() if v['meta']['type']=='media'}
    for key in sorted(expected_ids|actual_ids):
        a=expected['entries'].get(key)
        b=actual['entries'].get(key)
        media[key]={'present':bool(a and b),'directBytesEqual':bool(a and b and a['bytes']==b['bytes']),'expectedBytes':len(a['bytes']) if a else None,'actualBytes':len(b['bytes']) if b else None,'nameEqual':bool(a and b and a['meta'].get('name')==b['meta'].get('name'))}
    detail={'allowedChange':'Destination account owner IDs only','allFrameDifferences':difference,'media':media,'sourceRecords':expected['manifest']['recordCount'],'destinationRecords':actual['manifest']['recordCount']}
    run.dump('native/'+label+'-comparison',detail)
    return run.check(label+'-full-native-equality',not difference and all(v['directBytesEqual'] and v['nameEqual'] for v in media.values()),frameDifferences=len(difference),media=media)
def append_with_undo_redo(run,page,original_text,append,label):
    field=page.locator('.plan-form textarea[name=note]')
    field.focus()
    page.keyboard.press('Control+End')
    page.keyboard.type(append)
    typed=field.input_value()
    page.keyboard.press('Backspace')
    deleted=field.input_value()
    page.keyboard.press('Control+z')
    undone=field.input_value()
    page.keyboard.press('Control+Shift+z')
    redone=field.input_value()
    page.keyboard.press('Control+z')
    restored=field.input_value()
    checks={'typed':typed==original_text+append,'deleted':deleted==typed[:-1],'undo':undone==typed,'redo':redone==deleted,'restored':restored==typed,'offline':not page.evaluate('navigator.onLine')}
    run.dump('native/'+label+'-keyboard',{'before':original_text,'append':append,'typed':typed,'deleted':deleted,'undo':undone,'redo':redone,'restored':restored,'checks':checks})
    assert run.check(label+'-keyboard-exact',all(checks.values()),checks=checks)
    return typed
def session_card(page,name):
    return page.locator('.program-session').filter(has=page.locator('summary strong').filter(has_text=name))
def open_saved_form(page,name):
    open_program(page)
    card=session_card(page,name)
    card.wait_for()
    open_details(card)
    card.get_by_role('button',name='Edit plan',exact=True).click()
    page.locator('.plan-form input[name=name]').wait_for()
def save_form(page):
    form=page.locator('.plan-form')
    form.locator('button[type=submit]').click()
    form.wait_for(state='hidden',timeout=20000)
def view_saved_note(run,page,name,expected,label):
    open_program(page)
    card=session_card(page,name)
    open_details(card)
    card.get_by_role('button',name='Notes',exact=True).click()
    note=page.get_by_role('dialog').locator('.program-notes p.preserve').inner_text()
    run.dump('native/'+label+'-full-note',{'expected':expected,'actual':note})
    assert run.check(label+'-saved-note-exact',note==expected)
    run.shot(label,page)
    page.keyboard.press('Escape')
def verify_committed(run,source,bundle,pending,final_note,label):
    owner=bundle['manifest']['ownerId']
    original_records={frame['value']['kind']+':'+frame['value']['id']:frame['value'] for frame in owner_mapped(source['records'],owner) if frame['type']=='record'}
    current=records(bundle)
    changed_cycle='training_blocks:'+PROGRAM
    retained={key:current.get(key) for key in original_records if key!=changed_cycle}
    untouched={key:value for key,value in original_records.items() if key!=changed_cycle}
    unrelated_diff=all_differences(untouched,retained)
    plan=current.get('plans:'+pending['planId'])
    versions=sorted([row for row in current.values() if row['kind']=='plan_versions' and row['data']['planId']==pending['planId']],key=lambda row:row['data']['version'])
    cycle=current.get(changed_cycle)
    reference={'key':pending['planId'],'day':int(pending['fields']['programDay']),'planId':pending['planId'],'planVersionId':pending['versionId'],'scheduleId':pending['scheduleId']}
    expected_cycle=copy.deepcopy(original_records[changed_cycle]['data'])
    expected_cycle['program']['weeks'][0]['sessions'].append(reference)
    expected_cycle['program']['weeks'][0]['sessions'].sort(key=lambda value:value['day'])
    cycle_diff=all_differences(expected_cycle,cycle['data'] if cycle else None)
    checks={'unrelatedOriginalRecordsExact':not unrelated_diff,'programOnlyAddedExpectedSession':not cycle_diff,'newPlanRetainsDraftIdentity':bool(plan and plan['revision']==3),'twoSavedVersions':len(versions)==2 and [v['data']['version'] for v in versions]==[1,2],'firstVersionRetainsDraftIdentity':bool(versions and versions[0]['id']==pending['versionId']),'firstVersionNoteExact':bool(versions and versions[0]['data']['note']==pending['fields']['note']),'finalNoteExact':bool(plan and plan['data']['note']==final_note and versions and versions[-1]['data']['note']==final_note),'consumedDraftCleared':not any(item['value'].get('sourceId')==pending['sourceId'] for item in header(bundle).get('planDrafts',[])),'newRecordsOnlyPlanAndVersions':len(current)==len(original_records)+3 and all(row['kind'] in ('plans','plan_versions') and (row['id']==pending['planId'] or row['data'].get('planId')==pending['planId']) for key,row in current.items() if key not in original_records)}
    if plan and versions:
        schedule=plan['data'].get('schedule',[])
        checks['scheduledDayAndOriginalVersion']=len(schedule)==1 and schedule[0]['id']==pending['scheduleId'] and schedule[0]['date']=='2026-12-07' and schedule[0]['originalDate']=='2026-12-07' and schedule[0]['originalPlanVersionId']==pending['versionId'] and schedule[0]['planVersionId']==versions[-1]['id'] and schedule[0]['status']=='planned'
        for v in versions:
            targets=v['data']['targets']
            checks['targetCountVersion'+str(v['data']['version'])]=len(targets)==2
            for i,entry in enumerate(pending['entries']):
                target=targets[i] if i<len(targets) else {}
                expected={'exerciseId':entry['exerciseId'],'setCount':int(pending['fields'].get('count'+entry['key'],3)),'weight':float(pending['fields']['weight'+entry['key']]),'reps':int(pending['fields'].get('reps'+entry['key'],5)),'restSeconds':int(entry['advanced']['restSeconds']),'techniqueNote':entry['advanced']['techniqueNote']}
                checks['target'+str(i)+'Version'+str(v['data']['version'])]=all(target.get(key)==value for key,value in expected.items())
    media={item['id']:bundle['entries'].get(item['id'],{}).get('bytes')==source['entries'][item['id']]['bytes'] for item in MEDIA}
    checks['allOriginalMediaBytesExact']=all(media.values())
    report={'checks':checks,'unrelatedDifferences':unrelated_diff,'programDifferences':cycle_diff,'plan':plan,'versions':versions,'header':header(bundle),'media':media}
    run.dump('native/'+label+'-business-continuity',report)
    return run.check(label+'-business-continuity',all(checks.values()),checks=checks)
