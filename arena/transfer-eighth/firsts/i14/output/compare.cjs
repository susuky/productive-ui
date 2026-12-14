const sample=require('../input/sample.json');
require('./rig.cjs')(async ({screen,assert})=>{
for(const variation of ['roll','bins']){
 const p=await screen(320);
 await p.setContent(`<!DOCTYPE html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1">
 <style>
 *{box-sizing:border-box}body{margin:0;background:#f6f7f3;font:15px/1.3 Arial;color:#123a32}
 body,main {display:flex;flex-direction:column;height:100dvh}header,footer,aside{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 12px}
 header{background:#113e36;color:white;font-size:18px}button,input{font:inherit;color:inherit;background:white;border:none;padding:8px;min-height:44px;border-radius:6px;font-weight:bold}
 header button{color:#cfeadd;background:none;font-size:15px}code{font:700 14px monospace;background:#ffecaf;color:#3d340a;display:inline-block;padding:2px 4px;border-radius:3px}
 aside{background:#dfebe5}aside code{background:none;color:inherit}section{display:grid;overflow:auto;flex:1;gap:1px;grid-auto-rows:min-content}
 section button{text-align:left;border-radius:0;display:flex;align-items:center;gap:10px;justify-content:space-between;min-height:56px}
 section span{flex:1}section b{font-size:19px;color:#086751}button.selected{background:#d1efdc}button:disabled{color:#565855;background:#eaece9}
 .bins section{grid-template-columns:1fr 1fr;gap:6px;padding-inline:8px}.bins section button{display:grid;grid-template-columns:1fr auto;gap:5px;border-radius:5px;padding:10px;align-items:center;min-height:80px}
 .bins button span{grid-row:2;grid-column:1/3}.bins code{justify-self:start}
 input{margin:10px;border:1px solid #607c73;font-weight:normal}
 footer{background:white;border-top:1px solid #becbc4}footer button{background:#066453;color:white;padding-inline:12px}
 small{display:block;margin-bottom:3px;font-weight:bold}
 </style><body class="${variation}"><header><strong>Choose tools</strong><button>Cancel</button></header><aside><strong>Jamie Park <code>M-007</code></strong><u>Change</u></aside><input placeholder="Tool or asset ID" value="drill"><section></section><footer><div><small>2 tools</small><span></span></div><button>Review →</button></footer></body></html>`);
 await p.evaluate(d=>{
 const selected=new Set(['T-002','T-003']);
 const update=()=>{
 document.querySelector('footer small').textContent=selected.size+' tools';
 document.querySelector('footer span').innerHTML=Array.from(selected,id=>'<code>'+id+'</code>').join(' ');
 for(let b of document.querySelectorAll('section button')){b.classList.toggle('selected',selected.has(b.id));b.querySelector('b').textContent=b.disabled?'Out':selected.has(b.id)?'✓':'+'}
 };
 for(let a of d.assets.filter(x=>x.name.includes('drill'))){
 const b=document.createElement('button');b.id=a.id;b.disabled=d.loans.some(l=>l.items.some(i=>i.assetId===a.id&&!i.returnedOn));
 b.innerHTML='<code>'+a.id+'</code><span>'+a.name+'</span><b></b>';
 b.onclick=()=>{if(!selected.delete(a.id))selected.add(a.id);update()};
 document.querySelector('section').append(b);
 }update();
 },sample);
 await p.shot(variation+'-before');await p.locator('#T-002').tap();await p.locator('#T-004').tap();await p.waitForTimeout(260);await p.shot(variation+'-after');
 assert.equal(await p.locator('footer span').textContent(),'T-003 T-004');
 await p.context().close();
}
})
