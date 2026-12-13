const {run,screens,flow}=require('./basics.cjs')
async function ime(r,text){
 const c=await r.p.context().newCDPSession(r.p)
 const comp=async value=>{r.step('imeSetComposition',{value});await c.send('Input.imeSetComposition',{text:value,selectionStart:value.length,selectionEnd:value.length})}
 await comp(text.slice(0,1));await comp(text)
 await c.send('Input.insertText',{text});r.step('commit',{text});await c.detach()
}
async function write(r){
 await r.button('#tool_text')
 await r.point(97,66);await r.p.keyboard.type('Fog')
 r.step('typed immediately',{value:'Fog'})
 await r.report('fast')
 await ime(r,'山霧')
 await r.report('ime',true,true)
 await r.key('ArrowLeft');await r.key('n')
 await r.report('middle',true,true)
 await r.button('#tool_select')
 await r.button('#tool_text');await r.point(91,132)
 await r.report('existing')
 await r.key('Home');await r.key('ArrowRight');await r.key('ArrowRight')
 await ime(r,'木')
 await r.key('x');await r.report('edited',true,true)
 await r.button('#tool_select')
 return r.save()
}
async function again(r){
 await r.report('opened-again')
 await r.button('#tool_text');await r.point(96,66);await r.report('new-selected')
 await r.key('End');await r.key('z');await r.report('new-edited')
 await r.button('#tool_select')
 await r.button('#tool_text');await r.point(96,132);await r.key('End');await r.key('j')
 await r.report('old-edited',true,true)
 await r.button('#tool_select')
 return r.save('continued')
}
run(async()=>{for(const size of screens){
 const file=await flow(size,'words',write)
 if(file)await flow(size,'words-open',again,file,'word53')
}})
