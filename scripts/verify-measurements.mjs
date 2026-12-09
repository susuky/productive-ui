import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright';
import {auditInterface} from '../skills/productive-ui/scripts/audit-interface.mjs';
import {measureWorkspace} from '../skills/productive-ui/scripts/measure-workspace.mjs';

// Shared with verify-quality; run directly for the portable tools' regressions only.
export async function verifyMeasurementRegressions(browser, check) {
  async function fixture(html, task) {
    const page = await browser.newPage({viewport:{width:800,height:600}});
    try { await page.setContent(html); await task(page); } finally { await page.close(); }
  }


  await check('native top-layer dialog escapes a scrolled document clip while retaining internal clips', () => fixture(
    '<style>html{height:100%}body{margin:0;min-height:2000px}html:has(dialog[open]){overflow:hidden}dialog{position:fixed;inset:8px;margin:0;padding:0;width:360px;height:500px;max-height:none;max-width:none;border:0}button{display:block;width:160px;height:44px}#inside-clip{height:24px;overflow:hidden}</style>' +
    '<dialog id="native-modal"><button id="close-modal">Close</button><section id="modal-work" style="height:300px"><p>Complete editable work</p><div id="inside-clip"><button id="clipped-inside">Inside clipped content</button></div></section></dialog>',
    async page => {
      await page.evaluate(() => {scrollTo(0,400);document.querySelector('dialog').showModal();});
      assert.ok(await page.evaluate(() => scrollY > 0));
      const report = await page.evaluate(auditInterface, {root:'#native-modal'});
      assert.ok(!report.findings.some(x => x.rule === 'control-clipped-by-ancestor' && x.selector === '#close-modal'), JSON.stringify(report.findings));
      assert.ok(report.findings.some(x => x.rule === 'control-clipped-by-ancestor' && x.selector === '#clipped-inside' && x.ancestor === '#inside-clip'));
      const work = await page.evaluate(measureWorkspace, {workspace:'#modal-work'});
      assert.equal(work.workspace.fullyWithinClip, true);
      assert.equal(work.workspace.fullyVisible, true);
      const clipped = await page.evaluate(measureWorkspace, {workspace:'#clipped-inside'});
      assert.equal(clipped.workspace.fullyWithinClip, false);
      assert.equal(clipped.workspace.visibleHeight, 24);
      await page.locator('#close-modal').click();
    }
  ));

  await check('modeless dialog still respects its ordinary clipping ancestor', () => fixture(
    '<style>body{margin:0}#ordinary-clip{position:relative;width:200px;height:100px;overflow:hidden}dialog{position:absolute;inset:0;margin:0;padding:0;width:260px;height:80px;border:0}button{display:block;border:0;padding:0;width:260px;height:44px}</style>' +
    '<div id="ordinary-clip"><dialog id="modeless"><button id="ordinary-button">Ordinary action</button></dialog></div>',
    async page => {
      await page.evaluate(() => document.querySelector('dialog').show());
      assert.equal(await page.locator('dialog').evaluate(el => el.matches(':modal')), false);
      const report = await page.evaluate(auditInterface, {root:'#modeless'});
      assert.ok(report.findings.some(x => x.rule === 'control-clipped-by-ancestor' && x.selector === '#ordinary-button' && x.ancestor === '#ordinary-clip'));
      const work = await page.evaluate(measureWorkspace, {workspace:'#modeless'});
      assert.equal(work.workspace.visibleWidth, 200);
      assert.equal(work.workspace.fullyWithinClip, false);
    }
  ));

  await check('open native popover escapes its ordinary ancestor clip', () => fixture(
    '<style>body{margin:0}#popover-parent{position:relative;width:100px;height:30px;overflow:hidden}#top-popover{position:fixed;inset:80px auto auto 10px;margin:0;padding:0;width:260px;height:100px;border:0}button{display:block;width:240px;height:44px}</style>' +
    '<div id="popover-parent"><div id="top-popover" popover="manual"><button id="popover-action">Popover action</button></div></div>',
    async page => {
      await page.evaluate(() => document.querySelector('#top-popover').showPopover());
      const report = await page.evaluate(auditInterface, {root:'#top-popover'});
      assert.ok(!report.findings.some(x => x.rule === 'control-clipped-by-ancestor'), JSON.stringify(report.findings));
      const work = await page.evaluate(measureWorkspace, {workspace:'#top-popover'});
      assert.equal(work.workspace.fullyWithinClip, true);
      assert.equal(work.workspace.fullyVisible, true);
      await page.locator('#popover-action').click();
    }
  ));

  await check('workspace separates clipped geometry from sampled overlay obstruction', () => fixture(
    '<style>body{margin:0}#workspace{width:800px;height:600px}button{width:160px;height:44px}</style>' +
    '<section id="workspace"><button id="record" class="record" onclick="this.textContent=\'Saved\'">Save</button></section>',
    async page => {
      const options = {workspace:'#workspace', records:'.record'};
      const clear = await page.evaluate(measureWorkspace, options);
      assert.equal(clear.workspace.fullyVisible, true);
      assert.equal(clear.workspaceShare.areaPercent, 100);
      await page.locator('#record').click();
      assert.equal(await page.locator('#record').textContent(), 'Saved');
      await page.evaluate(() => {
        const overlay = document.createElement('div');
        overlay.id = 'overlay';
        overlay.style.cssText = 'position:fixed;inset:0;background:black;z-index:10';
        document.body.append(overlay);
      });
      await assert.rejects(page.locator('#record').click({timeout:250}), /intercepts pointer events/);
      const blocked = await page.evaluate(measureWorkspace, options);
      assert.equal(blocked.workspace.fullyWithinClip, true);
      assert.equal(blocked.workspace.fullyVisible, false);
      assert.equal(blocked.workspaceShare.method, 'clipped-geometry');
      assert.equal(blocked.workspaceShare.areaPercent, 100);
      assert.equal(blocked.workspaceShare.hitTestAreaEstimatePercent, 0);
      assert.equal(blocked.workspace.hitTest.reachablePoints, 0);
      assert.equal(blocked.records.fullyVisible, 0);
      await page.locator('#overlay').evaluate(el => { el.style.right = '50%'; });
      const partial = await page.evaluate(measureWorkspace, options);
      assert.ok(partial.workspaceShare.hitTestAreaEstimatePercent > 0);
      assert.ok(partial.workspaceShare.hitTestAreaEstimatePercent < partial.workspaceShare.areaPercent);
      await page.locator('#overlay').evaluate(el => el.remove());
      assert.equal((await page.evaluate(measureWorkspace, options)).records.fullyVisible, 1);
    }
  ));

  await check('sticky chrome blocks a record whose box is fully inside the scrollport', () => fixture(
    '<style>body{margin:0}#workspace{width:300px;height:160px;overflow:auto}header{position:sticky;top:0;height:32px;background:black;z-index:1}.record{display:block;border:0;padding:0;width:300px;height:40px}</style>' +
    '<section id="workspace"><header onclick="document.body.dataset.hit=this.tagName"></header><button id="first" class="record" onclick="document.body.dataset.hit=this.tagName">First</button><button id="second" class="record">Second</button><button class="record">Third</button><button class="record">Fourth</button><button class="record">Fifth</button></section>',
    async page => {
      await page.locator('#workspace').evaluate(el => { el.scrollTop = 32; });
      const first = await page.locator('#first').boundingBox();
      await page.mouse.click(first.x + first.width / 2, first.y + first.height / 2);
      assert.equal(await page.locator('body').getAttribute('data-hit'), 'HEADER');
      const report = await page.evaluate(measureWorkspace, {workspace:'#workspace', records:'.record', text:'#first'});
      assert.equal(report.primaryText.bounds.fullyWithinClip, true);
      assert.equal(report.primaryText.bounds.fullyVisible, false);
      assert.ok(report.records.fullyVisible < report.records.fullyWithinClip);
      await page.locator('#second').click();
    }
  ));

  await check('opacity, inert state and closed details retain their distinct meanings', () => fixture(
    '<style>body{margin:0;color:#182233;background:white;font:16px sans-serif}#workspace{width:600px;height:500px}button,summary{display:block;width:180px;height:44px}button{font:inherit}</style>' +
    '<section id="workspace"><button id="ready" class="record">Ready</button><div style="opacity:0"><button id="ghost" class="record">Invisible</button></div><div inert><button id="suspended" class="record">Suspended</button></div><details><summary>More options</summary><button id="folded" class="record">Folded</button></details></section>',
    async page => {
      const options = {workspace:'#workspace', records:'.record', text:'#suspended'};
      const closed = await page.evaluate(measureWorkspace, options);
      assert.equal(closed.records.total, 4);
      assert.equal(closed.records.fullyWithinClip, 2);
      assert.equal(closed.records.fullyVisible, 1);
      assert.equal(closed.primaryText.bounds.inert, true);
      const audit = await page.evaluate(auditInterface);
      assert.equal(audit.observed.controls, 2);
      assert.ok(!audit.findings.some(item => ['#ghost','#suspended','#folded'].includes(item.selector)));
      await assert.rejects(page.locator('#suspended').click({timeout:250}), /element is inert/);
      await page.getByText('More options', {exact:true}).click();
      assert.equal((await page.evaluate(measureWorkspace, options)).records.fullyVisible, 2);
      assert.equal((await page.evaluate(auditInterface)).observed.controls, 3);
      await page.locator('#workspace').evaluate(el => { el.style.opacity = '0'; });
      await assert.rejects(page.evaluate(measureWorkspace, options), /Workspace is not visible/);
    }
  ));

  await check('image alternatives and hidden referenced labels name controls', () => fixture(
    '<style>button,input{min-width:44px;min-height:44px}.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}</style>' +
    '<button id="image"><img alt="Download report"></button>' +
    '<button id="referenced" aria-labelledby="hidden-label"><span aria-hidden="true">★</span></button><span id="hidden-label" hidden>Open settings</span>' +
    '<button id="reader"><span aria-hidden="true">×</span><span class="sr-only">Close panel</span></button>' +
    '<input id="image-input" type="image" alt="Upload photo">' +
    '<input id="submit" type="submit">',
    async page => {
      for (const name of ['Download report','Open settings','Close panel','Upload photo','Submit']) {
        assert.equal(await page.getByRole('button', {name,exact:true}).count(), 1, name);
      }
      const report = await page.evaluate(auditInterface);
      assert.ok(!report.findings.some(item => item.rule === 'control-name'), JSON.stringify(report.findings));
    }
  ));

  await check('hidden decoration and unlabelled field values do not become control names', () => fixture(
    '<style>button,input,select,textarea{min-width:44px;min-height:44px}</style>' +
    '<button id="decorative"><span aria-hidden="true">×</span></button>' +
    '<button id="hidden"><span hidden>Secret action</span></button>' +
    '<label for="field"><span hidden>Hidden label</span></label><input id="field" value="A value">' +
    '<select id="unlabelled-select"><option>Selected value</option></select>' +
    '<textarea id="unlabelled-textarea">Draft value</textarea>',
    async page => {
      assert.equal(await page.locator('#decorative').ariaSnapshot(), '- button');
      assert.equal(await page.getByRole('button', {name:'Secret action',exact:true}).count(), 0);
      const report = await page.evaluate(auditInterface);
      for (const id of ['decorative','hidden','field','unlabelled-select','unlabelled-textarea']) {
        assert.ok(report.findings.some(item => item.rule === 'control-name' && item.selector === '#' + id), id);
      }
    }
  ));

  await check('ARIA tabs and other interactive roles receive target-size checks', () => fixture(
    '<style>[role]{display:inline-block;width:12px;height:12px}</style>' +
    '<span id="tab" role="tab" tabindex="0" aria-label="Overview" aria-selected="false" onclick="this.setAttribute(\'aria-selected\',\'true\')"></span>' +
    '<span id="switch" role="switch" tabindex="0" aria-label="Notifications" aria-checked="false"></span>' +
    '<span id="menu" role="menuitem" tabindex="0" aria-label="Export"></span>' +
    '<span id="slider" role="slider" tabindex="0" aria-label="Volume" aria-valuenow="50"></span>' +
    '<span id="checkbox" role="checkbox" tabindex="0" aria-label="Select row" aria-checked="false"></span>',
    async page => {
      await page.getByRole('tab', {name:'Overview'}).click();
      assert.equal(await page.locator('#tab').getAttribute('aria-selected'), 'true');
      const report = await page.evaluate(auditInterface);
      assert.equal(report.observed.controls, 5);
      for (const id of ['tab','switch','menu','slider','checkbox']) {
        assert.ok(report.findings.some(item => item.rule === 'target-size' && item.selector === '#' + id), id);
      }
      assert.ok(!report.findings.some(item => item.rule === 'control-name'));
    }
  ));

  await check('opened menu controls are reported when clipped left with no document overflow', () => fixture(
    '<style>body{margin:0}#workspace{overflow:hidden;width:800px;height:300px}summary{width:80px;height:44px}.menu{position:absolute;left:-37px;top:50px;width:338px}.menu button{width:338px;height:44px}</style>' +
    '<section id="workspace"><details><summary>Actions</summary><div class="menu"><button id="clipped">Insert heading</button></div></details></section>',
    async page => {
      const closed = await page.evaluate(auditInterface);
      assert.ok(!closed.findings.some(item => item.rule === 'popup-control-outside-viewport'));
      await page.getByText('Actions', {exact:true}).click();
      const opened = await page.evaluate(auditInterface);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 800);
      assert.ok(!opened.findings.some(item => item.rule === 'page-overflow'));
      assert.ok(opened.findings.some(item => item.rule === 'popup-control-outside-viewport' && item.selector === '#clipped' && item.left === -37));
    }
  ));

  await check('native controls report hidden ancestor clipping and retain scrollable-panel semantics', () => fixture(
    '<style>body{margin:0;font:16px sans-serif}.clip{width:80px;height:60px;overflow:hidden}.control{box-sizing:border-box;width:112px;height:44px;font:32px sans-serif}.scroll{width:80px;height:60px;overflow:auto}.vertical{height:30px;width:150px;overflow:clip}</style>' +
    '<div id="cell" class="clip"><select id="rpe" class="control" aria-label="RPE"><option>7</option><option>10</option></select></div>' +
    '<div class="clip"><div class="scroll"><button id="scrollable" class="control">Next</button></div></div>' +
    '<div class="vertical"><button id="vertical" class="control">Save</button></div>' +
    '<details><summary>More</summary><div class="clip"><button id="closed" class="control">Hidden</button></div></details>',
    async page => {
      const before = await page.evaluate(auditInterface);
      const clipped = before.findings.filter(item => item.rule === 'control-clipped-by-ancestor');
      assert.ok(clipped.some(item => item.selector === '#rpe' && item.ancestor === '#cell' && item.clippedWidth === 32));
      assert.ok(clipped.some(item => item.selector === '#vertical' && item.clippedHeight === 14));
      assert.ok(!clipped.some(item => ['#scrollable','#closed'].includes(item.selector)));
      assert.equal(await page.locator('#rpe').evaluate(el => getComputedStyle(el).appearance), 'auto');
      await page.locator('#cell').evaluate(el => { el.style.width = '120px'; });
      await page.locator('#rpe').selectOption('10');
      assert.equal(await page.locator('#rpe').inputValue(), '10');
      assert.ok(!(await page.evaluate(auditInterface)).findings.some(item => item.rule === 'control-clipped-by-ancestor' && item.selector === '#rpe'));
    }
  ));

  await check('pointer-transparent paint is explicitly outside hit-test coverage', () => fixture(
    '<style>body{margin:0}#workspace{width:800px;height:600px}button{width:160px;height:44px}#paint{position:fixed;inset:0;background:black;pointer-events:none}</style>' +
    '<section id="workspace"><button onclick="this.textContent=\'Saved\'">Save</button></section><div id="paint"></div>',
    async page => {
      await page.getByRole('button', {name:'Save'}).click();
      assert.equal(await page.getByRole('button', {name:'Saved'}).count(), 1);
      const report = await page.evaluate(measureWorkspace, {workspace:'#workspace'});
      assert.equal(report.workspace.hitTest.visualCoverage, 'not-measured');
      assert.equal(report.workspace.hitTest.reachablePercent, 100);
      assert.equal(report.workspaceShare.method, 'clipped-geometry');
    }
  ));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome',headless:true,args:['--disable-dev-shm-usage']});
  let passed = 0, failed = 0;
  try {
    await verifyMeasurementRegressions(browser, async (name, task) => {
      try { await task(); passed++; console.log('PASS ' + name); }
      catch (error) { failed++; console.error('FAIL ' + name + ': ' + error.stack); }
    });
  } finally { await browser.close(); }
  console.log(JSON.stringify({passed,failed}));
  process.exitCode = failed ? 1 : 0;
}
