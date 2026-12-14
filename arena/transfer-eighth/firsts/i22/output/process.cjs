const fs = require('node:fs');
const run = require('./browser.cjs');
const src = JSON.parse(fs.readFileSync('input/show.json'));
const edited = {
  trigger: 'Go on "morning", softly',
  action: 'Hold amber at 45%',
  note: 'Go, gently "g" — après.\n待全暗再降下。\nLine 3: return to A.'
};

run(async ({page,context,width,height,mobile,open,makeContext,assert})=>{
  let p=page;
  const by = sel => p.locator(sel);
  const press = key => p.keyboard.press(key);
  const size = async () => assert.deepEqual(await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]),[width,height,width]);
  const tabTo = async (sel) => {
    const el=by(sel);
    for(let i=0; i<72; i++) {
      if(await el.evaluate(e=>e===document.activeElement)) return;
      await press('Tab');
    }
    throw Error('Unable to tab to '+sel);
  };
  const act = async sel => {
    if (mobile) await by(sel).tap();
    else { await tabTo(sel); await press('Enter'); }
    await size();
  };
  const text = async (sel, value) => {
    if (mobile) await by(sel).tap();
    else await tabTo(sel);
    await press('Control+a');
    if (!value) return press('Backspace');
    if (value.includes('\n')) {
      await p.keyboard.type(value.split('\n')[0]);
      for (const line of value.split('\n').slice(1)) {
        await press('Enter');
        await p.keyboard.insertText(line);
      }
    } else await p.keyboard.type(value);
  };
  const onSheet = () => p.locator('body').evaluate(e=>e.classList.contains('show-sheet'));
  const sheet = async () => { if (mobile && !await onSheet()) await act('#mode') };
  const desk = async () => { if (mobile && await onSheet()) await act('#mode') };
  const verify = async (id,called) => {
    const data=src.cues.find(c=>c.id===id);
    assert.equal(await by('.big').textContent(),data.department+' '+data.number);
    assert.equal(await by('#editCurrent').getAttribute('data-edit'),id);
    assert.equal(await by('#count').textContent(),called+' / 24 called');
    await size();
  };
  const go = async (key='g') => mobile ? act('#go') : press(key);
  const undo = async () => mobile ? act('#undoButton') : press('Control+z');
  const search = async value => {
    await sheet();
    if (!mobile) await press('/');
    await text('#query',value);
    await size();
  };
  const download = async (type) => {
    await act('#fileButton');
    const ready=p.waitForEvent('download');
    await act('#download'+type);
    const file=await ready;
    const path='output/handoff-'+width+'.'+type.toLowerCase();
    await file.saveAs(path);
    return path;
  };
  const importShow = async path => {
    await act('#fileButton');
    const choose=p.waitForEvent('filechooser');
    await act('#open');
    await (await choose).setFiles(path);
    await by('#notice').filter({hasText:'Opened'}).waitFor();
  };

  await verify('C-001',0);
  assert.equal(await by('#rows li').count(),24);
  assert.deepEqual(await by('#rows .badge').allTextContents(),src.cues.map(c=>c.department+' '+c.number));
  assert.equal(await by('.preview .badge').textContent(),'SND 1');
  await go(); await verify('C-002',1);
  await go('Space'); await verify('C-003',2);
  await undo(); await verify('C-002',1);
  console.log(width,'PASS call, advance, undo');
  await search('going g nowhere');
  assert.equal(await by('#empty').isVisible(),true);
  await verify('C-002',1);
  await search('SND 12');
  assert.equal(await by('[data-next="C-017"]').isVisible(),true);
  await act('[data-next="C-017"]');
  await verify('C-017',1);
  await go(); await verify('C-018',2);
  assert.equal(await by('.preview .badge').textContent(),'SND 12.5');
  console.log(width,'PASS search with G, skip to SND 12, call through hidden LX 12.5');
  await act('#editCurrent');
  await text('#trigger',edited.trigger);
  await text('#action',edited.action);
  await text('#notes',edited.note);
  await verify('C-018',2);
  if (mobile) { await act('#earlier'); await act('#earlier'); }
  else await text('#position','16');
  assert.equal(await by('#position').inputValue(),'16');
  await act('#editForm [type=submit]');
  await verify('C-018',2);
  assert.equal(await by('.index').textContent(),'16 / 24');
  assert.equal(await by('.trigger').textContent(),edited.trigger);
  assert.equal(await by('.action').textContent(),edited.action);
  assert.equal(await by('.noteline div').textContent(),edited.note);
  assert.equal(await by('.preview .badge').textContent(),'LX 12');
  await go(); await verify('C-016',3);
  await p.close();
  p=await open();
  await verify('C-016',3);
  await undo(); await verify('C-018',2);
  assert.equal(await by('.noteline div').textContent(),edited.note);
  await go(); await verify('C-016',3);
  console.log(width,'PASS multiline edit, reorder while current, close/reopen & Undo');
  await search('SND');
  assert.ok(await by('#rows li').count()<24);
  await desk();
  const path=await download('JSON');
  await download('CSV');
  const show=JSON.parse(fs.readFileSync(path));
  const expect = structuredClone(src.cues);
  const [c] = expect.splice(17,1);
  expect.splice(15,0,Object.assign(c,edited));
  assert.deepEqual(show.cues,expect);
  assert.deepEqual(show.show,src.show);
  assert.deepEqual(show.calledCueIds,['C-001','C-017','C-018']);
  assert.equal(show.nextCueId,'C-016');
  console.log(width,'PASS filtered exports, full ordered JSON and all original data except edits');

  const fresh=await makeContext();
  p=await open(fresh);
  await verify('C-001',0);
  await importShow(path);
  await verify('C-016',3);
  await undo(); await verify('C-018',2);
  assert.equal(await by('.trigger').textContent(),edited.trigger);
  assert.equal(await by('.preview .badge').textContent(),'LX 12');
  await go(); await verify('C-016',3);
  await undo(); await verify('C-018',2);
  await undo(); await verify('C-018',2);
  assert.equal(await by('.index').textContent(),'18 / 24');
  assert.equal(await by('.trigger').textContent(),src.cues[17].trigger);
  assert.equal(await by('.noteline div').textContent(),src.cues[17].note);
  await undo(); await verify('C-017',1);
  await undo(); await verify('C-002',1);
  console.log(width,'PASS independent Chromium process JSON import, Undo & continue, revert edit, jump and call');

  await search('C-001');
  await act('[data-next="C-001"]');
  await go(); await verify('C-002',1);
  await undo(); await verify('C-001',1);
  await undo(); await verify('C-002',1);
  await search('C-024');
  await act('[data-next="C-024"]');
  await go();
  assert.equal(await by('.end').isVisible(),true);
  assert.equal(await by('#go').isDisabled(),true);
  await undo(); await verify('C-024',1);
  console.log(width,'PASS recall, undo keeps prior called status, final cue and Undo');
  await fresh.close();
});
