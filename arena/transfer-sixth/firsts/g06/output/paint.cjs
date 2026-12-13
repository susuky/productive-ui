require('./harness.cjs')(async({open})=>{
 for (const [w,h] of [[1440,900],[390,640],[320,480]]) {
 const page=await open(w,h);
 await page.waitForTimeout(360);
 const shot=async name=>page.screenshot({path:'output/'+name+'.png'});
 await shot('initial'+w);
 console.log(await page.evaluate(()=>[document.querySelector('#error').innerText,document.querySelector('#nodes').value,document.querySelector('#review').getBoundingClientRect().toJSON(),Array.from(document.querySelectorAll('.node')).map(x=>[x.dataset.nodeId,x.getBoundingClientRect().width]),GraphvizOnline.editor.getValue().length]));
 if(await page.locator('g.node').count()===0) return;
 const el=page.locator('[data-node-id="check_east"] text').first();
 if(w<500) await el.tap();else await el.click();
 await page.locator('#note').fill('Confirm owner.\nCheck retry limit.');
 await page.waitForTimeout(300);
 console.log('selection',await page.inputValue('#nodes'),await page.innerText('#saved'));
 await shot('east'+w);
 await page.click('[data-view="dot"]');
 await page.waitForTimeout(100);
 await shot('source'+w);
 await page.context().close();
 }
})
