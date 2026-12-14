const {launch, screens, editor, editorContext, openEditorPage, selection,snapshot}=require('../replay-support/editor.cjs'),fs=require('node:fs'),path=require('node:path');
const orig='../../../../../../arena/transfer-fifth/inputs/svg-palettes/app/dist/editor',site='../reviewed-v25/site';
function info(){return [...document.querySelectorAll('button,input,select,[title],[role="button"],[aria-label]')].map(v=>{let b=v.getBoundingClientRect(),r=[b.x,b.y,b.width,b.height].map(Math.round);return !b.width||!b.height||getComputedStyle(v).visibility==='hidden'?null:[v.id||v.className?.baseVal||v.className,v.title||v.getAttribute('aria-label')||v.textContent.trim().slice(0,24),v.value,...r]}).filter(Boolean)};
async function main(){
let br=await launch();try{for(let wh of screens){
let {page:p,act,open,save,settle}=await editor(br,site,wh);
let shot=async n=>{await p.screenshot({path:n+wh[0]+'.png'});fs.writeFileSync(n+wh[0]+'.json',JSON.stringify(await p.evaluate(info)))}
await shot('empty');await open('Bay-47.svg','silt');await act('#silt');await shot('box');await act('#main_button');await shot('menu');console.log(wh,await snapshot(p).then(s=>[s.workarea,s.viewport,s.selected,s.history]));await p.context().close();
}}finally{await br.close()}}
main()
