const {suite,screen,A}=require('./lib.cjs');
suite((b,s)=>screen(b,s,async({p,act,key,open,pick,draft,snap,field,undo,redo,shot,save,emit,settle,mobile,box,tap,cdp})=>{
 await open(A,'plate');await pick('plate');await snap('select');
 await field('rect_width','1.23cm','ArrowUp');await snap('step');await undo();await snap('u');await redo();await snap('r');
 await pick('plate');await act('#rect_width #downButton');await snap('btn');await shot('width');await save();await snap('sv');await pick('rock');await snap('selecttext');const q=await box('#rock');
 if(mobile){await tap(q.x+7,q.y+10);await tap(q.x+7,q.y+10)}else await p.locator('#rock').dblclick();
 await p.keyboard.type('87ghi');await snap('doublefast');await shot('text');await key('Escape');await act('#tool_text');const a=await box('#svgcontent');await tap(a.x+135,a.y+117);await p.keyboard.type('Oct7Rz');await snap('newText');await shot('new');await key('Escape');
 await act('#palette-toggle');await act('#palette-new');await p.locator('#palette-name').fill('Berry');await p.locator('[aria-label="Hex color 1"]').fill('#1e7c59');await act('#palette-save');await snap('palette');await shot('palette');emit('panel',{html:await p.locator('#palette-dock').evaluate(x=>x.outerHTML)});await act('#palette-edit');emit('edit',{html:await p.locator('#palette-dialog').evaluate(x=>x.outerHTML)})
},'probe'))
