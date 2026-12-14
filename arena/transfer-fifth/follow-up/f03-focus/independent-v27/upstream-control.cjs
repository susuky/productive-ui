const {launch,screens,session,A}=require('./harness.cjs')
const upstream='/home/nvidia/ping/productive-ui/arena/transfer-fifth/inputs/svg-palettes/app/dist/editor'
async function inspect(t){
let {open,act,mark,shape,field,key,undo,redo,read,loc,check}=t
await open();await shape("jetty");let a=await mark("selected");await key("ArrowRight");let b=await mark("nudge")
await undo();let u=await mark("toolbar-undo");await redo();let r=await mark("toolbar-redo")
if(!r.selected.includes("jetty"))await shape("jetty")
await field("rect_width","37.75","ArrowUp");await mark("fraction")
await field("rect_width","0.75","ArrowDown");await mark("boundary")
await field("rect_width","12.35mm","Enter");await mark("unit",true)
}
async function early(t){
let {open,act,key,loc,p,mark}=t
await open()
await act('#main_button');await key("Escape")
await act('#main_button')
try{await loc("#tool_save").waitFor({state:'visible',timeout:1250});await mark("ready")}catch{await mark("not-open",true)}
}
;(async()=>{let b=await launch();try{for(let [label,f] of [['origin',inspect],['originEarly',early]])await Promise.all(screens.map(s=>session(b,s,label,f,upstream)))}finally{await b.close()}})()