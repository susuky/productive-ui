import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import {browser,productOrigin,done,work} from './helpers.mjs';
import {enlargeText,restoreText} from '../../skills/productive-ui/scripts/text-enlargement.mjs';

const heights = [];
async function noOverflow(page) {
  for (const mode of [null, 2, {factor:2,includeRoot:false}]) {
    if (mode) await page.evaluate(enlargeText,mode);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0,'page should not scroll sideways');
    if (mode) await page.evaluate(restoreText);
  }
}
async function checkAxe(page, name) {
  const findings=(await new AxeBuilder({page}).analyze()).violations;
  assert.deepEqual(findings.map(v=>v.id),[],name+' accessibility: '+JSON.stringify(findings.map(v=>[v.id,v.nodes.map(n=>n.target)])));
}
async function saveReport(page, button, filename) {
  const waiting=page.waitForEvent('download');
  await page.locator(button).click();
  const file=await waiting;
  await file.saveAs(work+'/'+filename);
  return JSON.parse(await readFile(work+'/'+filename,'utf8'));
}
try {
 for(const [width,height] of [[1440,900],[768,700],[390,640],[320,480]]) {
  const context=await browser.newContext({viewport:{width,height},hasTouch:width<=390});
  const page=await context.newPage();
  const narrow=width<=860;
  await page.goto(productOrigin+'/apps/spec-atlas/'); await page.locator('#rule-J-02').waitFor();
  await noOverflow(page); await checkAxe(page,'guide '+width);
  if(narrow) {
    assert.equal(await page.locator('#validator-workspace').isVisible(),false);
    assert((await page.locator('[data-open-pane="validator"]').boundingBox()).y<height);
    await page.locator('[data-open-pane="validator"]').click();
    assert.equal(await page.locator('#spec-article').isVisible(),false);
  }
  const editorY=Math.round((await page.locator('#config-editor').boundingBox()).y);
  assert(editorY < height-80,'need visible editable content at '+width);
  await noOverflow(page); await checkAxe(page,'validator '+width);
  await page.locator('#tab-robots').focus(); await page.keyboard.press('End');
  assert.equal(await page.locator('#tab-jsonld').getAttribute('aria-selected'),'true');
  const draft='{"@context":"https://schema.org","@type":"WebPage","@id":"https://studio.example/label","description":"Box 07 · repair kit"}';
  await page.locator('#config-editor').fill(draft);
  await page.locator('[data-jump-rule="J-02"]').click();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'rule-J-02');
  assert(await page.locator('#rule-J-02').isVisible());
  const ruleBox=await page.locator('#rule-J-02').boundingBox();
  const header=await page.locator('.masthead').boundingBox();
  assert(ruleBox.y>=header.height-1,'rule heading hidden by header');
  if(narrow) {
    await page.goBack(); await page.locator('#validator-workspace').waitFor();
    await page.waitForFunction(()=>document.activeElement.dataset.jumpRule==='J-02',null,{timeout:3000});
    await page.goForward(); await page.locator('#rule-J-02').waitFor();
    await page.locator('[data-open-pane="validator"]').click();
  }
  assert.equal(await page.locator('#config-editor').inputValue(),draft);
  const report=await saveReport(page,'#export-btn','spec-layout-'+width+'.json');
  assert.equal(report.draft.jsonld,draft); assert.equal(report.audit.checks.length,8);
  await page.reload(); await page.locator('#tab-jsonld').waitFor(); await page.locator('#tab-jsonld').click();
  assert.equal(await page.locator('#config-editor').inputValue(),draft);
  if(narrow) await page.locator('[data-open-pane="guide"]').click();
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('denied')}}}));
  await page.locator('[data-copy-rule="R-01"]').click();
  assert.equal(await page.locator('[data-copy-rule="R-01"]').innerText(),'已選取，請複製');
  assert.equal(await page.evaluate(()=>getSelection().toString()),await page.locator('#rule-R-01 code').textContent());
  await page.goto(productOrigin+'/apps/plan-foundry/'); await page.locator('.tier-card').first().waitFor();
  const totalY=Math.round((await page.locator('#sim-monthly').boundingBox()).y);
  const seatsY=Math.round((await page.locator('#seats-slider').boundingBox()).y);
  const tokens=await page.locator('#tokens-slider').boundingBox();
  assert(seatsY<height,'first input already on screen');
  assert(tokens.y+tokens.height<=height,'both complete controls in first viewport: '+JSON.stringify({width,height,tokens}));
  await noOverflow(page); await checkAxe(page,'calculator '+width);
  assert.equal(await page.locator('#sim-monthly').innerText(),'$380');
  await page.locator('#seats-slider').focus(); await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('#seats-slider').inputValue(),'46');
  await page.locator('#pin-optimal-btn').click();
  const quote=await saveReport(page,'#export-btn','plan-layout-'+width+'.json');
  assert.equal(quote.currentWorkload.seats,46); assert.equal(quote.pinnedSnapshots.length,1);
  await page.reload(); await page.locator('.snap-card').first().waitFor();
  assert.equal(await page.locator('#seats-slider').inputValue(),'46');
  heights.push({width,height,editorY,totalY,seatsY,tokensY:Math.round(tokens.y)});await context.close();
 }
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 const page=await context.newPage();
 let releaseSample, sampleRequested;
 const held = new Promise(resolve => { releaseSample=resolve; });
 const requested = new Promise(resolve => { sampleRequested=resolve; });
 await page.route('**/apps/spec-atlas/sample.json', async route => { sampleRequested(); await held; await route.continue(); });
 await page.goto(productOrigin+'/apps/spec-atlas/',{waitUntil:'domcontentloaded'}); await requested;
 const editor=page.locator('#config-editor');
 assert.equal(await editor.isDisabled(),true,'a draft must not be accepted before the sample can overwrite it');
 assert.equal(await page.locator('.validator-card').getAttribute('aria-busy'),'true');
 releaseSample(); await page.locator('#rule-J-02').waitFor();
 const carriedDraft='{"@context":"https://schema.org","@type":"WebSite","name":"Desktop draft on phone"}';
 await page.locator('#tab-jsonld').click(); await editor.fill(carriedDraft);
 assert.equal(await page.locator('body').getAttribute('data-pane'),'validator','record wide focus before CSS can hide the editor');
 await page.setViewportSize({width:390,height:640}); await editor.waitFor({timeout:3500});
 assert.equal(await editor.inputValue(),carriedDraft);
 assert.equal(await page.evaluate(()=>document.activeElement.id),'config-editor');
 // No mobile mode link was clicked: the source history entry was the bare desktop URL.
 const depth=await page.evaluate(()=>history.length);
 await page.locator('[data-jump-rule="J-02"]').click(); await page.locator('#rule-J-02').waitFor();
 assert.equal(await page.evaluate(()=>location.hash),'#rule-J-02');
 assert.equal(await page.evaluate(()=>history.length),depth+1,'opening a rule should add exactly one step');
 await page.goBack();
 await page.waitForFunction(()=>document.body.dataset.pane==='validator' && document.activeElement.dataset.jumpRule==='J-02',null,{timeout:3500});
 assert.equal(await page.evaluate(()=>location.hash),'#validator-workspace');
 assert.equal(await page.locator('#tab-jsonld').getAttribute('aria-selected'),'true');
 assert.equal(await editor.inputValue(),carriedDraft);
 await page.goForward(); await page.locator('#rule-J-02').waitFor();
 assert.equal(await page.evaluate(()=>document.activeElement.id),'rule-J-02');
 await page.setViewportSize({width:1440,height:900}); await page.locator('#spec-search').focus();
 await page.setViewportSize({width:390,height:640}); await page.locator('#spec-article').waitFor();
 assert.equal(await editor.isVisible(),false,'last used desktop reading pane should stay open at a narrow width');
 await context.close(); console.log('Passed pane navigation, keyboard, draft, clipboard fallback, exports, calculator inputs and accessibility:',JSON.stringify(heights));
} finally { await done(); }
