import {run} from './env.mjs'
await run(async open=>{
const page=await open(1160,740)
console.log(await page.locator('.jsoneditor-menu').first().evaluate(el=>el.outerHTML))
await page.locator('.jsoneditor-expand-all').first().click()
await page.getByText('copies',{exact:true}).last().click()
console.log(await page.getByText('copies',{exact:true}).last().evaluate(el=>{
  const node=el.closest('table').parentNode.closest('tr')
  return {row:node.outerHTML,keys:Object.keys(node),path:node.node?.getPath(),selection:editor.getSelection(),own:Object.keys(editor),hold:editor.expand.toString(),sel:editor.setSelection.toString(),refresh:editor.refresh.toString(),treeGet:editor.get.toString()}
}))
await page.screenshot({path:'output/original.png'})
await page.setViewportSize({width:320,height:568})
await page.getByText('copies',{exact:true}).last().scrollIntoViewIfNeeded()
await page.screenshot({path:'output/original-small.png'})
const cell=page.getByText('copies',{exact:true}).last().locator('xpath=ancestor::table[1]').locator('.jsoneditor-value')
await cell.fill('9')
await page.keyboard.press('Tab')
await page.waitForTimeout(300)
console.log(await page.evaluate(()=>({val:editor.get().branches[1].stops[1].books[1].copies,undo:editor.history.canUndo(),node:editor.node.findNodeByPath.toString()})))
await page.locator('.jsoneditor-undo').click()
await page.locator('.jsoneditor-redo').click()
const download=page.waitForEvent('download');await page.locator('#download').click();await(await download).saveAs('output/original-download.json')
},'input')
