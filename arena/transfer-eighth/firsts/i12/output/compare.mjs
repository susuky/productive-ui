import {run,shot,dims} from './harness.mjs';
await run(async open=>{
 const p=await open(dims[2],'#fixtures/workshop.sqlite');
 await p.locator('#editor').fill("select name, email\nfrom people\norder by person_id;");
 await p.locator('#execute').tap();
 await p.addStyleTag({content:`
 .header {padding:8px;flex-wrap:nowrap}.header h1 {font-size:14px}.header h1 span {display:none}
 .head,.menu {color:#0963b9;font-weight:bold;font-size:14px}
 .strip{display:flex;align-items:center;padding:10px;gap:16px;background:white;border-block:1px solid #ced9e5;}
 .sqlime-editor{padding:12px;font-size:15px;line-height:1.4}
 .sqlime-commandbar {background:#fff;padding:5px 8px;border-bottom:1px solid #ced9e5}
 .sqlime-commandbar button{color:#0762b4;border:none;font-size:15px;height:36px}
 .sqlime-commandbar button:first-child{background:#0768c4;border-radius:5px}
 .sqlime-status {font-size:13px;margin:0;padding:4px 0 8px}
 .sqlime-result-section{padding-inline:10px}.sqlime-result table{font-size:13px}.sqlime-result table th {background:#e7edf3}.sqlime-result table :is(th,td){padding:6px 8px;white-space:nowrap}
 `});
 await p.evaluate(()=>{
 document.querySelector('h1').childNodes.forEach(x=>{if(x.nodeType===3)x.nodeValue=''});
 document.querySelector('.header').insertAdjacentHTML('beforeend','<span class="head">Workspace ▾</span>');
 document.querySelector('#editor').insertAdjacentHTML('beforebegin','<div class="strip"><b style="flex:auto">People ▾</b><span class="menu">Save as</span><b>•••</b></div>')
 });
 await shot(p,"a");
 await p.evaluate(()=>{
 document.querySelector('.strip').innerHTML='<div class="menu">☰ 2</div><b style="flex:auto">People ✎</b><span class="menu">＋ New</span><b>•••</b>';
 document.querySelector('.sqlime-result table').style.cssText='font-size:14px;width:100%;border:0';
 document.querySelectorAll('th,td').forEach(e=>{e.style.whiteSpace='normal';e.style.borderBottom='1px solid #dae0e7';e.style.padding='8px 6px'});
 });
 await shot(p,"b");
},'input/product')
