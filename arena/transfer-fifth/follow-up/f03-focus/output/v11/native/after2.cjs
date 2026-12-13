process.on('unhandledRejection',e=>console.log(e.message))
const {suite,by}=require('./h3.cjs')
const tests={
 async nested(d){
 await d.choose('Jetty.svg');await d.tap('#tool_select');await d.at(16,137);let a=await d.state('original')
 for(let [id,n] of [['selected_x','32'],['selected_y','153']]){await d.tap('#'+id+' input');await d.key('Control+a');await d.insert(n);await d.key('Enter')}
 let m=await d.state('moved');let p=by(m,'dock').pts;d.ok('child coordinate list',JSON.stringify(p)===JSON.stringify([[32,153],[55,155],[74,151],[101,154]]),p)
 await d.undo('back-y');let u=await d.undo('back-x')
 d.ok('undo child list',JSON.stringify(by(u,'dock').pts)===JSON.stringify(by(a,'dock').pts),by(u,'dock').pts)
 await d.redo('redo-x');let r=await d.redo('redo-y');d.ok('redo child list',JSON.stringify(by(r,'dock').pts)===JSON.stringify(p),by(r,'dock').pts)
 let f=await d.save('child',true);await d.fresh();await d.choose(f,'dock');let again=await d.state('child-open');d.ok('reopen child list',JSON.stringify(by(again,'dock').pts)===JSON.stringify(p),by(again,'dock').pts)
 },
 async immediate(d){
 await d.choose('Cove.svg');await d.tap('#tool_text');await d.at(118,114);await d.type('Drift');let a=await d.state('fast');let id=a.selection[0]
 await d.p.waitForTimeout(460);let after=await d.state('later')
 let u=await d.undo('undo');let r=await d.redo('redo')
 d.ok('rapid history',by(a,id)?.text==='Drift'&&by(after,id)?.text==='Drift'&&by(u,id)?.text==='Drif'&&by(r,id)?.text==='Drift',[a.undo,after.undo,by(u,id)?.text,by(r,id)?.text])
 },
 async direct(d){
 for(let [file,id] of [['Cove.svg','drum'],['Grove.svg','box']]){
 await d.choose(file,id);await d.inspect('opened-'+id);await d.save('direct-'+id,false);await d.state('saved-'+id);d.ok('direct '+file,d.downloads.at(-1).suggested===file,d.downloads.at(-1).suggested)
 }
 },
 async nestedKeyboard(d){
 await d.choose('Jetty.svg');await d.tap('#tool_select');await d.at(16,137);let orig=await d.state('picked');await d.key('ArrowRight');let m=await d.state('advanced');let u=await d.undo('undo')
 d.ok('nudge child list',by(m,'dock')?.screen[0]===by(orig,'dock')?.screen[0]+1&&by(u,'dock')?.screen[0]===by(orig,'dock')?.screen[0],u.file)
 },
 async quickIMEUndo(d){
 await d.choose('Cove.svg');await d.tap('#tool_text');await d.tap('#svgcontent #ferry');await d.key('End');await d.ime('ㄈ');await d.ime('ㄈㄥ');await d.insert('風')
 let a=await d.state('committed');await d.tap('#tool_select');await d.key('Control+z');let b=await d.state('canvas-ctrl-z');await d.key('Control+y');let r=await d.state('canvas-ctrl-y')
 d.ok('keyboard outside text',by(b,'ferry')?.text==='Bay 7'&&by(r,'ferry')?.text==='Bay 7風',[by(a,'ferry')?.text,by(b,'ferry')?.text,by(r,'ferry')?.text])
 }
}
suite('after2',{direct:tests.direct,nestedKeyboard:tests.nestedKeyboard,quickIMEUndo:tests.quickIMEUndo})
