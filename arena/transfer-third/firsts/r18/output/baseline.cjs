require('./run.cjs')(async open=>{
  const page = await open()
  await page.screenshot({path:'output/baseline.png'})
  const mob=await open(360,640,true)
  await mob.screenshot({path:'output/baseline-mobile.png'})
  console.log(await page.evaluate(()=>{editor.expandAll();const row=[...document.querySelectorAll('.jsoneditor-field')].find(c=>c.textContent==='copies').closest('tr')
  return {row:row.parentNode.closest('tr').outerHTML,menu:document.querySelector('.jsoneditor-menu').outerHTML,scroll:document.querySelector('.jsoneditor-tree').outerHTML.slice(0,160),nodekeys:Object.keys(row.parentNode.closest('tr')),json:editor.get().branches[1].stops[1].books[0],exp:editor.expand.toString(), sel:editor.setSelection.toString()}
  }))
},'input')
