suite(async()=>{
for(let mode of ['tap','tool','secondTool']){
 await check(mode,async()=>{
 await boot(W);await open();await events()
 if(mode==='secondTool')await shape('swell')
 if(mode!=='tap')await act('#tool_text')
 for(let n=1;n<=3;n++){await shape('swell');let a=await snap(mode+'-'+n,true);out(mode,n,a.focus,a.selected,a.text);if(a.focus[0]==='text')break}
 await type('G');await snap(mode+'-input')
 })
}
})
