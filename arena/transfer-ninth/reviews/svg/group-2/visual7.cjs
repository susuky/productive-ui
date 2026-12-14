globalThis.button=async rex=>use(p.getByRole('button',{name:rex}).first())
globalThis.newDesk=async(name='Desk')=>{
 await tool('files');await button(/new drawing/i);await makeDesk(name)
 if(await p.getByRole('button',{name:/^> Desk/}).count())await tool('files')
}
globalThis.draw01=async()=>{await newDesk();await tool('box');await drag(60,160,250,300);await textArrow();await s1()}
globalThis.toSvg=async()=>{
 if(!await p.getByRole('button',{name:/download.*svg/i}).count())await button(/svg/i)
 await wait(600)
}
globalThis.wrapped=async()=>{
 await tool('basic');await button(/^wrap:?\s*none/i);note('wrapping',await visible())
 await button(/#.*hash/i);await toSvg()
}
globalThis.remaining=async()=>{
 note('second preview',await visible())
 await step(3,2400,'回到工作頁，匯出改為 basic 和 # hash，等待 SVG 預覽。')
 let file=await native(()=>button(/download.*svg/i),'basic-hash')
 if(file)await viewer(file,v=>step(4,2200,'使用乾淨工作階段直接打開第二次下載的原檔，無縮放或捲動。','observed',v))
 else await step(4,2200,'操作下載後未收到原生檔。','blocked')
}
globalThis.peek=async ()=>(await visible()).split('\n').slice(-12).join('\n')
globalThis.tryJob=async cb=>{try{await cb()}catch(e){info(e.message,dir,await describe());throw e}}
await tryJob(async()=>{await wrapped();info(await peek());await remaining();await start('Z02',1);info(await describe());await draw01();info(await describe())})
