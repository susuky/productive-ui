const fs=require('fs');
require('./browser.cjs')('site',async(b,url)=>{
 const p=await b.newPage();p.setDefaultTimeout(2000);
 await p.goto(url);await p.waitForSelector('#node3');
 await p.locator('#editor').click();
 await p.keyboard.press('Control+f');console.log('Ace find',await p.locator('.ace_search').isVisible());await p.keyboard.press('Escape');
 const dot=await p.evaluate(()=>GraphvizOnline.editor.getValue());
 await p.keyboard.press('Control+End');await p.keyboard.type('// update');await p.waitForTimeout(500);console.log('typed',await p.evaluate(()=>GraphvizOnline.editor.getValue().endsWith('// update')));
 await p.keyboard.press('Control+z');await p.waitForTimeout(480);console.log('undo',dot===await p.evaluate(()=>GraphvizOnline.editor.getValue()));
 await p.locator('#note').fill('first');await p.keyboard.press('Control+Enter');await p.reload();await p.waitForSelector('#node3');console.log('note Ctrl+Enter',await p.inputValue('#note'),await p.innerText('#saved'));
 const q=await b.newPage({viewport:{width:320,height:568}});
 await q.goto(url);await q.waitForTimeout(340);await q.screenshot({path:'output/final-mobile.png'});
})
