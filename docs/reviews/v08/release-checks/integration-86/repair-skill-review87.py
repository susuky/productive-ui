from pathlib import Path
import json,difflib
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-86';E=R/'evidence/v08/release-checks/integration-86/skill-repair';E.mkdir(parents=True,exist_ok=True)
patches=[]
def replace(path,old,new):
 p=R/path;s=p.read_text();assert s.count(old)==1,(path,s.count(old));t=s.replace(old,new);p.write_text(t);patches.append(''.join(difflib.unified_diff(s.splitlines(True),t.splitlines(True),fromfile='a/'+path,tofile='b/'+path)))
p=R/'skills/productive-ui/data/design-catalog.json';s=p.read_text();catalog=json.loads(s)
additions={'ink-lab':['dashboard','records','fitness','training','workout','tracking','journal','admin','tables','訓練','訓練紀錄','儀表板','紀錄'],'night-observatory':['dashboard','analytics','telemetry','metrics','監測','儀表板','分析'],'carbon-workshop':['work orders','inventory','maintenance records','工單','庫存']}
for entry in catalog['entries']:
 if entry['id'] in additions:
  entry['keywords']+= [word for word in additions[entry['id']] if word not in entry['keywords']]
t=json.dumps(catalog,ensure_ascii=False,indent=2)+'\n';p.write_text(t)
patches.append(''.join(difflib.unified_diff(s.splitlines(True),t.splitlines(True),fromfile='a/skills/productive-ui/data/design-catalog.json',tofile='b/skills/productive-ui/data/design-catalog.json')))
helper="""  function clippedControl(el, r) {
    if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return null;
    let scrollX = false, scrollY = false;
    for (let p = el.parentElement; p; p = p.parentElement) {
      if (!(p instanceof HTMLElement)) continue;
      const style = getComputedStyle(p);
      if (style.display === 'inline' || style.display === 'contents') continue;
      const b = p.getBoundingClientRect();
      const left = b.left + p.clientLeft, top = b.top + p.clientTop;
      const right = left + p.clientWidth, bottom = top + p.clientHeight;
      const clipX = !scrollX && ['hidden','clip'].includes(style.overflowX);
      const clipY = !scrollY && ['hidden','clip'].includes(style.overflowY);
      const lostX = clipX ? Math.max(0, left - r.left) + Math.max(0, r.right - right) : 0;
      const lostY = clipY ? Math.max(0, top - r.top) + Math.max(0, r.bottom - bottom) : 0;
      const intersects = (!clipX || r.right > left && r.left < right) && (!clipY || r.bottom > top && r.top < bottom);
      if (intersects && (lostX > 1 || lostY > 1)) {
        return {ancestor:selector(p), clippedWidth:round(lostX), clippedHeight:round(lostY),
          control:{left:round(r.left),top:round(r.top),right:round(r.right),bottom:round(r.bottom)},
          clip:{left:round(left),top:round(top),right:round(right),bottom:round(bottom)}};
      }
      scrollX ||= ['auto','scroll'].includes(style.overflowX) && p.scrollWidth > p.clientWidth + 1;
      scrollY ||= ['auto','scroll'].includes(style.overflowY) && p.scrollHeight > p.clientHeight + 1;
    }
    return null;
  }
"""
replace('skills/productive-ui/scripts/audit-interface.mjs','  function background(el) {',helper+'  function background(el) {')
replace('skills/productive-ui/scripts/audit-interface.mjs',"""      const popup = el.closest('dialog[open],[role="dialog"],[role="menu"],[popover],details[open]');""","""      const clipping = clippedControl(el, r);
      if (clipping) findings.push({rule:'control-clipped-by-ancestor', selector:loc, name:controlName(el), ...clipping});
      const popup = el.closest('dialog[open],[role="dialog"],[role="menu"],[popover],details[open]');""")
test="""  await check('native controls report hidden ancestor clipping and retain scrollable-panel semantics', () => fixture(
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

"""
replace('scripts/verify-measurements.mjs',"  await check('pointer-transparent paint is explicitly outside hit-test coverage'",test+"  await check('pointer-transparent paint is explicitly outside hit-test coverage'")
replace('skills/productive-ui/references/measure.md',
'A toolbar, menu or settings panel can crop its children while the document still fits the viewport.',
'A toolbar, menu or settings panel can crop its children while the document still fits the viewport. The rendered audit reports partially visible controls cut by a hidden or clipped ancestor as `control-clipped-by-ancestor`, including the ancestor and lost width/height. It distinguishes an inner scrollable panel, where the next action must be reached and operated by scrolling. Check native select borders and arrows at their enlarged text size.')
(D/'skill-repair.patch').write_text(''.join(patches));print('SKILL_REPAIR_APPLIED',len(patches))
