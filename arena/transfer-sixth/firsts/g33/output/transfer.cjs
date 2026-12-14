const assert=require('node:assert/strict');
require('./runtime.cjs')(async(make,url)=>{
  const {p,ctx,hit,shot}=await make(390,640);
  const source='digraph "Weekly" {\n "east:1" [label="QA"]; "__proto__" [label="QA"]; "東部" -> {"east:1"; "__proto__"} -> "done";\n}';
  const east='中文\nA+B = 100% & 📝\n#review= α // <> / @';
  const west='QA ♢\nΩ';
  await p.locator('#review g.node').first().waitFor();
  await hit('#toggle-btn');
  await hit('#editor .ace_content');
  await p.keyboard.press('Control+a');
  await p.keyboard.insertText(source);
  await p.waitForTimeout(600);await hit('#diagram-btn');
  await hit('g.node[aria-label*="east:1"]');await p.fill('#note',east);
  await hit('g.node[aria-label*="__proto__"]');await p.fill('#note',west);
  await hit('#menu');await p.selectOption('#engine select','neato');await hit('#menu');
  await p.waitForTimeout(260);
  await hit('#share');
  const link=await p.inputValue('#shareurl');
  const decoded=await p.evaluate(link=>LZString.decompressFromEncodedURIComponent(new URL(link).searchParams.get('compressed')),link);
  assert.equal(decoded,source);
  console.log('Native compressed DOT exact match',decoded);
  await hit('#include');
  const plain=await p.inputValue('#shareurl');
  await ctx.close();
  for(const [kind,u] of [['review',link],['graph',plain]]){
    const b=await make(320,480,u);
    await b.p.locator('#review g.node').first().waitFor();
    assert.equal(await b.p.evaluate(()=>GraphvizOnline.editor.getValue()),source);
    assert.equal(await b.p.inputValue('#engine select'),'neato');
    if(kind==='review'){
      assert.equal(await b.p.innerText('#node-id'),'__proto__');
      assert.equal(await b.p.inputValue('#note'),west);
      await b.hit('g.node[aria-label*="east:1"]');
      assert.equal(await b.p.inputValue('#note'),east);
      assert.equal(await b.p.innerText('#incoming .node-row span'),'東部');
      assert.equal(await b.p.innerText('#outgoing .node-row span'),'done');
      await b.shot('transfer');
      await b.p.fill('#note','');
      await b.hit('g.node[aria-label*="__proto__"]');
      assert.equal(await b.p.inputValue('#note'),west);
      assert.equal(await b.p.innerText('#total'),'1 note');
    }else{
      assert.equal(await b.p.innerText('#total'),'0 notes');
    }
    console.log(kind,'PASS');
    await b.ctx.close();
  }
});
