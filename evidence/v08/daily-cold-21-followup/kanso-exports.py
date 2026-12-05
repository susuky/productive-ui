def board_download(p,fmt,name,scaled=True):
    menu=p.locator('summary[aria-label="白板選單"]')
    if menu.locator('..').get_attribute('open') is None:menu.click()
    if scaled:fonts(name+'-menu',p)
    with p.expect_download() as pending:p.get_by_role('button',name=fmt,exact=True).click()
    d=pending.value;path=D/name;d.save_as(str(path))
    log('download',path=str(path),suggested=d.suggested_filename,bytes=path.stat().st_size)
    if menu.locator('..').get_attribute('open') is not None:menu.click()
    return path

def live_scene(path):
    return [{k:e.get(k) for k in ['id','type','text','x','y','width','height','fontFamily','fontSize']} for e in json.loads(path.read_text())['elements'] if not e.get('isDeleted')]

native_before=board_download(k,'白板 .excalidraw','kanso21-before-move.excalidraw')
scene_before=live_scene(native_before)
assert any(e.get('text')=='2× follow-up 21｜稜線再測\n06:55 · 北側風速 4.7 m/s' for e in scene_before)
assert k.evaluate('document.elementFromPoint(100,280) instanceof HTMLCanvasElement')
k.mouse.click(100,280);k.keyboard.press('Control+A');k.keyboard.press('Shift+ArrowRight');k.keyboard.press('Shift+ArrowDown');k.wait_for_timeout(600)
fonts('kanso21-after-keyboard-move',k)
snap('kanso21-after-keyboard-move-2x',k)
native_after=board_download(k,'白板 .excalidraw','kanso21-after-move.excalidraw')
scene_after=live_scene(native_after)
movement=[{'id':b['id'],'dx':next(e for e in scene_after if e['id']==b['id'])['x']-b['x'],'dy':next(e for e in scene_after if e['id']==b['id'])['y']-b['y']} for b in scene_before]
(E/'kanso21-native-movement.json').write_text(json.dumps({'before':scene_before,'after':scene_after,'movement':movement},ensure_ascii=False,indent=2))
assert movement and all(x['dx']>0 and x['dy']>0 and x['dx']==movement[0]['dx'] and x['dy']==movement[0]['dy'] for x in movement),movement
png=board_download(k,'PNG 圖片','kanso21-after-move.png')
emit({'kansoNativeExport':len(scene_after),'movement':movement,'pngBytes':png.stat().st_size})
