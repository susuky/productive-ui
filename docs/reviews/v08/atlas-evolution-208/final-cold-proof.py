pagef.get_by_text('Restored 91 records and 3 attachments.',exact=True).wait_for(timeout=30000)
event('final-native-online-restore-complete',entry='index-CPnWM5Wa.js',originalPhotosOpened=False)
with pagef.expect_download(timeout=30000) as download:
    pagef.get_by_role('button',name='Create backup',exact=True).click()
download.value.save_as(str(EV/'native/final-online-restored.atlas'))
final_base=unpack_native(EV/'native/final-online-restored.atlas')
final_expected=json.loads(json.dumps(seed['records']))
final_owner=final_base['manifest']['ownerId']
for frame in final_expected:
    if frame['type']=='record': frame['value']['userId']=final_owner
    if frame['type']=='header':
        frame['value']['ownerId']=final_owner
        for draft in frame['value'].get('planDrafts',[]):
            draft['key']=draft['key'].replace('plan-form:v1:'+seed['manifest']['ownerId']+':','plan-form:v1:'+final_owner+':',1)
            draft['value']['ownerId']=final_owner
final_restore_diff=all_differences(final_expected,final_base['records'])
(EV/'native/final-online-restored-frames.json').write_text(json.dumps(final_base['records'],ensure_ascii=False,indent=2))
(EV/'native/final-online-restore-object-diff.json').write_text(json.dumps({'rawDifferences':all_differences(seed['records'],final_base['records']),'afterExplicitOwnerRemap':final_restore_diff,'originalOwner':seed['manifest']['ownerId'],'restoredOwner':final_owner},ensure_ascii=False,indent=2))
assert not final_restore_diff,final_restore_diff
print('FINAL_RESTORE_EXACT 91 records, full pending draft',flush=True)
pagef.goto('http://127.0.0.1:24513/#/')
pagef.wait_for_timeout(300)
pagef.evaluate('window.scrollTo(0,0)')
shot('final-home-graphite-desktop',pagef)
pagef.goto('http://127.0.0.1:24513/#/settings')
pagef.get_by_role('button',name='Preferences and permissions',exact=True).click()
pagef.get_by_role('button',name='Appearance',exact=True).click()
pagef.get_by_role('button',name='Atlas',exact=True).click()
pagef.get_by_role('button',name='Apply',exact=True).click()
pagef.goto('http://127.0.0.1:24513/#/')
pagef.wait_for_timeout(300)
for label,width,height in [('desktop',1440,900),('390',390,844),('320',320,700)]:
    pagef.set_viewport_size({'width':width,'height':height})
    pagef.evaluate('window.scrollTo(0,0)')
    shot('final-home-atlas-'+label,pagef)
print('FINAL_SW',pagef.evaluate('navigator.serviceWorker.ready.then(r=>({active:r.active?.state,controller:navigator.serviceWorker.controller?.state}))'),flush=True)
pagef.goto('about:blank')
close_browser('final')
stop_server('runtime-final')
assert not any(proc.poll() is None for proc in servers.values())
process_check=run(['pgrep','-af',str(ART/'profile-')])
assert process_check.returncode==1
closed_ports=[]
for port in [24510,24511,24512,24513]:
    with socket.socket() as sock: closed_ports.append({'port':port,'connectResult':sock.connect_ex(('127.0.0.1',port))})
assert all(item['connectResult']!=0 for item in closed_ports)
event('final-whole-browser-cold-boundary',ports=closed_ports,neverOpenedOriginalPhotos=True)
ctxf,pagef=browser('final',390,844)
assert all(p.url=='about:blank' for p in ctxf.pages)
ctxf.set_offline(True)
event('final-offline-before-first-navigation',urls=[p.url for p in ctxf.pages],entry='index-CPnWM5Wa.js')
cold_final=[]
def original_photo(name,stored_name,label):
    pagef.get_by_role('button',name='Preview attachment '+name,exact=True).click()
    pagef.wait_for_function("(()=>{const e=document.querySelector('.media-preview>img');return e&&e.complete&&e.naturalWidth>0})()")
    pagef.locator('.media-preview').scroll_into_view_if_needed()
    shot('final-cold-original-'+label,pagef)
    with pagef.expect_download(timeout=10000) as download:
        pagef.get_by_role('link',name='Download original '+name,exact=True).click()
    dest=EV/'native'/('final-cold-download-'+name)
    download.value.save_as(str(dest))
    original=EV/'originals'/stored_name
    item={'name':name,'offline':not pagef.evaluate('navigator.onLine'),'naturalSize':pagef.locator('.media-preview>img').evaluate('e=>[e.naturalWidth,e.naturalHeight]'),'originalBytes':original.stat().st_size,'downloadBytes':dest.stat().st_size,'equal':original.read_bytes()==dest.read_bytes()}
    assert item['offline'] and item['equal'],item
    cold_final.append(item)
    event('final-cold-original-download',**item)
    print('FINAL_COLD_IMAGE',item,flush=True)
pagef.goto('http://127.0.0.1:24513/#/train?session=3a14f43f-c23d-4f4e-99a7-a4d84227c4ed')
pagef.get_by_role('button',name='More actions',exact=True).first.click()
pagef.get_by_role('button',name='Workout images and videos',exact=True).click()
for label,width,height in [('desktop',1440,900),('390',390,844),('320',320,700)]:
    pagef.set_viewport_size({'width':width,'height':height})
    shot('final-media-'+label,pagef)
pagef.set_viewport_size({'width':390,'height':844})
original_photo('squat-setup-205.png','squat-setup-205.png','squat')
pagef.keyboard.press('Escape')
pagef.goto('http://127.0.0.1:24513/#/train?session=7ba35b29-754f-47b4-b896-ae5c5cfe32b3')
more=pagef.get_by_role('button',name='More actions',exact=True).first
if more.get_attribute('aria-expanded')=='true': more.click()
farmers=pagef.locator('.routine-block').filter(has=pagef.get_by_role('button',name='Analyze Farmers Walk',exact=True))
farmers.get_by_role('button',name='Edit set 1',exact=True).focus()
pagef.keyboard.press('Enter')
farmers.get_by_role('button',name='Images and videos for set 1',exact=True).click()
original_photo('hotel-carry-route-avery.png','native-hotel-carry-route-avery.png','carry')
pagef.keyboard.press('Escape')
pagef.goto('http://127.0.0.1:24513/#/train?session=589ea6ea-c281-4d67-ae25-bea8c5383ae5')
pagef.locator('summary[aria-label="More actions for Bench Press"]').click()
pagef.get_by_role('button',name='Images and videos for Bench Press',exact=True).click()
original_photo('bench-setup-avery.png','native-bench-setup-avery.png','bench')
(EV/'native/final-cold-original-downloads.json').write_text(json.dumps(cold_final,ensure_ascii=False,indent=2))
print('FINAL_COLD_ALL_ORIGINALS_EXACT',len(cold_final),flush=True)
pagef.keyboard.press('Escape')
