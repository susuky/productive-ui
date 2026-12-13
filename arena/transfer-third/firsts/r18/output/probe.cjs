require('./run.cjs')(async open=>{
  const p=await open()
  p.on('console', e=>console.log(e.text()))
  console.log(await p.evaluate(()=>{
    const selected=['branches',0,'stops',0,'books',0,'copies']
    const node=editor.node.findNodeByPath(selected)
    const data={nodekeys:Object.keys(node), path:node.getPath(),expand:node.expandTo.toString(),sel:editor.select.toString(),proto:Object.keys(Object.getPrototypeOf(node)),get:editor.get.toString()}
    editor.options.onEvent = (node,e)=>{if(!/mouse|pointer/.test(e.type))console.log(e.type,JSON.stringify(node.path))}
    editor.options.onSelectionChange = (s,e)=>console.log('sel',JSON.stringify(s?.path),JSON.stringify(e?.path))
    editor.expand({path:selected, isExpand:true, withPath:true,recursive:false})
    data.expanded=node.dom.tr.outerHTML.slice(0,120)
    data.rows=document.querySelectorAll('.jsoneditor-values').length
    data.nav=document.querySelector('.jsoneditor-navigation-bar').outerHTML
    return data
  }))
  const c=p.locator('.jsoneditor-field').filter({hasText:'copies'}).first()
  await c.click()
  await p.locator('.jsoneditor-number').first().click()
  await p.waitForTimeout(300)
  console.log(await p.evaluate(()=>({s:editor.getSelection(),n:document.querySelector('.jsoneditor-navigation-bar').outerHTML.slice(0,640),mode:editor.setMode.toString().slice(0,1200)})))
  await p.locator('.jsoneditor-collapse-all').click()
  await p.waitForTimeout(200)
  await p.evaluate(()=>{const path=['branches',1,'stops',1,'books',0,'copies']; editor.setSelection({path})})
  await p.waitForTimeout(200)
  console.log(await p.evaluate(()=>({s:editor.getSelection(),nav:document.querySelector('.jsoneditor-navigation-bar').innerText,rows:document.querySelectorAll('.jsoneditor-values').length,cr:document.querySelector('.jsoneditor-number')?.outerHTML})))
  await p.evaluate(()=>editor.setMode('code'))
  console.log(await p.evaluate(()=>({menu:document.querySelector('.jsoneditor-menu').outerHTML,ace:!!editor.aceEditor})))
},'input')
