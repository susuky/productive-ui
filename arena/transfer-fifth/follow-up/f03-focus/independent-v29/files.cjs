const {main,save,out,file,upstream,fixture}=require('./harness.cjs')
const {open,actfield,drive,handwriting,z,y,Y}=require('./suite.cjs')
const fs=require('fs')
const menu=async a=>a.page.locator('#main_button').evaluate(e=>[...e.shadowRoot.querySelectorAll('[id]')].map(k=>[k.id,k.getAttribute('label'),!!k.getClientRects().length]))
async function choose(a,action,n){
 const {act,mark,download,page}=a
 await act('#main_button')
 if(!await page.locator('#'+action).isVisible()){
 await mark('hidden-'+n,{menu:await menu(a)},true)
 if(!await page.locator('#'+action).isVisible())await act('#main_button')
 }
 let name=await download('#'+action,n+'.svg');return name
}
async function files(a){
 let {act,open,key,mark,svg}=a
 await mark('blank');await open()
 let name=await choose(a,'tool_save','instant');await key(z);await mark('undo',{name});await key(y);await mark('redo')
 await act('#main_button');await key('Escape');name=await choose(a,'tool_save_as','immediateAs');await key(z);await mark('undoAs',{name});await key(Y);await mark('redoAs')
 await open('Opal.svg','boxOpal');name=await choose(a,'tool_save_as','B');await key(z);await mark('backA',{name},true);await key(y);await mark('nextB');await key(z)
 name=await choose(a,'tool_save','A2');await mark('againA',{name});await open('cancel','',true);await mark('cancel')
}
async function upstreamTest(a){await open(a);let name=await choose(a,'tool_save_as','legacy');await a.mark('export',{name});await a.act('#boxIris')
 for(let [k,id,t] of [['x','selected_x','-6.45'],['mm','rect_width','3.5mm'],['angle','angle','17.25']]){
 await actfield(a,id,t);await a.mark(k);await a.act('#tool_undo');await a.mark(k+'-undo');await a.act('#tool_redo');await a.mark(k+'-redo')
 }
}
main(async(work,b,sizes)=>{for(let s of sizes){
 await work('files',s,files)
 await work('up',s,upstreamTest,{site:upstream})
 let old=s[0]+'-up-legacy.svg'
 if(fs.existsSync(file(old)))for(let id of ['twinIris','dyIris'])await drive(work,s,'legacy-'+id,a=>handwriting(a,id,old),'lines',id)
 if(s[0]===1440)await work('prefs',s,async a=>{await open(a);await a.act('#main_button');let m=await menu(a);console.log(m.slice(-24));save('menu.json',m);await a.mark('menu',{},true);if(await a.page.locator('#tool_prefs').isVisible()){await a.act('#tool_prefs');await a.mark('settings',{},true);save('settings.json',await a.inspect())}})
}})
