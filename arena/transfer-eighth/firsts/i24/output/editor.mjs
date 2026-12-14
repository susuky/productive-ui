import {run} from './host.mjs'
await run(async({open})=>{
  const p=await open(1440,'site/index.html#fixtures/workshop.sqlite',{permissions:['clipboard-read','clipboard-write']})
  const editor=p.locator('#editor')
  async function state(label){
    console.log(label,await editor.evaluate(el=>({html:el.innerHTML,inner:el.innerText,txt:el.textContent,sql:el.value,saved:document.querySelector('#saved').textContent})))
  }
  const value="\n  SELECT '林<example> & café' AS name;\n\n-- Trailing  \n"
  await editor.click();await p.keyboard.press('Control+a');await p.evaluate(s=>navigator.clipboard.writeText(s),value);await p.keyboard.press('Control+v')
  await state('paste')
  await p.keyboard.press('Control+Shift+s');await p.keyboard.insertText("People's roster");await p.keyboard.press('Enter')
  await state('saved')
  await p.reload();await p.waitForSelector('#db-name.ready');await state('reloaded')
  await p.keyboard.press('Control+a');await p.keyboard.press('Backspace');await state('deleted')
  await p.keyboard.type('SELECT 1;');await p.keyboard.press('Enter');await p.keyboard.press('Tab');await p.keyboard.type('-- comment');await state('typed')
  await p.keyboard.press('Control+z');await state('undo')
  await p.keyboard.press('Control+y');await state('redo')
  await p.keyboard.press('Control+Enter');console.log(await p.locator('body').innerText())
})
