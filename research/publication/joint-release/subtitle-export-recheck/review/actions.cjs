const env=require('./environment2.cjs'),{event,save,inspect,video,shot,path,input,dir}=env;
function button(p,name){return p.getByRole('button',{name,exact:typeof name==='string'})}
async function act(p,name){let locator=typeof name==='string'||name instanceof RegExp?button(p,name):name;let mobile=p.viewportSize().width<400;event('control',{action:mobile?'tap':'click',label:String(name),box:await locator.boundingBox()});await locator[mobile?'tap':'click']()}
async function restore(p,file=path.join(input,'early-no-payload.json')){
 await act(p,'Files');let [c]=await Promise.all([p.waitForEvent('filechooser'),act(p,'Restore project JSON')]);await c.setFiles(file);event('restore',file);await p.waitForTimeout(320);
}
module.exports={...env,button,act,restore};
