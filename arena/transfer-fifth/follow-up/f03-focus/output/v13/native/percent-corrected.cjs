const {suite,by}=require('./h3.cjs');
const tests={};
const cases=[['px','rect_width','width','38px',38],['inch','rect_height','height','0.375in',36],['millimetre','selected_x','x','21mm',21*96/25.4],['centimetre','selected_y','y','0.8cm',0.8*96/2.54],['point','rect_width','width','18pt',24],['pica','rect_height','height','2.5pc',40],['percent','rect_width','width','12.5%',31.25]];
for(const [name,field,attr,value,expected] of cases)tests[name]=async d=>{
 await d.choose('Brim.svg','brick');await d.tap('#tool_select');await d.tap('#svgcontent #brick');
 const a=await d.state('before');await d.prop(field,value,name==='millimetre'?'Tab':'Enter');const m=await d.state('applied');
 d.ok('Unit conversion in drawing',Math.abs(Number(by(m,'brick').attr[attr])-expected)<.02,[by(m,'brick').attr[attr],expected]);
 d.ok('One input one history command',m.undo===a.undo+1,[a.undo,m.undo]);await d.save('applied',true);
 const u=await d.undo('undo');d.ok('One Undo restores original value',by(u,'brick').attr[attr]===by(a,'brick').attr[attr]);await d.save('undone',true);
 const r=await d.redo('redo');d.ok('Redo restores converted value',Math.abs(Number(by(r,'brick').attr[attr])-expected)<.02);
 const file=await d.save('redone',true);await d.fresh();await d.choose(file,'brick');const received=await d.state('received');d.ok('Native file retains converted value',Math.abs(Number(by(received,'brick').attr[attr])-expected)<.02);
};
tests['draft-arrow']=async d=>{
 await d.choose('Brim.svg','brick');await d.tap('#tool_select');await d.tap('#svgcontent #brick');const a=await d.state('before');
 await d.prop('rect_width','0.25in','ArrowUp');const m=await d.state('stepped');
 d.ok('Arrow steps converted draft once',Number(by(m,'brick').attr.width)===25,[by(m,'brick').attr.width,25]);d.ok('Unit draft and arrow are one command',m.undo===a.undo+1,[a.undo,m.undo]);
 const u=await d.undo('undo');d.ok('Undo restores original width',by(u,'brick').attr.width===by(a,'brick').attr.width);await d.save('draft-arrow',true);
};
suite('percent-corrected',{percent:tests.percent});
