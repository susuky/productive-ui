const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu']});try{
const page=await b.newPage(); await page.goto('file://'+process.cwd()+'/site/index.html'); page.on('console',m=>console.log(m.text()));
console.log(await page.evaluate(()=>{
editor.expandAll()
const n=editor.node.findNodeByPath(['branches',1,'stops',1,'books',1,'copies']);
let methods=[n.expandTo,n.getPath,n.findNodeByPath,n.getNodeName,n.getValue,editor._getNodeInstancesByRange,editor.getSelection,editor.select].map(f=>f?.toString())
return [methods,Object.keys(n.dom),n.dom.tr.node?.field, n.dom.tr.closest("table").outerHTML.slice(0,300),document.querySelector('.jsoneditor-outer').className,document.querySelector('.jsoneditor-menu').getBoundingClientRect()]}))
await page.evaluate(()=>{editor.collapseAll();editor.node.findNodeByPath(['branches',1,'stops',1,'books',1,'copies']).expandTo()})
console.log(await page.evaluate(()=>[document.querySelectorAll('.jsoneditor-field').length,document.querySelectorAll('.jsoneditor-value').length,editor.node.childs[2].dom.tr.outerHTML]))
await page.evaluate(()=>editor.setMode("code"))
console.log(await page.evaluate(()=>[document.querySelector('.jsoneditor-menu').outerHTML,editor.get.toString()]))
}finally{await b.close()}})()