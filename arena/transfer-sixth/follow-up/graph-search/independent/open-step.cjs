const {test,file,save}=require('./local.cjs')
test(require('node:path').resolve(__dirname,'../reviewed-v1/site'),async ({start})=>{
 for(let [w,h] of [[1440,900],[320,480]]) {
 let {p,shot,act,press,env}=await start(w,h)
 const btn=name=>p.getByRole('button',{name,exact:true})
 if(w===320)await act(btn('More tools'))
 let opened=false;p.on('filechooser',()=>{opened=true})
 await act(btn(w===320?'Open review':'Open'));await p.waitForTimeout(150)
 let tree=await p.locator('body').ariaSnapshot()
 await shot('open-'+w)
 save('open-'+w+'.json',{opened,tree});console.log(w,opened,tree.slice(-1350));await env.close()
 }
})
