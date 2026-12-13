const {test,file,save}=require('./local.cjs')
test('docs',async ({start})=>{
 let all={}
 for(let [w,h,js] of [[1440,900,true],[320,480,true],[390,640,false]]) {
 let {p,shot,body,errors,act,press,env}=await start(w,h,'arena/',js)
 await act(p.getByRole('button',{name:'Results',exact:true})).catch(e=>console.log(String(e).slice(0,300)))
 await p.waitForTimeout(250)
 await shot('results-'+w)
 let ui=await p.locator('body').ariaSnapshot()
 all[w]={ui,url:p.url(),errors}
 console.log(w,p.url(),ui.slice(0,w==1440?5100:700))
 await env.close()
 }
 save('results-discovery.json',all)
})
