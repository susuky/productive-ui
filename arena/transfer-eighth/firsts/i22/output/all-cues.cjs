const fs=require('node:fs');
const run=require('./browser.cjs');
const src=JSON.parse(fs.readFileSync('input/show.json'));
run(async ({page:p,width,height,mobile,assert})=>{
  const issues=[];
  for (let i=0;i<24;i++) {
    const c=src.cues[i];
    const next=src.cues[i+1];
    const actual=await p.evaluate(()=>{
      const $=s=>document.querySelector(s);
      const content=s=>$(s)?.textContent;
      const detail=$('.detail');
      const following=$('.following');
      const outOfBounds=[...document.querySelectorAll('button:not([hidden]),.detail,.following,.big,.preview,.wording,.filters,.meta,li,.row-ops')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+1).map(el=>el.id||el.className);
      return {
        vw:innerWidth,vh:innerHeight,words:[content('.big'),content('.trigger'),content('.action'),content('.noteline div')],
        next:[content('.preview .badge'),content('.preview div p'),content('.preview div p+p')],
        id:$('#editCurrent').dataset.edit,called:document.querySelectorAll('.called').length,
        outOfBounds,
        detailOverflow:detail.scrollHeight-detail.clientHeight,
        previewOverflow:following.scrollHeight-following.clientHeight
      };
    });
    assert.equal(actual.id,c.id);
    assert.deepEqual([actual.vw,actual.vh],[width,height]);
    assert.deepEqual(actual.words,[c.department+' '+c.number,c.trigger,c.action,c.note]);
    if (next) assert.deepEqual(actual.next,[next.department+' '+next.number,next.trigger,next.action]);
    assert.equal(actual.called,i);
    if(actual.detailOverflow>1||actual.previewOverflow>1||actual.outOfBounds.length) {
      issues.push([actual.id,actual.detailOverflow,actual.previewOverflow,actual.outOfBounds]);
    }
    if (width===320&&i===18) {
      await p.screenshot({path:'output/320-decimal.png'});
      await p.tap('#mode');
      await p.screenshot({path:'output/320-decimal-sheet.png'});
      console.log('320 sheet horizontal overflow',await p.evaluate(()=>[...document.querySelectorAll('li,.row-ops,.wording,.cue,.badge')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.className)));
      await p.tap('#mode');
    }
    if (mobile) await p.tap('#go');
    else await p.keyboard.press('g');
  }
  assert.equal(await p.locator('#count').textContent(),'24 / 24 called');
  assert.equal(await p.locator('.end').isVisible(),true);
  if(mobile) await p.tap('#undoButton');
  else await p.keyboard.press('Control+z');
  assert.equal(await p.locator('#count').textContent(),'23 / 24 called');
  console.log(width,'PASS GO all original cues, labels, triggers, actions, notes, previews and Undo. Scroll needed:',issues);
});
