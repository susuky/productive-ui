node <<'K2PROBE'
const {fs,path,root,out,read,entries,sizes,inputs,titles,write,session,settle,aria,shot,B,phone,press,upload,add,adjust,select,prepare,downloads,removeUndo,restore}=require('./review/group-2/ui.cjs')
session(async fresh=>{for(const {alias:a} of entries.filter(e=>e.alias==="V09")){for(let dim of sizes.slice(1,2)){let p=await fresh(a,dim);console.log(a,dim);try{await upload(p);await add(p,a,[0,1]);await settle(p);for(const r of [B(p,/^切換菜色/),B(p,/^減少/),p.getByRole('spinbutton'),B(p,/^增加/)])console.log((await r.ariaSnapshot()).split('\n')[0],await r.boundingBox())
const target=p.getByRole('spinbutton'),v=await target.boundingBox(),min=await B(p,/^減少/).boundingBox(),plus=await B(p,/^增加/).boundingBox()
let n=0;
for(const [x,y] of [[min.x+min.width/2,min.y+min.height-6],[v.x+v.width/2,v.y+v.height/2],[plus.x+plus.width/2,plus.y+plus.height/2]]){
 await p.touchscreen.tap(x,y);await p.waitForTimeout(300);console.log(x,y,'dialog',await p.getByRole('dialog').isVisible(),'servings',await target.inputValue());await shot(p,'adapters/V09-position-'+ ++n);
 if(await B(p,'關閉').isVisible())await press(p,'關閉')
}}catch(e){console.log(e.message,await aria(p))}finally{await p.context().close()}}}})
K2PROBE
