const {chromium}=require('playwright')
const url = require('node:url').pathToFileURL(process.cwd()+'/input/index.html').href
;(async()=>{
 const browser=await chromium.launch({headless:true});try{
 const page=await browser.newPage({viewport:{width:1200,height:760}})
 page.on('pageerror',e=>console.error(e)); page.on('console',msg=>console.log(msg.text()))
 await page.goto(url)
 await page.screenshot({path:'output/baseline.png'})
 await page.setViewportSize({width:360,height:640})
 await page.screenshot({path:'output/baseline360.png'})
 await page.evaluate(()=>{
 const log=(...a)=>console.log(JSON.stringify(a))
 log(editor.node.dom.tr.outerHTML)
 log(document.querySelector('.jsoneditor-menu').outerHTML)
 log(Object.keys(editor))
 log(editor.node.childs[2].childs[1].dom.tr?.outerHTML)
 for (const key of ['expand','setSelection','getSelection','refresh','get','set'])log(key,editor[key].toString().slice(0,2000))
 editor.options.onSelectionChange=(s,e)=>log("select",s?.path,e?.path)
 editor.options.onEvent=(n,e)=>log("event",n.path,e.type)
 const path=['branches',1,'stops',1,'books',1,'copies']
 editor.expand({path,isExpand:true,withPath:true,recursive:false})
 editor.setSelection({path})
 log('selected',editor.getSelection())
 log('target',editor.node.childs[2].childs[1].childs[2].childs[1].childs[1].childs[1].childs[1].dom.tr?.outerHTML)
 log('path',editor.node.getPath.toString(),editor.node.findNodeByPath?.toString())
 })
 await page.waitForTimeout(300)
 await page.screenshot({path:'output/probe360.png'})
 await page.locator('.jsoneditor-field').filter({hasText:'copies'}).last().click({timeout:3000})
 await page.locator('.jsoneditor-value').filter({hasText:'08'}).last().click({timeout:3000})
 await page.waitForTimeout(200)
 }finally{await browser.close()}
})()
