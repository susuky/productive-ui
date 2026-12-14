const {launch,screens,editor,snapshot}=require('../replay-support/editor.cjs');
const fs=require('fs');
(async()=>{let b=await launch();try {
for (let size of [screens[2],screens[0],screens[1]]) {
let {page:p,act,settle}=await editor(b,'../reviewed-v27/site',size); 
let width=size[0]; let shot=async tag=>{await p.screenshot({path:'probe'+width+tag+'.png'})}
await shot('start');
if(width===320){
const all=()=>p.evaluate(()=>[...document.querySelectorAll('button,input,select,textarea,[title],[role="button"],[role="menuitem"]')].filter(x=>x.localName!=="svg").map(e=>[e.id||e.className?.baseVal||e.className,e.title||e.getAttribute("aria-label")||e.innerText?.slice(0,30),e.getBoundingClientRect().width?'v':''].join('/')).join(' '));
console.log(await all())}
await act('#main_button');await shot('menu');
console.log(width,JSON.stringify(await snapshot(p)).slice(0,450));await p.context().close()
}
}finally{await b.close()}})()