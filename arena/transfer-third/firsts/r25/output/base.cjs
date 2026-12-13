const {chromium}=require("playwright");
const {resolve}=require("path");
(async()=>{const browser=await chromium.launch({headless:true,args:["--disable-gpu"]})
try{const page=await browser.newPage({viewport:{width:1280,height:800}})
await page.goto('file://'+resolve('input/index.html'))
await page.screenshot({path:'output/baseline.png'})
await page.setViewportSize({width:350,height:680})
await page.screenshot({path:'output/baseline-mini.png'})
await page.evaluate(()=>editor.expandAll())
console.log(await page.evaluate(()=>({root:document.querySelector("tr").outerHTML.slice(0,1700), row:Array.from(document.querySelectorAll('.jsoneditor-field')).find(e=>e.textContent=='copies').closest('tr').outerHTML, menu:document.querySelector('.jsoneditor-menu').innerHTML,nav:document.querySelector('.jsoneditor-navigation-bar').innerHTML, methods:Object.keys(editor).filter(k=>/node|scroll|history|event|refresh|selection/i.test(k)), nodeKeys:Object.keys(editor.node),nodeProto:Object.keys(Object.getPrototypeOf(editor.node)), selection:editor.setSelection.toString(), expand:editor.expand.toString(),get:editor.get.toString(), child:editor.node.childs[2].childs[0].getPath()})))
}finally{await browser.close()}})()
