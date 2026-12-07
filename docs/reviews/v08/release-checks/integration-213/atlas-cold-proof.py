pagef.get_by_text('Restored 91 records and 3 attachments.',exact=True).wait_for(timeout=30000)
with pagef.expect_download(timeout=30000) as download:
    pagef.get_by_role('button',name='Create backup',exact=True).click()
download.value.save_as(str(EV/'native/delivery-online-restored.atlas'))
delivery_base=unpack_native(EV/'native/delivery-online-restored.atlas')
expect=json.loads(json.dumps(seed['records']))
for frame in expect:
    if frame['type']=='record': frame['value']['userId']=delivery_base['manifest']['ownerId']
    if frame['type']=='header':
        frame['value']['ownerId']=delivery_base['manifest']['ownerId']
        for draft in frame['value'].get('planDrafts',[]):
            draft['key']=draft['key'].replace('plan-form:v1:'+seed['manifest']['ownerId']+':','plan-form:v1:'+delivery_base['manifest']['ownerId']+':',1)
            draft['value']['ownerId']=delivery_base['manifest']['ownerId']
difference=all_differences(expect,delivery_base['records'])
(EV/'native/delivery-online-restore-full-diff.json').write_text(json.dumps({'raw':all_differences(seed['records'],delivery_base['records']),'afterExplicitOwnerRemap':difference},ensure_ascii=False,indent=2))
(EV/'native/delivery-online-restored-frames.json').write_text(json.dumps(delivery_base['records'],ensure_ascii=False,indent=2))
assert not difference
print('DELIVERY_NATIVE_RESTORE_EXACT',delivery_base['manifest']['recordCount'],flush=True)
matched_home(pagef,24560,'after')
pagef.evaluate('navigator.serviceWorker.ready')
pagef.goto('about:blank')
close_browser('delivery')
stop_server('runtime-delivery')
assert not any(p.poll() is None for p in servers.values())
assert run(['pgrep','-af',str(ART/'profile-')]).returncode==1
ports=[]
for port in [24560,24561,24562,24563]:
    with socket.socket() as sock: ports.append({'port':port,'connectResult':sock.connect_ex(('127.0.0.1',port))})
assert all(p['connectResult'] for p in ports)
ctxf,pagef=browser('delivery',390,844)
assert [p.url for p in ctxf.pages]==['about:blank']
ctxf.set_offline(True)
event('delivery-cold-offline-before-first-navigation',entry=delivery_entry,ports=ports,initialPages=[p.url for p in ctxf.pages],originalPhotosNeverOpenedOnline=True)
delivery_images=[]
def delivery_photo(name,source,label):
    pagef.get_by_role('button',name='Preview attachment '+name,exact=True).click()
    pagef.wait_for_function("(()=>{const i=document.querySelector('.media-preview>img');return i&&i.complete&&i.naturalWidth>0})()")
    # No test scroll: the image's native load handler must reveal its preview.
    pagef.wait_for_timeout(100)
    geometry=pagef.locator('.media-preview').bounding_box()
    img=pagef.locator('.media-preview>img').bounding_box()
    assert img['y']>=0 and img['y']+img['height']<=844
    shot('delivery-cold-original-'+label,pagef)
    with pagef.expect_download() as download:
        pagef.get_by_role('link',name='Download original '+name,exact=True).click()
    dest=EV/'native'/('delivery-cold-download-'+name)
    download.value.save_as(str(dest))
    original=EV/'originals'/source
    item={'name':name,'originalBytes':original.stat().st_size,'downloadBytes':dest.stat().st_size,'equal':dest.read_bytes()==original.read_bytes(),'offline':not pagef.evaluate('navigator.onLine'),'imageVisibleWithoutTestScroll':True,'preview':geometry,'image':img}
    assert item['equal'] and item['offline']
    delivery_images.append(item)
    event('delivery-original-downloaded',**item)
    print('DELIVERY_ORIGINAL',name,item['equal'],item['downloadBytes'],flush=True)
pagef.goto('http://127.0.0.1:24560/#/train?session=3a14f43f-c23d-4f4e-99a7-a4d84227c4ed')
pagef.get_by_role('button',name='More actions',exact=True).first.click()
pagef.get_by_role('button',name='Workout images and videos',exact=True).click()
delivery_photo('squat-setup-205.png','squat-setup-205.png','squat')
pagef.keyboard.press('Escape')
pagef.goto('http://127.0.0.1:24560/#/train?session=7ba35b29-754f-47b4-b896-ae5c5cfe32b3')
more=pagef.get_by_role('button',name='More actions',exact=True).first
if more.get_attribute('aria-expanded')=='true': more.click()
block=pagef.locator('.routine-block').filter(has=pagef.get_by_role('button',name='Analyze Farmers Walk',exact=True))
block.get_by_role('button',name='Edit set 1',exact=True).focus()
pagef.keyboard.press('Enter')
block.get_by_role('button',name='Images and videos for set 1',exact=True).click()
delivery_photo('hotel-carry-route-avery.png','native-hotel-carry-route-avery.png','carry')
pagef.keyboard.press('Escape')
pagef.goto('http://127.0.0.1:24560/#/train?session=589ea6ea-c281-4d67-ae25-bea8c5383ae5')
pagef.locator('summary[aria-label="More actions for Bench Press"]').click()
pagef.get_by_role('button',name='Images and videos for Bench Press',exact=True).click()
delivery_photo('bench-setup-avery.png','native-bench-setup-avery.png','bench')
(EV/'native/delivery-cold-original-downloads.json').write_text(json.dumps(delivery_images,ensure_ascii=False,indent=2))
pagef.keyboard.press('Escape')
print('DELIVERY_ALL_THREE_ORIGINALS_EXACT',flush=True)
