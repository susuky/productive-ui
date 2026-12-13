const {suite,by}=require('./h3.cjs');
suite('keyboard-return',{history:async d=>{
 await d.choose('Brim.svg','brick');await d.tap('#tool_select');await d.tap('#svgcontent #brick');const initial=await d.state('before');await d.prop('rect_width','46');
 async function tabTo(id){let count=0;while(await d.p.evaluate(()=>document.activeElement.id)!==id&&count++<100)await d.key('Tab');d.ok('Tab reaches '+id,await d.p.evaluate(()=>document.activeElement.id)===id,{count});}
 await tabTo('tool_undo');await d.key('Enter');await d.settle();let u=await d.state('keyboard-undo');
 d.ok('Enter Undo restores width',by(u,'brick').attr.width===by(initial,'brick').attr.width);d.ok('Keyboard retains tool focus',u.focus==='tool_undo',u.focus);
 await tabTo('tool_redo');await d.key('Space');await d.settle();let r=await d.state('keyboard-redo');d.ok('Space Redo restores width',by(r,'brick').attr.width==='46');d.ok('Redo retains tool focus',r.focus==='tool_redo',r.focus);
 await d.key('Escape');let returned=await d.state('escaped');d.ok('Escape releases toolbar focus',returned.focus!=='tool_undo'&&returned.focus!=='tool_redo',returned.focus);
 await d.tap('#tool_select');await d.tap('#svgcontent #brick');await d.key('ArrowRight');let moved=await d.state('moved');d.ok('Canvas arrow input remains active',Number(by(moved,'brick').attr.x)===Number(by(initial,'brick').attr.x)+1);
 await d.save('keyboard-return',true);
}});
