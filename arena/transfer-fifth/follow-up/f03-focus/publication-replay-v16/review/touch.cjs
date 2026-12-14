const {suite,screen,A}=require('./lib.cjs');
suite((b,s)=>screen(b,s,async u=>{
 const {p,pick,box,key,act,shot,snap,open,tap,drag,emit}=u;
 await open(A,'plate');let q=await box('#rock');
 await tap(q.x+8,q.y+8);await tap(q.x+8,q.y+8);await p.keyboard.type('Hp4k');await snap('rapid2');await shot('rapid2');
 await key('Escape');await act('#tool_text');await tap(q.x+8,q.y+8);await p.keyboard.type('Xj6z');await snap('tool');await shot('tool');
 await key('Escape');await pick('plate');await act('#palette-toggle');await act('#palette-new');await p.locator('#palette-name').fill('East');await p.locator('[aria-label="Hex color 1"]').fill('#5c92de');await act('#palette-save');await act('#palette-edit');await act('#palette-delete');await snap('delete');await shot('delete');
 emit('del',{html:await p.locator('#palette-dialog').evaluate(x=>x.outerHTML.slice(0,600)),others:await p.evaluate(()=>[...document.querySelectorAll('dialog[open] button')].map(e=>[e.id,e.innerText]))});
},'touch'))
