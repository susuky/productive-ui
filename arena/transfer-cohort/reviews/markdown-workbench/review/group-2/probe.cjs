const {run,write,aliases,delay}=require('./harness.cjs'),{button,press,file,nav,gotoChapter,focus}=require('./actions.cjs')
run(async({open})=>{for(const id of aliases){await Promise.all([[1440,900],[320,480]].map(async([w,h])=>{
 const {page,ctx,issues,shot,body}=await open(id,w,h)
 const log=[],report=(...args)=>log.push(args)
 page.on('dialog',async d=>{report('dialog',d.type(),d.message());await d.accept('South gate')})
 try{
 await file(page);await nav(page)
 report('nav',(await body()).split('- textbox "Markdown')[0].slice(0,1750))
 await gotoChapter(page,/Notes/,1)
 report('jump',await focus(page))
 await press(button(page,/^Add bookmark$/).first())
 const a=await body();report('add',a.split('\n').filter(l=>!l.includes('Markdown source')&&l.length<180).filter(l=>l.match(/book|add|name|cancel|save|create|note|textbox|dialog/i)).join('\n'),await focus(page))
 }catch(err){report('error',err.message,(await body()).slice(0,1100))}
 console.log(id,w,JSON.stringify(log))
 write('first-look/'+id+'-'+w+'-probe.json',{log,issues})
 await ctx.close()
}))}})
