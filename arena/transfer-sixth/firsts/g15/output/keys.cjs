require('./browser.cjs')(async({open})=>{
const p=await open();
const state=async(label)=>console.log(label,await p.evaluate(()=>[document.activeElement.outerHTML.slice(0,100), GraphvizOnline.editor.isFocused(),!!document.getElementById('ace_settingsmenu')]))
await p.click('#find');await p.waitForSelector('.ace_search_field');await p.locator('.ace_search_field').first().fill('publish');await p.keyboard.press('Enter');await state('Enter');await p.keyboard.press('Escape');await p.waitForTimeout(90);await state('Esc')
await p.keyboard.press('Control+,');await p.waitForTimeout(250);await state('ctrl+,')

console.log(await p.locator('#ace_settingsmenu select').evaluateAll(elements=>elements.map(el=>[el.id,el.value])))
})
