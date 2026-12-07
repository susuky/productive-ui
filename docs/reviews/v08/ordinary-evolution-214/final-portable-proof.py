import copy
portable_dir=ART/'portable-final-v2';portable_dir.mkdir(exist_ok=True)
portable_out=EV/'portable';portable_out.mkdir(exist_ok=True)
for existing,archive in [('bookshop-214-offline.zip','bookshop-214-first-candidate.zip'),('manifest.json','manifest-first-candidate.json')]:
 if (portable_out/existing).exists() and not (portable_out/archive).exists():shutil.copy2(portable_out/existing,portable_out/archive)
source_zip=ART/'before/docs/studies/plain-brief-bookshop/packages/bookshop-refinement-17-offline.zip'
zin=zipfile.ZipFile(source_zip)
replacements={name:(ART/'after'/paths['bookshop']/name).read_bytes() for name in ['app.js','evolution.css','owner-config.js']}
replacements['index.html']=(ART/'after'/paths['bookshop']/'index.html').read_text().replace('../refinement-3/','./').encode()
replacements['sw.js']=(ART/'after'/paths['bookshop']/'sw.js').read_text().replace('../refinement-3/','./').replace('bookshop-ordinary-214-v6','bookshop-ordinary-214-portable-v6').encode()
replacements['README.txt']=zin.read('README.txt')+'\n\nRefinement 214: addressable catalogue management, direct original covers, compact collection feedback, active-dialog validation and focus continuity after Save. Open index.html to use the full local workspace. All existing files and licenses are retained.\n'.encode()
package_out=portable_out/'bookshop-214-offline.zip'
manifest=[]
with zipfile.ZipFile(package_out,'w') as zout:
 for info in zin.infolist():
  raw=replacements.get(info.filename,zin.read(info.filename));zout.writestr(copy.copy(info),raw)
  target=portable_dir/info.filename;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(raw)
  manifest.append({'file':info.filename,'bytes':len(raw),'sourceEntryRetained':True,'unchangedBytes':raw==zin.read(info.filename)})
assert len(manifest)==len(zin.infolist())==13
(portable_out/'manifest.json').write_text(json.dumps(manifest,indent=2));print('FINAL_PORTABLE_BUILT',len(manifest))
ctx_portable_final=browser('portable-file-final',extension=ART/'zoom-tool')
p=ctx_portable_final.new_page();p.goto((portable_dir/'index.html').as_uri(),wait_until='load')
p.on('pageerror',lambda e:event('portable-final-page-error',error=str(e)))
oldpages=pages;pages={'bookshop':p}
try:
 export_native('bookshop','portable-final-empty');close_overlays(p)
 import_native('bookshop',EV/'native/bookshop-post-restore-saved.json');export_native('bookshop','portable-final-import')
 portable_diffs=compare_files('bookshop','post-restore-saved','portable-final-import','portable-final-full-import')
 assert all(x['path']=='$.exportedAt' for x in portable_diffs)
 close_overlays(p);p.locator('#navBooks').click();b=p.locator('[data-action="edit-book"][data-id]').last;portable_bid=b.get_attribute('data-id');b.click()
 f=p.locator('#editBookDescription');portable_before=f.input_value();f.click();p.keyboard.press('Control+End');p.keyboard.type(' / final portable214',delay=40);portable_expected=f.input_value()
 p.keyboard.press('Control+z');assert require_equal('bookshop','portable-final-native-undo',f.input_value(),portable_before)
 p.keyboard.press('Control+Shift+z');assert require_equal('bookshop','portable-final-native-redo',f.input_value(),portable_expected)
 p.locator('#bookSave').click()
 p.wait_for_function('id=>!document.querySelector("#modal").open&&document.activeElement.dataset.action==="edit-book"&&document.activeElement.dataset.id===id',arg=portable_bid)
 event('portable-final-focus',book=portable_bid,active=p.evaluate('document.activeElement.outerHTML'))
 p.reload();p.locator('#navBooks').click();p.locator('[data-action="edit-book"][data-id="'+portable_bid+'"]').click()
 assert require_equal('bookshop','portable-final-next-save-reload',p.locator('#editBookDescription').input_value(),portable_expected)
 event('portable-final-file-save-reload',url=p.url,fullDescriptionPreserved=portable_expected.startswith(portable_before),newEditSaved=True)
 p.keyboard.press('Escape');export_native('bookshop','portable-final-next-save');close_overlays(p);p.locator('#navShelf').click()
 p.locator('[data-action="book"][data-id="'+portable_bid+'"]').first.click();out=download(p,p.locator('.cover-original'),'bookshop-portable-final-original-cover.png')
 source=json.loads((EV/'native/bookshop-input.json').read_text())['data']['books'][-1]['coverMedia']['dataURL'];original_equal('bookshop','portable-final-file-original',out,media_bytes(source))
 p.keyboard.press('Escape');p.locator('#navBooks').click();reset_view(p,ctx_portable_final,320,740);shot(p,'bookshop-portable-final-file-320');audit('bookshop',p,'portable-final-320')
 reset_view(p,ctx_portable_final,1440,900,2);shot(p,'bookshop-portable-final-file-200');audit('bookshop',p,'portable-final-200')
 print('FINAL_PORTABLE_NATIVE_PASS')
finally:pages=oldpages
