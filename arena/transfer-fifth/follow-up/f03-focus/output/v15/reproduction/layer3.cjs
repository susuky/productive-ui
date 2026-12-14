const {add,run}=require('./base.cjs')
add('layerfind',async({act,K,shot,S,p,settle,fresh,fixture,stat,type})=>{
 await fresh(fixture,'tile');await act('se-text#sidepanel_handle');p().on("dialog",async d=>{console.log(d.type(),d.message());await d.accept("Seafoam")});await act('#layer_new');await settle();console.log((await stat("new")).doc)
 const ui=async()=>console.log(await p().evaluate(()=>[document.activeElement.tagName,[...document.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().width>0&&(e.localName.includes('dialog')||e.localName.includes('prompt')||e.getAttribute('role')==='dialog')).map(e=>[e.outerHTML.slice(0,420),e.shadowRoot?.innerHTML.split('</style>').pop().slice(-500)])]))
 await ui();await S('[role="dialog"]:visible').first().waitFor({timeout:1200}).catch(()=>{});await ui();await shot('prompt')
 console.log(await S('input:visible').evaluateAll(es=>es.map(e=>[e.id,e.value,e.getRootNode().host?.outerHTML.slice(0,135)])))
})
run()
