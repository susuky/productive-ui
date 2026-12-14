require('./browser.cjs')(async ({page,base,assert})=>{
 const p = await page()
 await p.goto(base+'site/')
 await p.locator('#local-state.saved').waitFor()
 const editor=p.locator('#editor')
 for (const line of ['','a','a\n','a\n\n','a\n\nb','\na\n','  a  \n\n  b  \n\n','a\nb']){
    await p.keyboard.press('Control+a')
    await p.keyboard.press('Backspace')
    if(line)await p.keyboard.insertText(line)
    console.log('input',JSON.stringify(line), 'editor',JSON.stringify(await editor.evaluate(el=>[el.innerHTML,el.innerText,el.value])))
 }
 for(const key of ['Enter','Enter','d','Enter','Enter','c']){
    await p.keyboard.press(key)
    console.log(key,JSON.stringify(await editor.evaluate(el=>[el.innerHTML,el.innerText,el.value])))
 }
})
