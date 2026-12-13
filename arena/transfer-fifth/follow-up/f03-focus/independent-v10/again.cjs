const {suite,by}=require('./h3.cjs')
let tests={}
for(let id of ['tide','bell'])tests[id]=async d=>{
 await d.choose('layout2-'+id+'-'+d.w+'/translated.svg')
 let a=await d.state('baseline')
 await d.tap('#tool_text');await d.tap('#svgcontent #'+id+' tspan:nth-of-type(1)');let b=await d.state('focused')
 await d.key('ArrowRight');let c=await d.state('arrow')
 await d.key('Home');let h=await d.state('home')
 await d.type('K');let z=await d.state('typed')
 let back=z,i=0;while(back.undo>a.undo&&i<5){back=await d.undo('undo-'+(++i))}
 d.ok('exact restored layout',JSON.stringify(by(a,id).pts)===JSON.stringify(by(back,id).pts),[i,a.undo,b.undo,c.undo,h.undo,z.undo])
 await d.save('restored',true)
 await d.fresh();await d.choose('layout2-'+id+'-'+d.w+'/translated.svg');await d.tap('#tool_text');await d.tap('#svgcontent #'+id+' tspan:nth-of-type(1)');await d.key('End');await d.tap('#tool_select');let n=await d.state('no-change')
 d.ok('no-op preserved',n.undo===a.undo&&JSON.stringify(by(a,id).pts)===JSON.stringify(by(n,id).pts),[n.undo,by(n,id).text])
 await d.save('no-change',true)
}
tests.newText=async d=>{
 await d.choose('Cove.svg');await d.tap('#tool_text');await d.at(107,90);await d.type('Spin');await d.key('Home');await d.key('ArrowRight');await d.ime('ㄏ');await d.ime('ㄏㄞˇ');await d.insert('海');let a=await d.state('inserted')
 await d.key('Control+z');let u=await d.state('ctrl-z');await d.key('Control+y');let r=await d.state('ctrl-y')
 d.notes.push(['keyboard text undo/redo',a.cursor,u.cursor,r.cursor])
}
suite('again',tests)
