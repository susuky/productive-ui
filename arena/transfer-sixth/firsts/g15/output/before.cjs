require('./browser.cjs')(async({open,example,fs})=>{
const p=await open();
await p.screenshot({path:'output/original.png'});
await p.locator('#editor').click();await p.keyboard.press('Control+a');await p.keyboard.insertText(example)
await p.waitForFunction(()=>document.querySelectorAll('g.node').length===5,null,{timeout:5000});
await p.locator('g.node').nth(1).click({timeout:2000});
console.log('graph ids',await p.locator('g.node title').allTextContents())
await p.selectOption('#engine select','circo')
await p.waitForTimeout(280);
await p.click('#share')
await p.waitForFunction(()=>document.querySelector('#shareurl').value)
console.log('compressed graph',new URL(await p.inputValue('#shareurl')).searchParams.has('compressed'))
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#download')])
await dl.saveAs('output/original.svg');
await p.locator('#editor').click();await p.keyboard.press('Control+f'); console.log('search',await p.locator('.ace_search').isVisible());await p.keyboard.press('Escape')
await p.keyboard.press('Control+,'); await p.waitForTimeout(200); console.log('settings',await p.locator('#ace_settingsmenu').isVisible());await p.keyboard.press('Escape');
await p.keyboard.press('Control+z');await p.waitForTimeout(50);
console.log('undo',await p.evaluate(()=>GraphvizOnline.editor.getValue().slice(0,40)))
const m=await open(320,480);await m.screenshot({path:'output/original-phone.png'})
})
