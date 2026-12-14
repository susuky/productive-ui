import {lab} from './lab.mjs'
await lab(async(root,make)=>{
const {p,c,go,snap}=await make(320,480);
await p.goto(root+'input/product/#fixtures/workshop.sqlite')
await p.locator('#result td').first().waitFor()
await p.locator('#editor').fill("SELECT name, email\nFROM people ORDER BY person_id;")
await go('#execute')
await p.addStyleTag({content:`
body{background:white;color:#1f2b38;}
.header{padding:6px 10px;border-bottom:1px solid #cad6e1}
.header h1{font-size:14px;display:flex;align-items:center;gap:8px}
.header span{display:none}
.header:after{content:'Files ▾';font-weight:bold;color:#065ab2;font-size:14px}
.q{display:flex;align-items:center;gap:10px;padding:0 8px;background:#f4f7fa;font-size:14px;color:#135d9d;height:44px;}
.q b{color:#1a2a36}
.q i{margin-left:auto;font-style:normal}
.q2 .q{padding:0;height:38px}
.q2 .q>*{padding:10px 8px}
.q2 b{background:white;border-top:2px solid #1372ce}
.sqlime-editor{color:#1a2f48;font-size:15px;padding:10px;line-height:1.5;}
.sqlime-commandbar{padding:0 8px 4px;border-bottom:1px solid #d4dfeb}
#execute{flex-grow:1;background:#095fb7}
#save,#show-tables{border:0;color:#095fb7}
.sqlime-result-section{padding:0 10px;}
.sqlime-result table{border:0;font-size:13px}
.sqlime-result table td{white-space:nowrap;padding:6px}
.sqlime-result thead{background:#eaf1f7}
.sqlime-status{font-size:13px;color:#475568;}
.q2 table td{display:block}
.q2 table td:first-child{padding-bottom:0;font-weight:bold}
.q2 table td+td{padding-top:2px;border-bottom:1px solid #ccd;color:#465671}
.q2 thead{display:none}
`})
await p.evaluate(()=>{document.querySelector('.header').insertAdjacentHTML('afterend','<div class="q">☰ <b>People by ID</b> ▾ <i>+ New</i> Edit ⋮</div>')})
await snap('option-a')
await p.evaluate(()=>{document.body.className='q2';document.querySelector('.q').innerHTML='<b>People by ID</b><span>People by fee</span><i>+ New</i>'})
await snap('option-b');await c.close()
})
