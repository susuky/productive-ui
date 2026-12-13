const {test,file,save}=require('./local.cjs')
test(require('node:path').resolve(__dirname,'../reviewed-v1/site'),async ({start})=>{
 for (let [w,h] of [[1440,900],[320,480]]) {
 const {p,shot,body,errors,act,press,env}=await start(w,h)
 await shot('first-'+w)
 let collected={}
 async function capture(n){collected[n]=await p.locator('body').ariaSnapshot();console.log(w,n,collected[n].split('\n').filter(t=>!t.includes('option')&&!t.includes('url:')&&!t.includes('dependency')).join('\n').slice(0,2250))}
 await capture('first')
 let btn=name=>p.getByRole('button',{name,exact:true})
 if(!await btn('Find in DOT').isVisible()) {if(await btn('DOT').isVisible())await act(btn('DOT')); else continue}
 await act(btn('Find in DOT'))
 await p.keyboard.type('records')
 await shot('search-'+w)
 await capture('search')
 await press('Escape')
 await act(btn('Editor settings'))
 await shot('settings-'+w)
 await press('Escape')
 if(await btn('Share').isVisible()){await act(btn('Share'));await shot('share-'+w);collected.share=await p.locator('body').ariaSnapshot()}
 save('steps-'+w+'.json',{collected,errors})
 await env.close()
 }
})
