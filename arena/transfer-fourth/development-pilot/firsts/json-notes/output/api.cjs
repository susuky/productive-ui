const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({args:['--disable-gpu']});
 try{
 const p=await browser.newPage(); await p.goto('file://'+process.cwd()+'/input/index.html')
 console.log(await p.evaluate(()=>{
 let f={}
 for (const s of ['expandPathToNode','expandTo','getValue','getName','_onChangeValue','_onChangeField','_getValueFromDom','_getFieldFromDom','isVisible','getNodePath','getLevel','getIndex','_onRemove'])f[s]=editor.node[s]?.toString();
 for (const s of ['_onAction','set','setMode','refresh','_updateTreePath','scrollTo','_onEvent'])f[s]=editor[s]?.toString().slice(0,1800)
 return [Object.keys(editor),f,document.querySelector('.jsoneditor-outer').outerHTML.slice(0,1000),document.querySelector('.jsoneditor-navigation-bar').outerHTML.slice(0,500)]
 }))
 await p.locator('button.jsoneditor-expand-all').first().click()
 await p.locator('.jsoneditor-field',{hasText:'copies'}).first().click()
 console.log(await p.evaluate(()=>[Object.keys(document.activeElement.closest('.jsoneditor-values').closest('tr').node.dom),editor.getSelection(),document.querySelector('.jsoneditor-navigation-bar').outerHTML.slice(0,600)]))
 await p.locator('.jsoneditor-number').first().fill('27'); console.log(await p.evaluate(()=>editor.get().branches[0].stops[0].books[0]))
 await p.locator('.jsoneditor-undo').click({timeout:2000}); console.log(await p.evaluate(()=>editor.get().branches[0].stops[0].books[0]))
 await p.evaluate(()=>editor.setMode('code')); console.log(await p.evaluate(()=>[editor.get.toString(),document.querySelector('.jsoneditor-menu').outerHTML,Object.keys(editor)]))
 }finally{await browser.close()}
})()
