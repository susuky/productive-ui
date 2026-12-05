from pathlib import Path
from datetime import datetime,timezone
import re,json,difflib
ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'evidence/v08/release-integration-21'
path=ROOT/'scripts/verify-demo.mjs'
old=path.read_text()
snapshot=OUT/'verify-demo-before-h23-navigation.mjs'
assert not snapshot.exists()
snapshot.write_text(old)
helper="""async function chooseScene(page, scene) {
  const selector = '[data-scene=\"' + scene + '\"]:visible';
  if (!(await page.locator(selector).count())) {
    await page.getByLabel('Choose workspace', {exact:true}).click();
  }
  await page.locator(selector).click();
}
async function chooseMode(page, mode) {
  const control = page.locator('[data-mode=\"' + mode + '\"]');
  if (!(await control.isVisible())) {
    await page.getByLabel('Workspace options', {exact:true}).click();
  }
  await control.click();
}
async function togglePreview(page) {
  const control = page.locator('#preview-note');
  if (!(await control.isVisible())) {
    await page.getByLabel('Document actions', {exact:true}).click();
  }
  await control.click();
}
"""
s=old.replace('async function textIncludes(page, selector, text) {',helper+'async function textIncludes(page, selector, text) {',1)
s=re.sub(r"""await page\.locator\('\[data-(?:scene|nav)="([^"]+)"\]'\)\.click\(\);""",r"await chooseScene(page,'\1');",s)
s=re.sub(r"""await page\.locator\('\[data-mode="([^"]+)"\]'\)\.click\(\);""",r"await chooseMode(page,'\1');",s)
s=s.replace("await page.getByRole('button',{name:'Preview',exact:true}).click();","await togglePreview(page);")
s=s.replace("await page.getByRole('button',{name:'Write',exact:true}).click();","await togglePreview(page);")
s=s.replace("await page.locator('#outline-links').getByRole('button',{name:'A deliberate edit',exact:true}).click();","await page.locator('.outline-menu summary').click();\n      await page.locator('.outline-menu').getByRole('button',{name:'A deliberate edit',exact:true}).click();")
s=s.replace("await frame.locator('[data-nav=\"editor\"]').click();","await chooseScene(page,'editor');\n      assert.equal(await frame.locator('#note-body').inputValue(),unsaved);")
s=s.replace("await frame.locator('[data-nav=\"inbox\"]').click();","await chooseScene(page,'inbox');\n      await frame.locator('[data-ticket=\"1041\"]').click();\n      assert.equal(await frame.locator('[data-ticket=\"1041\"]').getAttribute('aria-pressed'),'true');")
assert s!=old
path.write_text(s)
(OUT/'verify-demo-h23-navigation.patch').write_text(''.join(difflib.unified_diff(old.splitlines(True),s.splitlines(True),fromfile='before/scripts/verify-demo.mjs',tofile='after/scripts/verify-demo.mjs')))
(OUT/'verification-entry-update.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'reason':'H23 consolidates duplicate navigation and moves Preview and comparison modes into existing menus. The verifier now opens those visible controls.','unchangedAssertions':'Saved content, drafts, actual downloads, preview markup, history, errors, undo, responsive geometry and all outcome assertions remain.','removedObsoleteAction':'The iframe sidebar is no longer a second scene navigation. Its former click now uses the homepage scene selector and verifies the same unsaved note and selected conversation.'},indent=2)+'\n')
print('VERIFIER_USES_CURRENT_VISIBLE_NAVIGATION')
