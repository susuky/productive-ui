require('./lab.cjs')(async open=>{
 for(let w of [320,1440,390]){
 const {page,ctx,act,shot,dims,state,phone}=await open(w)
 page.setDefaultTimeout(8500)
 try{
 console.log(w,dims)
 if(w===320)console.log(await page.locator('.attributes').innerHTML())
 const file=page.waitForEvent('filechooser')
 if(phone) await act('#proof-open')
 else for(const k of ['Tab','Enter','ArrowDown','ArrowRight','Enter']) await page.keyboard.press(k)
 await (await file).setFiles('input/fixtures/harbor-draft.json')
 await page.waitForFunction(()=>State.action_history_index===1)
 console.log('opened',await state())
 await act('#proof-pin')
 if(phone) await act('#mobile_menu_button')
 await shot('panels')
 await act('.visibility[data-id="3"]')
 console.log('hidden',await state())
 if(phone) await act('#mobile_menu_button')
 await act('#proof-compare')
 console.log('compare',await page.locator('#proof-paper').boundingBox(),await page.locator('#proof-divider span').boundingBox())
 await shot('compare')
 await act('#proof-back')
 await shot('pinned')
 }catch(e){console.log(e.message);await shot('initial-error')}
 await ctx.close()
 }
})
