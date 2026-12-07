# Repeat the complete native workload on the final frozen product source.
# Click the field before typing and immediately check its complete value.
# This catches dialog autofocus taking focus before the first rapid harness entry.
close_owned('all-owned-off-before-qualified-workload')
Ebase=E;E=Ebase/'qualified'
for directory in ['native','screens','raw']:(E/directory).mkdir(parents=True,exist_ok=True)
def write(page,loc,text):
 loc.click();page.keyboard.press('Control+A')
 for index,part in enumerate(text.split('\n\n')):page.keyboard.insert_text(('\n\n' if index else '')+part)
 actual=loc.input_value()
 if actual!=text:log('native-entry-mismatch',{'selector':str(loc),'expected':text,'actual':actual,'active':page.evaluate('document.activeElement.id')})
 assert actual==text
def attach_bk(page,file):
 choose(page,page.locator('[data-action="upload-cover"]'),[file])
 page.wait_for_function("(name)=>document.querySelector('.cover-original')?.textContent===name&&document.querySelector('#editBookCover')?.value==='uploaded'&&document.querySelector('.cover-editor-preview img')?.naturalWidth>0&&document.querySelector('#draftState')?.dataset.label==='草稿已留在這台電腦'",arg=file.name)
 log('native-cover-upload',{'file':str(file),'visibleFilename':page.locator('.cover-original').inner_text()})
start_server()
ctx=new_context('qualified-native');contexts.append(ctx);sw=ctx.pages[0];bk=ctx.new_page();sw.goto(urls['sw']);bk.goto(urls['bk'])
exec((D/'native-first-save.py').read_text())
exec((D/'native-full-workload.py').read_text())
original180=json.loads(Path('evidence/v08/ordinary-cold-180/bk-export-a2.json').read_text())
qualifiedA=json.loads((E/'native/bk-a.json').read_text())
assert qualifiedA['data']['draft']==original180['data']['draft']
diff=differences(original180,qualifiedA);dump('raw/bk-180-to-media-all-differences.json',diff)
log('book-corpus-all-differences',[d['path'] for d in diff])
assert all(d['path']=='$.exportedAt' or d['path'].endswith(('.cover','.coverMedia','.createdAt','.updatedAt')) for d in diff)
diff=differences(json.loads(Path('evidence/v08/ordinary-cold-180/sw-export-a.json').read_text()),json.loads((E/'native/sw-a.json').read_text()))
dump('raw/sw-180-to-media-all-differences.json',diff);log('stillwork-corpus-all-differences',[d['path'] for d in diff])
assert all(d['path']=='$.exportedAt' or d['path'].endswith('.attachments') or d['path'].startswith('$.workspace.activity[') for d in diff)
ctx.close();contexts.remove(ctx)
exec((D/'native-fresh-import.py').read_text().replace("new_context(\"fresh-import\")","new_context(\"qualified-fresh-import\")"))
exec((D/'native-cold.py').read_text().replace("new_context('final-keyboard',offline=True)","new_context('qualified-fresh-import',offline=True)").replace("new_context('final-fresh-restore')","new_context('qualified-final-restore')"))
log('qualified-final-corpus-complete',{'cartDraftExact':True,'wholeFieldComparisons':True,'originalMediaExact':True,'offlineFirstSaveReload':True,'finalFreshRestore':True})
