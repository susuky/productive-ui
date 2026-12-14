globalThis.afterDraw=async()=>{
 await toSvg()
 if(!await p.getByRole('button',{name:/download.*svg/i}).count())throw Error('check download control')
 note('preview',await visible())
 await step(2,2400,'匯出顯示 extended / none，進入 SVG 預覽，保留預設比例。')
 let first=await native(()=>button(/download.*svg/i),'extended-none')
 if(!first)throw Error('no download')
 await wait(1700)
 if(await btn('export').getAttribute('aria-expanded')==='true')await tool('export')
 if(await btn('export').getAttribute('aria-expanded')!=='true')await tool('export')
 await button(/character set:?\s*extended/i);await wrapped();await remaining()
}
globalThis.vrun=async (a,i)=>{
 await start(a,i);await draw01();await afterDraw()
}
globalThis.expr=async(cb)=>{try{await cb()}catch(e){throw Error(e.message+' '+dir+' '+JSON.stringify(await describe()))}}
await expr(async()=>{await afterDraw();await vrun('Z02',2);await start('Z31',0);await draw01();info(await describe())})
