print('Native save replay uses Chrome FileSystemAccessLocal browser capability disabled, no app code changes. Earlier FileSystemAccess and FileSystemAccessAPI flags left APIs available and were closed without edits.')
with page.expect_file_chooser() as fc:page.get_by_role('button',name='Open Ctrl+O',exact=True).click()
fc.value.set_files(str(E/'document-reader.excalidraw'));page.wait_for_timeout(1500);snap('native-standard-imported')
page.mouse.dblclick(685,484,delay=120);page.keyboard.press('Enter');page.wait_for_timeout(300);print('Native edit original',page.locator('textarea').input_value());page.locator('textarea').fill('PDF extractor');page.keyboard.press('Escape');page.mouse.click(1120,300);page.mouse.move(950,240);page.mouse.down();page.mouse.move(1030,220,steps=20);page.mouse.up();page.mouse.click(1160,300);snap('native-standard-edited')
page.mouse.click(34,34);page.get_by_role('menuitem',name='Save to...',exact=True).click()
with page.expect_download() as dd:page.get_by_role('button',name='Save to file',exact=True).click()
dd.value.save_as(str(E/'native-edited.excalidraw'));print('Native actual download',dd.value.suggested_filename,os.path.getsize(E/'native-edited.excalidraw'))
saved_scene=json.loads((E/'native-edited.excalidraw').read_text());changed=[]
orig_by={e['id']:e for e in original_scene['elements']}
for e in saved_scene['elements']:
 o=orig_by.get(e['id'],{});d={k:[o.get(k),e.get(k)] for k in ['text','x','y','width','height','startBinding','endBinding'] if o.get(k)!=e.get(k)}
 if d:changed.append({'id':e['id'],'changes':d})
(E/'native-roundtrip-changes.json').write_text(json.dumps({'original_count':len(original_scene['elements']),'saved_count':len(saved_scene['elements']),'changes':changed},ensure_ascii=False,indent=2));print('Native scene changed',changed)
reopenctx=b2.new_context(viewport={'width':1440,'height':1000},accept_downloads=True);saved_native=page;page=reopenctx.new_page();page.set_default_timeout(10000);page.goto('https://excalidraw.com/',timeout=45000);page.wait_for_timeout(1200)
with page.expect_file_chooser() as fc:page.get_by_role('button',name='Open Ctrl+O',exact=True).click()
fc.value.set_files(str(E/'native-edited.excalidraw'));page.wait_for_timeout(1500);print(json.dumps(snap('native-reopened'),ensure_ascii=False))
