import {run,upload,download,shot} from './run.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const label=process.argv[2]||'first';
await mkdir('output/'+label);
const prefix='output/'+label+'/';
const snap=(p,name)=>shot(p,label+'/'+name);
const source=await readFile('input/announcement.md','utf8');
const second=source.replace('Friday','Saturday').replace('west door','north door');
const draft=second.replace('release','release · 海風 🌊').replace('17:30','17:45').replace('list.  ','list.').replace('headcount.\n','headcount.\n\nRevised.  \n');
const fromOther='# Other copy\n\nPrior save.  \n';
const typed=async(p,text)=>{
  await p.locator('.CodeMirror-lines pre:visible').first().click();
  await p.keyboard.press('Control+a');
  if(text) await p.keyboard.insertText(text);
  else await p.keyboard.press('Backspace');
  await p.waitForTimeout(85);
};
async function store(p,name){
  await p.click('#versions-button');
  await p.fill('#version-name',name);
  await p.keyboard.press('Enter');
  await p.waitForSelector('#notice');
  assert.match(await p.innerText('#notice'),/Saved version/);
}
async function browserSave(p){
  await p.click('#browsersavebutton');
  await p.click('.sweet-alert.visible .confirm');
  await p.waitForSelector('.sweet-alert',{state:'hidden'});
}
async function exportJSON(p,name) {
  await p.click('#savebutton');
  return JSON.parse(await download(p,'#saveas-json',prefix+name+'.json'));
}
async function exportMD(p,name){
  await p.click('#savebutton');
  return await download(p,'#saveas-markdown',prefix+name+'.md');
}
function validate(data,text,saved) {
  assert.equal(data.draft,text);
  assert.deepEqual(data.versions.map(v=>v.text),saved);
  assert.ok(data.versions.every(x=>typeof x.id==='string'&&x.id));
  assert.equal(data.versions.length,new Set(data.versions.map(x=>x.id)).size);
}
const check=(what)=>console.log('PASS',what);
await run(async (open,root,browser)=>{
  let p=await open();
  try {
    await snap(p,'cold');
    await upload(p,'#openbutton','input/announcement.md');
    await p.waitForSelector('#out h1:text("North Quay release")');
    await p.waitForTimeout(300);
    await snap(p,'editing');
    await browserSave(p);
    await p.click('#versions-button');await snap(p,'empty');
    await p.fill('#version-name','   ');await p.click('#snapshot button');
    await p.waitForSelector('#version-error:not(:empty)');
    await snap(p,'invalid-name');
    await p.fill('#version-name','Approved');await p.click('#snapshot button');
    await p.waitForSelector('#notice');await snap(p,'saved');
    await p.click('#versions-button');
    await p.waitForSelector('#stats:has-text("Matches current draft")');await snap(p,'match');
    await p.keyboard.press('Escape');
    assert.equal(await exportMD(p,'first-save'),source);check('Open, Browser Save, reject whitespace, named save, match, Markdown download');
    await typed(p,second);assert.equal(await exportMD(p,'second-edit'),second);
    await store(p,'Approved');
    await typed(p,draft);
    await p.click('#versions-button');
    await p.locator('.record').last().click();
    await snap(p,'compare');
    assert.equal(await p.locator('#compared-name bdi').textContent(),'Approved');
    assert.ok((await p.locator('.removed').allTextContents()).some(t=>t.includes('Friday')));
    assert.ok((await p.locator('.added').allTextContents()).some(t=>t.includes('Saturday')));
    await p.click('#next-change');await p.click('#previous-change');
    await p.locator('.record').first().click();
    await snap(p,'compare-second');
    assert.ok(!(await p.locator('.removed').allTextContents()).some(t=>t.includes('Friday')));
    const original=JSON.parse(await download(p,'#export',prefix+'transfer.json'));
    validate(original,draft,[source,second]);
    assert.deepEqual(original.versions.map(v=>v.name),['Approved','Approved']);
    check('Duplicate versions, paired line changes including repeated headings, draft unchanged, exact JSON in creation order');
    await p.locator('.record').last().click();await p.click('#restore');
    assert.equal(await p.title(),'North Quay release');
    assert.ok((await p.locator('#out').innerText()).includes('west door'));
    await snap(p,'restored');
    await p.keyboard.press('Control+z');
    await p.waitForSelector('#out h1:text("海風")');
    assert.equal(await p.title(),'North Quay release · 海風 🌊');
    assert.equal(await exportMD(p,'keyboard-undo'),draft);
    await p.click('#versions-button');await p.locator('.record').first().click();await p.click('#restore');
    assert.equal(await exportMD(p,'restore-second'),second);
    await p.click('#undo');assert.equal(await exportMD(p,'action-undo'),draft);
    await p.click('#undo');assert.equal(await exportMD(p,'action-redo'),second);
    check('Two restores, correct title/preview, one native Undo, touch Undo/Redo');
    await p.reload();assert.deepEqual(await exportJSON(p,'reopened'),{draft:source,versions:original.versions});
    check('Reload after restore uses Browser Save and retains versions');
    await p.click('#nightbutton');await p.click('#versions-button');await p.locator('.record').first().click();
    await snap(p,'night');await p.click('#close-versions');await p.click('#nightbutton');
    await p.click('#readbutton');await snap(p,'read');await p.click('#readbutton');
    await p.click('#spellbutton');assert.equal(await p.locator('#spellbutton').getAttribute('aria-pressed'),'false');await p.click('#spellbutton');
    await p.click('#savebutton');
    const html=await download(p,'#saveas-html',prefix+'release.html');
    assert.ok(html.includes('North Quay release') && html.includes('footnote'));
    await p.click('#sharebutton');assert.ok(p.url().includes('#'));
    const share=await open('site/index.html'+p.url().split('index.html')[1]);
    assert.equal(await share.title(),'North Quay release');await snap(share,'shared');
    check('Night/reading modes, spell toggle, HTML with footnote, shared URL in independent context');

    p=await open('site/index.html',320,448,true);
    await snap(p,'phone-cold');await typed(p,fromOther);await browserSave(p);await store(p,'Elsewhere');
    await snap(p,'phone-saved');
    await p.tap('#versions-button');await snap(p,'phone-history');
    await upload(p,'#import',prefix+'transfer.json');await p.waitForSelector('#replace');await snap(p,'phone-confirm');
    await p.tap('#cancel');await p.tap('#close-versions');
    const previous=await exportJSON(p,'cancel');validate(previous,fromOther,[fromOther]);check('Cancel on 320px keeps local work');
    const v=original.versions[0];
    for (const [id,invalid] of Object.entries({
      'malformed':'{"draft":','duplicate':{draft:'x',versions:[v,v]},'blank-name':{draft:'x',versions:[{...v,name:'\t '}]},
      'bad-id':{draft:'x',versions:[{...v,id:''}]},'bad-text':{draft:'x',versions:[{...v,text:undefined}]},
      'no-draft':{versions:[]},'bad-versions':{draft:'x',versions:{}},'invalid-type':{draft:5,versions:[]}
    })) {
      const file=prefix+id+'.json';
      await writeFile(file,typeof invalid==='string'?invalid:JSON.stringify(invalid));
      await upload(p,'#openbutton',file);
      await p.waitForSelector('#review-title:text("Invalid version file")');
      if(id==='duplicate')await snap(p,'phone-invalid');
      await p.tap('#cancel');
      assert.deepEqual(await exportJSON(p,id+'-kept'),previous);
    }
    check('Malformed JSON and seven invalid shapes leave all data intact');
    await upload(p,'#openbutton',prefix+'transfer.json');await p.tap('#replace');await snap(p,'phone-imported');
    assert.deepEqual(await exportJSON(p,'phone-transfer'),original);
    await p.tap('#versions-button');await snap(p,'phone-duplicates');assert.match(await p.locator('.record').last().innerText(),/Friday/);assert.match(await p.locator('.record').first().innerText(),/Saturday/);
    await p.locator('.record').last().tap();await snap(p,'phone-compare');
    await p.tap('#back');await p.locator('.record').first().tap();await snap(p,'phone-compare-second');await p.tap('#restore');
    assert.equal(await exportMD(p,'phone-restored'),second);await p.tap('#undo');
    assert.equal(await exportMD(p,'phone-undone'),draft);
    check('320px: replace real file in new context, preserve IDs, compare and restore duplicates, touch Undo');
    await p.reload();assert.deepEqual(await exportJSON(p,'phone-after-reload'),{draft:fromOther,versions:original.versions});
    await p.setViewportSize({width:390,height:555});await snap(p,'medium');
    await p.tap('#more');await snap(p,'medium-menu');await p.tap('#nightbutton');
    await p.tap('#versions-button');await p.locator('.record').last().tap();await snap(p,'medium-compare');
    await p.tap('#close-versions');
    await store(p,'New version');const updated=await exportJSON(p,'after-transfer');validate(updated,fromOther,[source,second,fromOther]);
    check('Reload after import keeps original Browser Save and imported versions, 390px menu and independent save');
    p=await open();
    await p.click('#versions-button');await upload(p,'#import',prefix+'after-transfer.json');await p.click('#replace');
    assert.deepEqual(await exportJSON(p,'third'),updated);
    check('Third independent browser transfer of updated work');
  }catch(e){await snap(p,'failure');console.log('ERROR',e.message);throw e}
});
