const {test,file,save}=require('./local.cjs')
test('docs',async ({start})=>{
 const data={}
 for (let [w,h,js] of [[1440,900,true],[320,480,true],[390,640,false]]){
 const {p,shot,body,errors,act,press,env}=await start(w,h,'arena/?view=results',js)
 const link=p.getByRole('table',{name:'Graphviz reading notes task checks'}).getByRole('link').first()
 let before=await link.evaluate(e=>({link:e.href,text:e.innerText,labels:e.closest('table').innerText,role:e.getAttribute('role')}))
 await act(link);await p.waitForTimeout(350)
 await shot('score-'+w)
 let ui=await p.locator('body').ariaSnapshot(), href=p.url()
 data[w]={before,href,ui,errors}
 console.log(w,before,href,ui.slice(0,850),ui.slice(-850))
 await env.close()
 }
 save('scores-discovery.json',data)
})
