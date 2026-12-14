const {add,run,fs}=require('./base.cjs')
add('layer',async({act,K,type,S,p,stat,fresh,fixture,target,shot,settle,dir,log,save})=>{
 let state=await fresh(fixture,'tile');await act('se-text#sidepanel_handle');await settle()
 const info=async()=>console.log(await p().evaluate(()=>[...document.querySelectorAll('#sidepanels *,[id*="layer"]')].filter(e=>e.getBoundingClientRect().width).map(e=>[e.localName,e.id,e.title,e.shadowRoot?.innerHTML.split('</style>').pop().slice(-500)])))
 await info();await shot('panel');await act('#tool_layerView');await settle();await info();await shot('layer')
})
run()
