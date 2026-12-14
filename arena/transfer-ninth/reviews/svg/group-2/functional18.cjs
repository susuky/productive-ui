globalThis.use=async (loc,k='Enter')=>{
 if(!await loc.isVisible())throw Error('control not visible '+loc)
 let [x,y]=await rect(loc)
 if(m){await hit(x,y);return}
 for(let b=0;b<35;b++){
  if(await loc.evaluate(n=>document.activeElement===n)){
   note('tabTarget',await focus());await key(k);await wait(145);return
  }
  await tabs(1)
 }
 throw Error('tabTargetMiss '+loc)
}
await fnExpr(async()=>{await button(/character set:?\s*basic/i);await choose(/^extended$/i)
 await button(/^wrap:?\s*# hash/i);await choose(/^none$/i)
 let ext=await txt('extended-recovery')
 let p4=await savePreview('extended-recovery',ext,true)
 let f4=await download('extended-recovery')
 let e4=await readSVG(f4,'extended-recovery',ext)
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
await f12();await todo(4)})
