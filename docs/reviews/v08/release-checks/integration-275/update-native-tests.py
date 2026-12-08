from pathlib import Path
import difflib,json,subprocess
p=repo/'scripts/verify-demo.mjs'
original=p.read_text()
(E275/'before-verify-demo.mjs').write_text(original)
s=original
s=s.replace("editor:'Rendered #note-body height; the initial editor content is identical; the release records each rendered font size separately.'", "editor:'Rendered visible formatted document or Markdown source height; the initial document content is identical; each rendered font size is recorded separately.'")
a=s.index('async function editSavedDocument(target) {')
b=s.index('async function conversationAction',a)
s=s[:a]+'''async function editSavedDocument(target) {
  if (!(await target.locator('#note-body').isVisible())) {
    await visible(target, '#document-preview');
    assert.equal(await target.locator('#document-preview').getAttribute('contenteditable'), 'true');
    assert.equal(await target.locator('#preview-note').textContent(), 'Markdown source');
    await togglePreview(target);
  }
  await visible(target, '#note-body');
  assert.equal(await target.locator('#note-title').getAttribute('readonly'), null);
}
async function fillDocumentSource(target, value) {
  await editSavedDocument(target);
  await target.locator('#note-body').fill(value);
}
'''+s[b:]
s=s.replace("const primary = await page.locator('#note-body').count() ? '#note-body' :", "const primary = await page.locator('#document-preview').isVisible() ? '#document-preview' :\n    await page.locator('#note-body').isVisible() ? '#note-body' :")
s=s.replace("const editor = primary === '#note-body' ? m.primaryText.bounds : null;", "const editor = ['#note-body','#document-preview'].includes(primary) ? m.primaryText.bounds : null;")
s=s.replace("await page.locator('#note-body').fill(","await fillDocumentSource(page,")
s=s.replace("await frame.locator('#note-body').fill(","await fillDocumentSource(frame,")
s=s.replace("await page.locator(control).click();await visible(page,'#note-body');", "await page.locator(control).click();await editSavedDocument(page);")
s=s.replace("if(!(await page.locator('#note-body').isVisible()))await page.locator('[data-note]').first().click();", "if(!(await page.locator('#note-title').isVisible()))await page.locator('[data-note]').first().click();")
s=s.replace("await page.locator('#new-note').click();await visible(page,'#note-body');", "await page.locator('#new-note').click();await editSavedDocument(page);")
s=s.replace("await page.reload({waitUntil:'load'});await visible(page,'#note-body');", "await page.reload({waitUntil:'load'});await visible(page,'#document-preview');")
s=s.replace("await frame.locator('#note-body').waitFor({state:'visible'});", "await editSavedDocument(frame);")
s=s.replace("const original=await page.locator('#note-body').inputValue();\n      await togglePreview(page);\n      assert.equal(await page.locator('#document-preview h1')", "const original=await page.locator('#note-body').inputValue();\n      await visible(page,'#document-preview');\n      assert.equal(await page.locator('#document-preview h1')")
# Keep source-mode data assertions and add coverage of the actual default editable surface.
marker="  await test('editor: save → reload → undo → new note → save → reload', async () => {"
assert s.count(marker)==1
addition='''  await test('editor: default formatted editing saves complete text through native input and reload', async () => {
    for(const [width,height] of [[1440,900],[390,844]]) {
      const {context,page}=await session({width,height},false,width<=760);
      try {
        await open(page,demoURL('editor'));
        if(width<=760)await page.locator('[data-note="1"]').click();
        await visible(page,'#document-preview');
        assert.equal(await page.locator('#note-body').isVisible(),false);
        assert.equal(await page.locator('#document-preview').getAttribute('contenteditable'),'true');
        const original=await page.locator('#note-body').inputValue();
        const addition='A native formatted edit / 港邊記錄 / Café Léa.';
        await page.locator('#document-preview').focus();
        await page.keyboard.press('Control+End');
        await page.keyboard.press('Enter');
        await page.keyboard.insertText(addition);
        await textIncludes(page,'#save-state','Unsaved changes');
        const revised=await page.locator('#note-body').inputValue();
        assert.ok(revised.includes(original.trimEnd()),'Existing Markdown blocks remain intact');
        assert.ok(revised.includes(addition));
        await page.keyboard.press('Control+s');
        await textIncludes(page,'#save-state','Saved');
        await page.reload({waitUntil:'load'});
        await visible(page,'#document-preview');
        assert.equal(await page.locator('#note-body').inputValue(),revised);
        assert.ok((await page.locator('#document-preview').innerText()).includes(addition));
        assert.equal(await page.locator('#preview-note').textContent(),'Markdown source');
        await noOverflow(page);
      } finally { await context.close(); }
    }
  });
'''
s=s.replace(marker,addition+marker)
assert s!=original
p.write_text(s)
(E275/'native-test-interface.patch').write_text(''.join(difflib.unified_diff(original.splitlines(True),s.splitlines(True),fromfile='a/scripts/verify-demo.mjs',tofile='b/scripts/verify-demo.mjs')))
print(json.dumps({'file':str(p),'beforeLines':len(original.splitlines()),'afterLines':len(s.splitlines()),'syntax':subprocess.run([NODE,'--check',str(p)],capture_output=True,text=True).returncode}))
