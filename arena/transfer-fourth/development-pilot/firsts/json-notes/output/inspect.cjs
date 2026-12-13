const { chromium }=require('playwright');
(async()=>{
const browser=await chromium.launch({args:['--disable-gpu']})
try {
const page=await browser.newPage({viewport:{width:1200,height:740}})
await page.goto('file://'+process.cwd()+'/input/index.html')
console.log(await page.locator('.jsoneditor-menu').first().evaluate(el=>el.outerHTML))
await page.locator('button.jsoneditor-expand-all').first().click()
await page.locator('.jsoneditor-field',{hasText:'copies'}).first().click()
console.log(await page.evaluate(()=>{
const row=document.activeElement.closest('tr').parentNode.closest('tr')
return [row.outerHTML,Object.keys(row),Object.keys(editor.node),editor.getSelection(), editor.setSelection.toString(),editor.get.toString(),editor.node.findNodeByPath?.toString(),editor.node.focus?.toString(),editor.node.scrollTo?.toString(),editor.node.getPath?.toString(),editor._onChange?.toString()]
}))
await page.screenshot({path:'output/original.png'})
await page.setViewportSize({width:320,height:568})
await page.screenshot({path:'output/original-phone.png'})
}finally{await browser.close()}
})()
