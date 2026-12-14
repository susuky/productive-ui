const {main,save,file,open,upstream}=require('./suite-b.cjs')
async function menus(a){
 let {act,key,mark,page}=a
 await open(a)
 let ready=async()=>{try{await page.locator('#tool_save_as').waitFor({state:'visible',timeout:700});return true}catch{return false}}
 await act('#main_button')
 if(!await ready()){await mark('first-closed',{},true);await act('#main_button');if(!await ready())throw Error('ordinary second activation failed')}
 await mark('visible')
 await key('Escape')
 let closed=!await page.locator('#tool_save_as').isVisible()
 await act('#main_button')
 let reopened=await ready()
 await mark('immediate',{closed,reopened},true)
 if(!reopened){await act('#main_button');if(!await ready())throw Error('retry failed')}
 let name=await a.download('#tool_save_as','immediate.svg')
 await mark('download',{name})
}
async function layer(a){
 let dialogs=[]
 a.page.on('dialog',async dialog=>{dialogs.push(dialog.type());await dialog.accept(dialog.type()==='prompt'?'Tidepool':undefined)})
 await open(a);await a.act('#sidepanel_handle');await a.act('#layer_new');await a.mark('newPrompt',{dialogs},true)
 let fields=await a.page.locator('input,textarea,button,dialog,[role="dialog"]').evaluateAll(e=>e.filter(el=>el.getClientRects().length).map(el=>[el.tagName,el.id,el.name,el.getRootNode()?.host?.id,el.value||el.innerText?.slice(0,25)]));save(a.prefix+'-shown.json',fields)
 let p=a.page.locator('input:visible').filter({visible:true})
 let prompt=fields.find(([t,id,n,h,v])=>t==='INPUT'&&/layer 2/i.test(v||''))
 if(prompt){await a.act('#'+prompt[1]);await a.key('Control+a');await a.type('Tidepool');await a.key('Enter')}
 await a.mark('newLayer',{dialogs},true)
 if((await a.state()).layers.includes('Tidepool')){await a.act('#sidepanel_handle');await a.mark('saved',{name:await a.svg('layers')})}
}
main(async(work,b,sizes)=>{for(let s of sizes){await work('timed',s,menus);await work('before',s,menus,{site:upstream});await work('layer',s,layer)}})
