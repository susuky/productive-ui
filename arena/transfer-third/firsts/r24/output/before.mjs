import {run} from './runtime.mjs'
import fs from 'node:fs/promises'
await run('input',async (browser,url)=>{
 const p=await browser.newPage({viewport:{width:1100,height:710}})
 p.setDefaultTimeout(3000)
 await p.goto(url)
 console.log(await p.evaluate(()=>{
   let result={menu:document.querySelector('.jsoneditor-menu').outerHTML,tree:document.querySelector('.jsoneditor-field')?.closest('tr')?.parentNode?.closest('tr')?.outerHTML,
   options:Object.keys(editor.options),select:editor.setSelection.toString(),expand:editor.expand.toString(),getter:editor.get.toString(),events:[],props:Object.keys(editor)}
   window.track=[]
   editor.options.onEvent=(n,e)=>track.push([e.type, n.path])
   editor.options.onSelectionChange=(s,e)=>track.push(['selection',s?.path,e?.path])
   return result
 }))
 await p.locator('.jsoneditor-expand-all').click()
 const copies=p.locator('.jsoneditor-number').first()
 await copies.click()
 await p.keyboard.press('Control+a');await p.keyboard.type('9')
 await p.locator('#filename').click()
 await p.waitForTimeout(250)
 console.log(await p.evaluate(()=>[track,editor.getSelection(),editor.get().branches[0].stops[0].books[0],editor.node.childs[2].getPath()]))
 await p.locator('.jsoneditor-undo').click()
 await p.locator('.jsoneditor-redo').click()
 await p.locator('.jsoneditor-search input').fill('海邊的信')
 await p.waitForTimeout(400)
 await p.screenshot({path:'output/upstream.png'})
 const dl=p.waitForEvent('download');await p.locator('#download').click();const f=await dl;await f.saveAs('output/upstream.json')
 console.log('download',JSON.parse(await fs.readFile('output/upstream.json')).branches[0].stops[0].books[0])
 await p.evaluate(()=>{editor.collapseAll();const path=['branches',1,'stops',1,'books',1,'copies'];editor.expand({path:path.slice(0,-1),isExpand:true,withPath:true});editor.setSelection({path})})
 await p.waitForTimeout(150)
 console.log(await p.evaluate(()=>[editor.getSelection(),[...document.querySelectorAll('.jsoneditor-number')].map(n=>[n.textContent,n.closest('tr').parentNode.closest('tr').className,n.getBoundingClientRect().top]),editor.node.childs[2].dom.tr.node?.getPath(),editor.node.childs[2].dom.tr.outerHTML]))
 await p.setViewportSize({width:320,height:568});await p.screenshot({path:'output/upstream-small.png'})
 await p.evaluate(()=>editor.setMode('code'));console.log(await p.evaluate(()=>[document.querySelector('.jsoneditor-menu').outerHTML,document.querySelector('.ace_content').innerText.slice(0,50)]))
})
