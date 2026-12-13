const {suite,by}=require('./h3.cjs')
const tests={}
for (const [name,id,point,delta] of [['listNudge','dock',[16,137],[1,0]],['listDrag','dock',[16,137],[11,7]],['spanNudge','tide',[24,99],[1,0]],['dyNudge','bell',[18,160],[1,0]]]){
 tests[name]=async d=>{
 d.p.on('pageerror',e=>d.notes.push(['stack',e.stack]))
 await d.choose('Cove.svg');await d.tap('#tool_select');await d.at(...point);let a=await d.state('selected')
 d.ok('selected',a.selection[0]===id,a.selection)
 if(delta[0]===1)await d.key('ArrowRight');else await d.draw(point,[point[0]+delta[0],point[1]+delta[1]])
 await d.settle();const m=await d.state('move');const u=await d.undo('actual-undo'),r=await d.redo('actual-redo')
 d.ok('movement logged',m.undo===a.undo+1,[a.undo,m.undo,m.next]);d.ok('document survives undo',!!by(u,id)&&u.file===a.file,[u.file,u.size,u.layers])
 d.ok('redo movement',!!by(r,id)&&JSON.stringify(by(r,id).screen)===JSON.stringify(by(m,id).screen),[by(r,id)?.screen,by(m,id)?.screen])
 await d.save('redone',true)
 }}
for(let key of ['Open','New']){
 tests['ime'+key]=async d=>{await d.choose('Cove.svg');await d.tap('#tool_text');if(key==='New'){await d.at(117,98);await d.type('Buoy')}else await d.tap('#svgcontent #ferry')
 await d.key('End');await d.ime('ㄓ');await d.ime('ㄓㄡ');await d.insert('舟');let a=await d.state('commit')
 let id=a.selection[0];await d.key('Control+z');let u=await d.state('CtrlZ');await d.key('Control+y');let r=await d.state('CtrlY')
 d.ok('undo composition',by(u,id)?.text===by(a,id)?.text.slice(0,-1),[u.cursor,by(u,id)?.text,u.undo]);d.ok('redo composition',by(a,id)?.text===by(r,id)?.text,[r.cursor,by(r,id)?.text,r.undo])
 await d.key('Control+z');await d.tap('#tool_select');await d.state('after-keyboard-undo');await d.save('after-keyboard-undo',true)
 }}
suite('confirm',tests)
