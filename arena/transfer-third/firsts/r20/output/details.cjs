require('./browser.cjs')(async(create,root)=>{
 const page=await create(320,568,true);await page.goto(root+'input/')
 console.log(await page.evaluate(()=>{
 const path=['branches',1,'stops',1,'books',1,'copies']
 editor.expand({path,isExpand:true,withPath:true,recursive:false})
 let n=path.reduce((n,k)=>typeof k==='number'?n.childs[k]:n.childs.find(c=>c.field===k),editor.node)
 const r=n.dom.tr
 const result=[r?.outerHTML,Object.keys(n.dom),r&&Object.keys(r),n.getPath.toString(),editor.setSelection.toString(),editor.expand.toString(),editor.get.toString(),editor.scrollTo.toString(),editor._updateTreePath.toString(),editor.node.childs[2].dom.tr.outerHTML,editor.content.outerHTML.slice(0,850),editor.frame.outerHTML.split('jsoneditor-menu')[1]?.slice(-600)]
 window.ev=[]
 editor.options.onEvent=(node,e)=>{if(!['mousemove','mouseover','mouseout'].includes(e.type))ev.push([node.path,e.type,e.target.className])}
 return result
 }))
 const target=page.locator('.jsoneditor-field').filter({hasText:'copies'}).last()
 await target.tap()
 await target.locator('xpath=ancestor::tr[1]').locator('.jsoneditor-value').tap()
 console.log(await page.evaluate(()=>ev))
 console.log(await page.evaluate(()=>{editor.setMode('code');return editor.frame.outerHTML.slice(0,1200)}))
})
