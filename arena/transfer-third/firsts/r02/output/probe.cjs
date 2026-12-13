const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--disable-gpu']});try{
const page=await b.newPage(); await page.goto('file://'+process.cwd()+'/site/index.html'); page.on('console',m=>console.log(m.text()));
console.log(await page.evaluate(()=>{
editor.options.onSelectionChange=(s,e)=>console.log('sel',JSON.stringify(s));
editor.options.onEvent=(n,e)=>{if(['focus','click','keyup'].includes(e.type))console.log('ev',JSON.stringify(n),e.type)};
editor.expandAll();
return [document.querySelector('.jsoneditor-menu').outerHTML,document.querySelector('.jsoneditor-navigation-bar')?.outerHTML,document.querySelector('.jsoneditor-field').closest('tr').outerHTML,editor.setSelection.toString(),editor.expand.toString(),editor.node.findNode?.toString(),editor.get.toString(),editor.node.childs[0].dom?.tr.outerHTML]}));
await page.getByText('copies',{exact:true}).first().click();
await page.evaluate(()=>{editor.collapseAll();editor.setSelection(['branches',1,'stops',1,'books',1,'copies'])});await page.waitForTimeout(300);
console.log(await page.evaluate(()=>[document.querySelectorAll('.jsoneditor-field').length,JSON.stringify(editor.getSelection()),document.activeElement.outerHTML.slice(0,350)]));
}finally{await b.close()}})()
