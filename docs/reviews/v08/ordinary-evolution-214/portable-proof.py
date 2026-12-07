import copy
portable_dir=ART/'portable-final';portable_dir.mkdir(exist_ok=True)
portable_out=EV/'portable';portable_out.mkdir(exist_ok=True)
source_zip=ART/'before/docs/studies/plain-brief-bookshop/packages/bookshop-refinement-17-offline.zip'
zin=zipfile.ZipFile(source_zip)
replacements={name:(ART/'after'/paths['bookshop']/name).read_bytes() for name in ['app.js','evolution.css','owner-config.js']}
replacements['index.html']=(ART/'after'/paths['bookshop']/'index.html').read_text().replace('../refinement-3/','./').encode()
sw=zin.read('sw.js').decode();sw=re.sub(r"(?:bookshop|yebian)[^'\"]*(?:v17|17)[^'\"]*",lambda m:'bookshop-ordinary-214-portable',sw,count=1)
replacements['sw.js']=sw.encode()
replacements['README.txt']=zin.read('README.txt')+'\n\nRefinement 214: addressable catalogue management, direct original covers, compact collection feedback. Open index.html to use the full local workspace. All existing files and licenses are retained.\n'.encode()
package_out=portable_out/'bookshop-214-offline.zip'
manifest=[]
with zipfile.ZipFile(package_out,'w')as zout:
 for info in zin.infolist():
  raw=replacements.get(info.filename,zin.read(info.filename));zout.writestr(copy.copy(info),raw)
  target=portable_dir/info.filename;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(raw)
  manifest.append({'file':info.filename,'bytes':len(raw),'sourceEntryRetained':True,'unchangedBytes':raw==zin.read(info.filename)})
assert len(manifest)==len(zin.infolist())==13
(portable_out/'manifest.json').write_text(json.dumps(manifest,indent=2));print('PORTABLE_BUILT',len(manifest))
ctx_portable=browser('portable-file',extension=ART/'zoom-tool')
p=ctx_portable.new_page();p.goto((portable_dir/'index.html').as_uri(),wait_until='load')
p.on('pageerror',lambda e:event('portable-page-error',error=str(e)))
oldpages=pages;pages={'bookshop':p}
try:
 import_native('bookshop',EV/'native/bookshop-keyboard-saved.json');export_native('bookshop','portable-import')
 compare_files('bookshop','keyboard-saved','portable-import','portable-full-import')
 close_overlays(p);p.locator('#navBooks').click();b=p.locator('[data-action="edit-book"][data-id]').last;bid=b.get_attribute('data-id');b.click()
 f=p.locator('#editBookDescription');before=f.input_value();f.click();p.keyboard.press('Control+End');p.keyboard.type(' / portable save214',delay=40);expected=f.input_value()
 p.locator('#bookSave').click();p.reload();p.locator('#navBooks').click();p.locator('[data-action="edit-book"][data-id="'+bid+'"]').click()
 assert p.locator('#editBookDescription').input_value()==expected
 event('portable-file-save-reload',url=p.url,fullDescriptionPreserved=expected.startswith(before),newEditSaved=True)
 p.keyboard.press('Escape');export_native('bookshop','portable-next-save');close_overlays(p);p.locator('#navShelf').click()
 p.locator('[data-action="book"][data-id="'+bid+'"]').first.click();out=download(p,p.locator('.cover-original'),'bookshop-portable-original-cover.png')
 source=json.loads((EV/'native/bookshop-input.json').read_text())['data']['books'][-1]['coverMedia']['dataURL'];original_equal('bookshop','portable-file-original',out,media_bytes(source))
 p.keyboard.press('Escape');p.locator('#navBooks').click();reset_view(p,ctx_portable,320,740);shot(p,'bookshop-portable-file-320')
finally:pages=oldpages
