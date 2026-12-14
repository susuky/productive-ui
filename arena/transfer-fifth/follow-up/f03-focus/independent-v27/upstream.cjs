const {launch,screens,editor,snapshot}=require('../replay-support/editor.cjs')
const fs=require("fs")
const O='/home/nvidia/ping/productive-ui/arena/transfer-fifth/inputs/svg-palettes/app/dist/editor';
(async()=>{let b=await launch();try {
for(let [name,site] of [['original',O],['current','../reviewed-v27/site']]){
let errors=[];let {page:p,act,settle,open,save}=await editor(b,site,screens[0],errors);p.setDefaultTimeout(2900)
let out={errors};try{
await open('inputs/Pine-Ridge.svg','jetty');await p.screenshot({path:name+'-input.png'});
out.download=await save('inputs/'+name+'.svg');console.log(name,out.download,fs.readFileSync('inputs/'+name+'.svg','utf8').slice(0,670))
await act('#svgcontent #jetty');out.selected=await snapshot(p);
console.log(name,out.selected.selected, await p.locator('#rect_width').evaluate(e=>e.shadowRoot.querySelector('elix-number-spin-box').shadowRoot.innerHTML.slice(0,580)))
if(await p.locator('#rect_width input').isVisible()){
const field=async(val,k)=>{await act('#rect_width input');await p.keyboard.press('Control+a');await p.keyboard.type(val);await p.keyboard.press(k);return [val,k,await p.locator('#rect_width input').inputValue(),(await snapshot(p)).shapes.jetty.bbox, (await snapshot(p)).history]}
out.edits=[await field("37.75","ArrowUp"),await field("0.75","ArrowDown"),await field("12.35mm","Enter")]
console.log(name,out.edits)}
}catch(e){out.stop=e.message;console.log(out.stop)}
fs.writeFileSync(name+'.json',JSON.stringify(out,null,2));await p.context().close()
}
}finally{await b.close()}})()
