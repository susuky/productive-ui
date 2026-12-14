globalThis.preSvg=async label=>{
 let b=p.getByRole('button',{name:/^(?:svg|svg preview)$/i}).first()
 if(await b.isVisible()&&await b.getAttribute('aria-pressed')!=='true'&&await b.getAttribute('aria-selected')!=='true')await use(b)
 let dl=p.getByRole('button',{name:/download.*svg/i}).first()
 await dl.waitFor({state:'visible'});await wait(400);note('svg preview',label,await visible())
}
globalThis.emptyText=async(open=true)=>{
 if(open)await exp()
 let b=p.getByRole('button',{name:/^(?:text )?\[?preview\]?$/i}).first()
 if(!await textPanel().isVisible()&&await b.isVisible()&&await b.isEnabled())await use(b)
 await wait(380)
 if(await textPanel().isVisible()){
  let d=storeText('default',await textPanel().innerText());return compare('default',baseline('default'),d)
 }
 let seen=await visible()
 storeText('empty-ui',seen);await shot('default-empty')
 return /draw or paste|empty|no drawing|start drawing|nothing to|draw something/i.test(seen)&&!seen.includes('A&B <C>')
}
globalThis.end11=async(open,persist,svg)=>{
 let empty=await emptyText(open)
 await exp();await changeFile('Desk')
 let desk=await round('desk',readText('basic'),true)
 await check('S11',persist&&svg&&empty&&desk.ok,'重開 Desk '+persist+'，SVG '+svg+'，default 空圖 '+empty+'，回 Desk '+desk.ok)
}
globalThis.f11=async()=>{
 let url=p.url();note('reopening',url);await p.close();await pageStart(url)
 let t=await txt('reopened',true),persist=compare('reopened',readText('basic'),t)
 let svg=await savePreview('reopened',t)
 await exp();await changeFile('default');await end11(true,persist,svg)
}
globalThis.fixDesk=async()=>{
 note('reviewer correction','Z31 exposes download in text mode. S04/S08/S10 initial script had not activated SVG. Keep raw data. Complete missing preview actions on same drawing, record separately.')
 let empty=await emptyText(false)
 await exp();await changeFile('Desk')
 let desk=await round('desk',readText('basic'),true)
 await check('S11',record.outputs.reopened.match&&empty&&desk.ok,'重開 Desk 文字一致，default 顯示空圖 '+empty+'，切回 Desk 後 SVG 及原生文字 '+desk.ok)
 await exp()
 await button(/character set:?\s*basic/i);await choose(/^extended$/i)
 await button(/^wrap:?\s*# hash/i);await choose(/^none$/i)
 let ext=await txt('correct-extended')
 let p4=await savePreview('correct-extended',ext,true)
 let f4=await download('correct-extended')
 let e4=await readSVG(f4,'correct-extended',ext)
 await exp()
 await basicSettings()
 let basic=await txt('correct-basic')
 let p8=await savePreview('correct-basic',basic,true)
 let f8=await download('correct-basic')
 let e8=await readSVG(f8,'correct-basic',basic)
 await exp();await mark()
 let add=await round('correct-marked',baseline('marked'),true)
 await workingUndo()
 let back=await round('correct-back',readText('basic'),true)
 record.reviewCorrection={at:now(),method:'explicit SVG preview on the same Desk; initial script used text view with download button present',S04:p4&&e4&&ext===readText('extended'),S08:p8&&e8&&basic===readText('basic'),S10:add.ok&&back.ok}
 json(dir+'/correction.json',record.reviewCorrection);snap()
 say('separate reviewer correction',JSON.stringify(record.reviewCorrection))
}
await fnExpr(async()=>{await fixDesk();await f12();await todo(4)})
