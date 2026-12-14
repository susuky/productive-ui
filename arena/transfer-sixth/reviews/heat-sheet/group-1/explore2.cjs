const {chromium,base,dest,aliases,sizes,wait,write,fs,path,session}=require('./common.cjs')
;(async()=>{const b=await chromium.launch({headless:true})
try{for(const alias of aliases){
 const x=await session(b,alias,sizes[0],path.join(dest,'explore2',alias),[])
 const {loc,button,act,page,controls}=x
 const show=async tag=>{await wait(160);console.log(tag,await page.evaluate(()=>[...document.querySelectorAll('dialog[open] button,input[type=file],dialog[open] label,[role=menuitem]')].filter(el=>el.offsetWidth||el.type==='file').map(el=>el.outerHTML.replace(/<svg.*?<\/svg>/gs,'').replace(/\s+/g,' ').slice(0,170)).join('\n')))}
 try{
 console.log(alias)
 await act(page.getByText('00:32.40',{exact:true}).first())
 await act(button('Scratch'))
 await show('SCRATCH')
 if(await loc('dialog[open]').count()) await x.key('Escape')
 if(alias==='Y26'){await act(button('Swap lanes'));await act(page.getByText('Mila Wong',{exact:true}).first())}
 else if(alias==='Y27'){await act(page.getByText('Mila Wong',{exact:true}).first());await act(loc('dialog button[data-act=moveEntry]'))}
 else await act(button(/Move or swap Mila/))
 await show('SWAP')
 console.log((await controls()).filter(t=>t.match(/S003|S011|[Cc]onfirm|[Ss]wap|[Cc]ancel/)).join('\n'))
 await page.reload();await wait(250)
 await act(button(alias==='Y27'?/Meet files/:/Export/))
 await show('EXPORT')
 await page.reload();await wait(250)
 if(alias!=='Y27'){await act(button(/Import|Open meet/));await show('IMPORT')}
 }catch(e){console.log(e.stack)}
 await x.context.close()
}}finally{await b.close()}
})()
