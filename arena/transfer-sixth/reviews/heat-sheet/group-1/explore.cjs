const {chromium,base,dest,aliases,sizes,wait,write,fs,path,session}=require('./common.cjs')
;(async()=>{const b=await chromium.launch({headless:true})
try{for(const alias of aliases){
 const x=await session(b,alias,sizes[0],path.join(dest,'explore',alias),[])
 const {loc,button,act,page,controls}=x
 console.log(alias,(await controls()).join('\n'))
 const t=page.getByText('00:36.15',{exact:true}).first()
 await act(t)
 console.log((await page.locator('dialog[open],[role=dialog]:visible').first().evaluate(el=>el.outerHTML.replace(/<svg.*?<\/svg>/gs,'').replace(/\s+/g,' ').slice(0,2500)).catch(()=>page.locator('body').innerText())))
 await x.context.close()
}}finally{await b.close()}
})()
