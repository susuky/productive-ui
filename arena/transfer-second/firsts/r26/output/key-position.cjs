const fs=require('fs');
require('./browser.cjs')('site',async(b,url)=>{
 const p=await b.newPage();p.setDefaultTimeout(2000);
 await p.goto(url);await p.waitForSelector('#node3');
 await p.waitForTimeout(200);await p.mouse.click(112,88);console.log('focus',await p.evaluate(()=>document.activeElement.className));
 await p.keyboard.press('Control+f');await p.waitForTimeout(350);console.log('Ace find',await p.locator('.ace_search').isVisible());await p.keyboard.press('Escape');
 const dot=await p.evaluate(()=>GraphvizOnline.editor.getValue());
 await p.keyboard.press('Control+End');await p.keyboard.type('// update');await p.waitForTimeout(500);console.log('typed',await p.evaluate(()=>GraphvizOnline.editor.getValue().includes('// update')));
 await p.keyboard.press('Control+z');await p.waitForTimeout(480);console.log('undo',dot===await p.evaluate(()=>GraphvizOnline.editor.getValue()));
 await p.locator('#note').fill('first');await p.keyboard.press('Control+Enter');await p.reload();await p.waitForSelector('#node3');console.log('note Ctrl+Enter',await p.inputValue('#note'),await p.innerText('#saved'));
})
