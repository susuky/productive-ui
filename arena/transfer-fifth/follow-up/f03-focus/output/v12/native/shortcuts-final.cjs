const {suite,by}=require('./h3.cjs');
const tests={};
for(const mod of ['Control','Meta'])for(const kind of ['Open','New'])for(const redo of ['y','Shift+z']){
 tests[[mod,kind,redo.replace('+','')].join('-')]=async d=>{
  await d.choose('Cove.svg');await d.tap('#tool_text');if(kind==='New'){await d.at(117,98);await d.type('Buoy')}else await d.tap('#svgcontent #ferry');await d.key('End');
  const before=await d.state('before');const id=before.selection[0];
  await d.ime('ㄏ');await d.ime('ㄏㄞ');await d.insert('海');await d.ime('ㄈ');await d.ime('ㄈㄥ');await d.insert('風');
  const commit=await d.state('commit');const text=by(commit,id).text;
  await d.key(mod+'+z');let u=await d.state('undo-first');d.ok('Undo first committed character',by(u,id)?.text===text.slice(0,-1),[by(u,id)?.text,text]);
  await d.key(mod+'+'+redo);let r=await d.state('redo-first');d.ok('Redo after text focus closes',by(r,id)?.text===text,[by(r,id)?.text,text]);
  await d.key(mod+'+z');await d.key(mod+'+z');u=await d.state('undo-both');d.ok('Undo both committed characters',by(u,id)?.text===by(before,id).text,[by(u,id)?.text,by(before,id).text]);
  await d.key(mod+'+'+redo);await d.key(mod+'+'+redo);r=await d.state('redo-both');d.ok('Redo both committed characters',by(r,id)?.text===text,[by(r,id)?.text,text]);
  d.ok('Document and dimensions survive',r.file===before.file&&JSON.stringify(r.size)===JSON.stringify(before.size),[r.file,r.size]);await d.save('keyboard-result',true);
 };
}
for(const mod of ['Control','Meta'])tests['shape-'+mod]=async d=>{await d.choose('Cove.svg');await d.tap('#tool_select');await d.tap('#svgcontent #bar');const a=await d.state('shape-start');await d.key('ArrowRight');const b=await d.state('shape-moved');await d.key(mod+'+z');const u=await d.state('shape-undo');await d.key(mod+'+Shift+z');const r=await d.state('shape-redo');d.ok('Shape Undo',JSON.stringify(by(u,'bar').screen)===JSON.stringify(by(a,'bar').screen));d.ok('Shape Redo with Shift',JSON.stringify(by(r,'bar').screen)===JSON.stringify(by(b,'bar').screen));await d.save('shape-result',true)};
suite('shortcuts-final',tests);
