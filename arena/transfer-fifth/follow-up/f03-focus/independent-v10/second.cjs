const {probe,map,image,put,peek}=require('./base.cjs')
probe(async({p,w,open,act,settle})=>{
const save=async n=>{await image(p,w+n);put(w+n+'.txt',await map(p));put(w+n+'.json',await peek(p))}
await open('Cove.svg','drum');await act('#svgcontent #drum'); await settle();await save('rect')
if(w===320)put('shadow.json',await p.evaluate(()=>Object.fromEntries(['elem_id','angle','rect_width','tool_undo','sidepanel_handle','tools_rect','main_button'].map(k=>[k,document.getElementById(k)?.shadowRoot?.innerHTML.slice(-1200)]))))
await act('#svgcontent #ferry');await settle();await save('txt');await act('#svgcontent #ferry');await settle();await save('txt2'); await p.keyboard.type('Fast');await save('fast');await act('#palette-toggle');await save('pal')
})
