const {run,util,screens}=require('./baseline/util.cjs')
const use=process.argv[2]||'post'
run(async e=>{
const {p,open,edit,drag,glyph,k,key,download,record,tx,say,errors}=util(e)
await open('../upstream.svg','sail');await edit('bay',0)
const events=[]
p.on('console',m=>{if(m.text().startsWith('trace:'))events.push(JSON.parse(m.text().slice(6)))})
await p.evaluate(()=>{for(const type of ['keydown','keyup','focusin','focusout','click','beforeinput','input'])window.addEventListener(type,ev=>{
const c=window.svgEditor.svgCanvas
console.debug('trace:'+JSON.stringify([Math.floor(ev.timeStamp),type,ev.target.id||ev.target.nodeName,ev.key,ev.ctrlKey,c.undoMgr.getUndoStackSize(),c.getCurrentMode(),c.getSelectedElements()[0]?.id]))
},true)})
await drag(await glyph('iris',0,.2),await glyph('iris',3,.8));await k.insertText('Mint');await k.type('!')
await tx('typed','tide')
await download('edit')
await key('Control+z');await key('Control+z')
const x=await tx('after','tide');record('events',{events,errors});say(x.text,events.slice(-16))
},{sizes:screens,name:'trace-'+use,base:use==='pre'?'../../../reviewed-v24/site':undefined})
