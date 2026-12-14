const {run,A,B,U,N}=require('./harness.cjs')
const {glyph,edit}=require("./direct.cjs")
async function cancel(t){
let {open,p,act,cdp,read,check,mark,shape,key,download,events}=t
await open();await shape('jetty');await key('ArrowDown')
let a=await mark('current');await cdp.send('Page.enable');await cdp.send('Page.setInterceptFileChooserDialog',{enabled:true,cancel:true})
await act('#main_button');cdp.once('Page.fileChooserOpened',r=>t.out.chooser=r)
await act('#tool_open');await t.settle()
if(!events.some(e=>e[1]==='cancel')&&t.out.chooser?.backendNodeId)await cdp.send('DOM.setFileInputFiles',{files:[],backendNodeId:t.out.chooser.backendNodeId})
let b=await mark("cancel",true);check('native-cancel',events.slice(a.ev).some(e=>e[1]==='cancel'&&e[2]),true)
check("retained",[b.objects,b.history,b.name,b.size],[a.objects,a.history,a.name,a.size]);await cdp.send('Page.setInterceptFileChooserDialog',{enabled:false})
await download('retained')
}

run({cancel2:cancel})