p=repo/'scripts/verify-demo.mjs';s=p.read_text()
(E275/'before-native-navigation.mjs').write_text(s)
marker='async function editSavedDocument(target) {'
helpers='''async function showDocuments(target) {
  if (!(await target.locator('.notes-panel').isVisible())) {
    if (await target.locator('#documents-toggle').isVisible()) await target.locator('#documents-toggle').click();
    else await target.locator('#back-notes').click();
  }
  await visible(target,'.notes-panel');
}
async function selectDocument(target, id) {
  const note=target.locator('[data-note="'+id+'"]');
  if (!(await note.isVisible())) await showDocuments(target);
  await note.click();
}
async function openOutline(target) {
  const summary=target.locator('.outline-menu summary');
  if (!(await summary.isVisible())) await target.getByLabel('Document actions',{exact:true}).click();
  await summary.click();
}
'''
assert s.count(marker)==1;s=s.replace(marker,helpers+marker)
s=re.sub(r'''await (page|frame|workspace)\.locator\('\[data-note="(\d+)"\]'\)\.click\(\);''',lambda m:"await selectDocument("+m.group(1)+",'"+m.group(2)+"');",s)
s=s.replace("await page.locator('#outline-links').getByRole('button',{name:'A deliberate edit',exact:true}).click();", "await openOutline(page);\n      await page.locator('.outline-menu-items').getByRole('button',{name:'A deliberate edit',exact:true}).click();")
s=s.replace("await frame.locator('#back-notes').click();", "await showDocuments(frame);")
s=s.replace("if(!(await workspace.locator('.demo-options>summary').isVisible()))await workspace.locator('#back-notes').click();\n      await workspace.locator('.demo-options>summary').click();", "await openTransfer(workspace);")
s=s.replace("await workspace.locator('#back-notes').click();", "await showDocuments(workspace);")
p.write_text(s)
(E275/'native-test-interface.patch').write_text(''.join(difflib.unified_diff((E275/'before-verify-demo.mjs').read_text().splitlines(True),s.splitlines(True),fromfile='a/scripts/verify-demo.mjs',tofile='b/scripts/verify-demo.mjs')))
print('SYNTAX',subprocess.run([NODE,'--check',str(p)],capture_output=True,text=True).returncode)
