const assert=require('node:assert/strict'),fs=require('node:fs');
require('./harness.cjs')(async({make,shot,audit,browser,url,errors,enlargeText,restoreText})=>{
  for(let [width,height] of [[320,568],[390,740],[1366,768]]){
    let p=await make(width,height,width<500);
    const tap=async s=>width<500?await p.locator(s).tap():await p.locator(s).click();
    const inner=async s=>{
      await p.locator(s).scrollIntoViewIfNeeded();
      const r=await p.locator(s).boundingBox();
      if(width<500)await p.touchscreen.tap(r.x+4,r.y+r.height/2);else await p.mouse.click(r.x+4,r.y+r.height/2);
    };
    await audit(p,'sample'+width);
    if(width<500)await tap('#toggleImpact');
    await inner('.rank[data-index="3"]');
    await p.waitForTimeout(120);
    const editor=p.locator('[data-row="3"] input[name=nominal]');
    assert.equal(await editor.evaluate(e=>e===document.activeElement),true);
    await editor.fill('120');await editor.press('Enter');
    assert.match(await p.locator('#gauge').innerText(),/0.185/);
    await shot(p,'edge'+width);await audit(p,'edge'+width);
    await tap('#undo');assert.equal(await editor.inputValue(),'50');
    await tap('#redo');assert.equal(await editor.inputValue(),'120');
    await tap('#add');await shot(p,'dialog'+width);await audit(p,'dialog'+width);
    await p.locator('#form [name="name"]').fill('測試');
    await p.locator('#form [name="lower"]').fill('1');
    await tap('#form .primary');assert.ok(await p.locator('#formError').isVisible());
    await p.locator('#form [name="lower"]').fill('0');
    await tap('#form .primary');assert.equal(await p.locator('.item').count(),5);
    await tap('#open');await audit(p,'open'+width);
    await tap('#close');await tap('#export');await audit(p,'export'+width);
    await tap('#close');await tap('#save');await tap('#form .primary');
    await tap('#compare');await audit(p,'version'+width);
    await tap('[data-ref="0"]');await shot(p,'comparison'+width,true);await audit(p,'comparison'+width);
    await tap('#clearRef');await p.evaluate(()=>window.scrollTo(0,0));
    await p.evaluate(enlargeText,2);await shot(p,'large'+width,true);await audit(p,'large'+width,false);
    await p.evaluate(restoreText);
    await p.evaluate(enlargeText,{factor:2,includeRoot:false});await shot(p,'fixed'+width,true);await audit(p,'fixed'+width,false);
    await p.evaluate(restoreText);
    await p.context().close();
  }
  console.log('Page errors',errors);
});
