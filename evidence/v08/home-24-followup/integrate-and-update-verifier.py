from pathlib import Path
from datetime import datetime, timezone
import json, shutil, difflib
repo=Path('/home/nvidia/ping/productive-ui')
out=repo/'docs/reviews/v08/release-checks/home-24'
raw=repo/'evidence/v08/home-24-followup'
owned=['docs/demo/demo.js','docs/demo/v08.css','docs/demo/index.html','docs/demo/sw.js']
for rel in owned:
    assert (repo/rel).read_bytes()==(out/'source-before'/rel).read_bytes(),rel
    shutil.copy2(out/'source-after'/rel,repo/rel)
patch=''.join(''.join(difflib.unified_diff((out/'source-before'/r).read_text().splitlines(True),(out/'source-after'/r).read_text().splitlines(True),fromfile='a/'+r,tofile='b/'+r)) for r in owned)
(out/'owned.patch').write_text(patch)
verifier=repo/'scripts/verify-demo.mjs'
shutil.copy2(verifier,raw/'maintained-verifier-before.mjs')
s=verifier.read_text()
old="""  if (!(await page.locator(selector).count())) {
    await page.getByLabel('Choose workspace', {exact:true}).click();
  }"""
new="""  if (!(await page.locator(selector).count())) {
    if (await page.locator('#back-notes').isVisible()) await page.locator('#back-notes').click();
    await page.getByLabel('Choose workspace', {exact:true}).click();
  }"""
assert s.count(old)==1;s=s.replace(old,new)
s=s.replace("editor: saving B and an inbox draft leaves A unsaved","editor: saving B and an inbox draft preserves A across reload")
old="""      await page.reload({waitUntil:'load'});
      assert.equal(await page.locator('#note-body').inputValue(),originalA);
      await page.locator('[data-note="2"]').click();"""
new="""      await page.reload({waitUntil:'load'});
      assert.equal(await page.locator('#note-body').inputValue(),'Draft A has not been saved.');
      await textIncludes(page,'#save-state','Unsaved changes');
      await page.locator('#undo-edit').click();
      assert.equal(await page.locator('#note-body').inputValue(),originalA);
      await textIncludes(page,'#save-state','Saved');
      await page.locator('[data-note="2"]').click();"""
assert s.count(old)==1;s=s.replace(old,new)
old="""      await page.locator('#note-body').fill('A fresh document with readable content.');
      await page.locator('#save-note').click();"""
new="""      await page.locator('#note-body').fill('A fresh document with readable content.');
      await page.reload({waitUntil:'load'});
      assert.equal(await page.locator('#note-title').inputValue(),'A new saved note');
      assert.equal(await page.locator('#note-body').inputValue(),'A fresh document with readable content.');
      await textIncludes(page,'#save-state','Unsaved changes');
      await page.locator('#save-note').click();"""
assert s.count(old)==1;s=s.replace(old,new)
old="""        const outline=await page.locator('.outline-menu summary').boundingBox();
        assert.ok(outline.x>=0 && outline.x+outline.width<=320 && outline.width>=44);"""
new="""        await page.getByLabel('Document actions', {exact:true}).click();
        const outline=await page.locator('.outline-menu summary').boundingBox();
        assert.ok(outline.x>=0 && outline.x+outline.width<=320 && outline.width>=44);
        await page.getByLabel('Document actions', {exact:true}).click();"""
assert s.count(old)==1;s=s.replace(old,new)
s=s.replace("      await page.locator('.outline-menu summary').click();","      await page.getByLabel('Document actions', {exact:true}).click();\n      await page.locator('.outline-menu summary').click();")
s=s.replace("      assert.equal(await page.locator('.outline-menu').getAttribute('open'),null);","      assert.equal(await page.locator('.outline-menu').getAttribute('open'),null);\n      assert.equal(await page.locator('.notes-data-menu').getAttribute('open'),null);")
verifier.write_text(s)
(raw/'maintained-verifier.patch').write_text(''.join(difflib.unified_diff((raw/'maintained-verifier-before.mjs').read_text().splitlines(True),s.splitlines(True),fromfile='a/scripts/verify-demo.mjs',tofile='b/scripts/verify-demo.mjs')))
(raw/'integration.json').write_text(json.dumps({'appliedAt':datetime.now(timezone.utc).isoformat(),'baselineCommit':'7be558d473c33377634a8820382b47b574acd056','ownedFiles':owned,'maintainedChecksChanged':['A unsaved working copy survives reload; Undo returns its saved baseline','New document survives reload before explicit Save','Use the actual mobile Document actions entry to reach outline','Outline returns to the document and closes its action menu'],'baselineAssertionsRetained':True},indent=2)+'\n')
print('H24 integrated; maintained verifier follows the new draft contract and actual visible controls')
