globalThis.back=async()=>{if(await p.getByRole('button',{name:/character set:?.*extended/i}).count())await button(/^export/i);await button(/^export/i)}
globalThis.vfinish=async()=>{await back();await button(/character set:?\s*extended/i);await wrapped();await remaining()}
globalThis.afterDraw=async()=>{
 await toSvg()
 if(!await p.getByRole('button',{name:/download.*svg/i}).count())throw Error('check download control')
 note('preview',await visible())
 await step(2,2400,'匯出顯示 extended / none，進入 SVG 預覽，保留預設比例。')
 let first=await native(()=>button(/download.*svg/i),'extended-none')
 if(!first)throw Error('no download')
 await wait(1700)
 await vfinish()
}
await expr(async()=>{await vfinish();await vrun('Z31',2);await start('Z15',0);await draw01();info(await describe());await afterDraw();for(let i of [1,2])await vrun('Z15',i);await start('Z26',0);await draw01();info(await describe());await afterDraw();for(let i of [1,2])await vrun('Z26',i)})
