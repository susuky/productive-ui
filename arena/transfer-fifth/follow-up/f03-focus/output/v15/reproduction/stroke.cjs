const {add,run,close}=require('./base.cjs');
for(const grouped of [false,true])add(grouped?'strokeGroup':'strokeText',async({same,check,stat,fresh,save,hist,target,act,sel,settle,K,shot})=>{
 const original=await fresh('Stroke.svg','hard');await target('hard');await act('#palette-toggle');
 if(grouped){await act('#palette-multi');await target('shell');}
 same('selected roots',await sel(),grouped?['brace','poem']:['poem']);
 const before=await stat('before stroke'),ids=grouped?['shell','nacre','hard','soft']:['hard','soft'];
 await act('#palette-swatches [data-color="#007FFF"]',{modifiers:['Shift']});await settle();const after=await stat('stroke');
 for(const id of ids)same('visible stroke '+id,after.shape[id].stroke,'rgb(0, 127, 255)');
 for(const id of ['shell','nacre','hard','soft'])same('fill remains '+id,after.shape[id].fill,before.shape[id].fill);
 same('single transaction',after.hist[0],before.hist[0]+1);same('text layout stays',after.shape.poem.glyphs,before.shape.poem.glyphs);
 const f=await save('stroke');await shot('stroke');
 const undo=await hist();for(const id of ids)same('Undo original stroke '+id,undo.shape[id].stroke,before.shape[id].stroke);
 const redo=await hist(true);for(const id of ids)same('Redo stroke '+id,redo.shape[id].stroke,after.shape[id].stroke);
 await save('redone');const received=await fresh(f,'hard');for(const id of ids)same('received stroke '+id,received.shape[id].stroke,after.shape[id].stroke);
 same('received text layout',received.shape.poem.glyphs,after.shape.poem.glyphs);
 await target('hard');await K('ArrowRight');const moved=await stat('continued');
 for(let i=0;i<received.shape.poem.glyphs.length;i++)check('continued glyph '+i,close(moved.shape.poem.glyphs[i][0],received.shape.poem.glyphs[i][0]+1),moved.shape.poem.glyphs[i],received.shape.poem.glyphs[i]);
 await save('continued');
});
run();
