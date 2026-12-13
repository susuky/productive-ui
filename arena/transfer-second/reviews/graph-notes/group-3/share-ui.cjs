const {fs,path,root,spec,order,nd,save,run,ctx,open,snap,btn,note,sleep,press,loadFile,selectNode,editNote}=require('./adapters.cjs')
run(async()=>{for(let a of order){
 let c=await ctx(1440,900),p=await open(c,a)
 try{let f='survey/'+a+'-';if(a==='Q33'){await selectNode(p,a,'review_design');await editNote(p,a,nd);await press(p,btn(p,'Edit'));await snap(p,f+'edit');console.log((await p.locator('body').ariaSnapshot()).slice(-700));await p.keyboard.press('Escape')}
 await press(p,btn(p,'Share'));await snap(p,f+'share');console.log(a,(await p.locator('body').ariaSnapshot()).split('dialog').at(-1).slice(-1400))}
 catch(e){console.log(e.message)}finally{await c.close()}}})

