const run=require('./launch.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
const base=require('../site/sample.json');
const results=[];
run(async open=>{
  for(const [w,h] of [[1440,900],[390,640],[320,480]]){
    const {page,context,mobile,errors}=await open(w,h);
    const act=s=>mobile?page.locator(s).tap():page.locator(s).click();
    const pass=name=>{results.push({w,name});console.log(w,name)};
    const test=structuredClone(base);
    const [a,b]=test.pages[0].stickers;
    Object.assign(a,{id:'A / 設計',x:25,y:50,width:90,height:10,rotation:45});
    Object.assign(b,{id:'B / 設計',x:25,y:65,width:90,height:10,rotation:45});
    test.pages[0].stickers=[a,b];
    test.view={page:'p-front',sticker:b.id};
    const importData=async(data)=>{
      await page.locator('#file').setInputFiles({name:'custom.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
      await page.waitForTimeout(120);
    };
    const change=async(k,v)=>{
      const f=page.locator('input[name='+k+']'); if(mobile)await f.tap();
      await f.fill(String(v));await f.press('Enter');
    };
    const status=()=>page.locator('#status').innerText();
    const val=k=>page.locator('input[name='+k+']').inputValue();
    const num=()=>page.locator('#identity .number').innerText();
    await importData(test);
    assert.equal(await num(),'#2');
    assert.equal(await status(),'Ready to print');
    assert.match(await page.locator('#warning').innerText(),/0.61 mm/);
    await change('y',64);
    assert.match(await status(),/2 stickers flagged/);
    await act('#fix');
    assert.equal(await status(),'Ready to print');
    assert.equal(await val('rotation'),'45');
    assert.equal(await val('width'),'90');
    assert.equal(await val('height'),'10');
    pass('Oblique rectangles with overlapping bounding boxes, true overlap after 1 mm shift, nearest move retaining angle and dimensions');
    await change('width',401);
    assert.match(await page.locator('#warning').innerText(),/Outside/);
    await act('#fix');
    assert.match(await page.locator('#toast').innerText(),/No space/);
    assert.equal(await val('width'),'401');
    await act('#undo');assert.equal(await val('width'),'90');
    pass('Oversized item remains unchanged when no space is available');
    test.view={page:'p-spare',sticker:'missing'};
    await importData(test);assert.equal(await num(),'#1');
    assert.equal(await page.locator('#pages [aria-pressed=true]').innerText(),'Spare');
    await act('#paper [data-id=ticket]');
    await act('#pages button:first-child');
    await act('#pages button:last-child');
    assert.equal(await num(),'#3');
    pass('Missing handoff selection falls back to first on specified page, page switching remembers previous choice');
    await change('width',0);
    assert.equal(await val('width'),'40');
    await change('rotation',90);
    await change('x',5);await change('y',120);
    assert.equal(await status(),'Ready to print');
    await change('x',4.99);
    assert.match(await status(),/1 sticker flagged/);
    await act('#fix');
    assert.equal(await val('x'),'5');
    assert.equal(await status(),'Ready to print');
    pass('Minimum size enforced and rotated 5 mm safety boundary inclusive, 0.01 mm violation flagged and corrected');
    if(!mobile){
      await page.locator('#list button:nth-child(3)').focus();
      for(let i=0;i<81;i++)await page.keyboard.press('ArrowDown');
      assert.equal(await val('y'),'201');
      for(let i=0;i<80;i++)await page.keyboard.press('Control+z');
      assert.equal(await val('y'),'121');
      assert.equal(await page.locator('#undo').isDisabled(),true);
      pass('Exactly 80 keyboard moves undoable after 81 edits');
    }
    assert.deepEqual(errors,[]);await context.close();
  }
  fs.writeFileSync('output/edge-checks.json',JSON.stringify(results,null,2));
});
